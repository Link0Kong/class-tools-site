"""Immutable publication intents, delivered transactionally by the existing service process."""

import hashlib
import json
import logging
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta
from threading import Event, Thread
from uuid import uuid4

from .protocol import Problem, invalid, validate_document


def stamp(value):
    return value.astimezone(UTC).isoformat(timespec="milliseconds")


def proof_for(job, sid, token):
    return hashlib.sha256(
        f"knowledge-schedule-v1\n{job}\n{sid}\n{token}".encode()
    ).hexdigest()


def receipt(db, aid):
    row = db.one(
        "SELECT id,state,publish_at,scope,base_revision,reason,version FROM knowledge_schedules WHERE article=?",
        (aid,),
    )
    return (
        None
        if not row
        else {
            "id": row["id"],
            "state": row["state"],
            "publishAt": row["publish_at"],
            "scope": row["scope"],
            "baseRevision": row["base_revision"],
            "reason": row["reason"],
            "version": row["version"],
        }
    )


def cancel_pending(db, aid, reason):
    db.execute(
        "UPDATE knowledge_schedules SET state='cancelled',reason=?,proof='',snapshot='',members='[]' "
        "WHERE article=? AND state='pending'",
        (reason, aid),
    )


def cancel_creator(db, class_id, sid):
    db.execute(
        "UPDATE knowledge_schedules SET state='cancelled',reason='creator_revoked',proof='',snapshot='',members='[]'"
        " WHERE class_id=? AND actor=? AND state='pending'",
        (class_id, sid),
    )


def lock_creator(db, class_id, sid, exclusive=False):
    if db.postgres:
        lock = "pg_advisory_xact_lock" if exclusive else "pg_advisory_xact_lock_shared"
        db.execute(
            f"SELECT {lock}(hashtextextended(?,4))", (json.dumps([class_id, sid]),)
        )


def create_schedule(db, who, aid, body, token, current):
    from .app import (
        audit,
        check_assets,
        check_components,
        check_revision,
        edit_article,
        encode,
        plan_audience,
        result,
    )

    lock_creator(db, who.class_id, who.sid)
    row = edit_article(db, who, aid)
    check_revision(body, row)
    if row["status"] == "archived" or (row["status"] == "review" and not who.admin):
        raise Problem(403, "cannot_schedule", "当前身份或审核状态不能安排发布")
    old = receipt(db, aid)
    if old and old["state"] == "pending":
        raise Problem(409, "schedule_exists", "此文已有待执行排程，请先取消")
    raw = body.get("publishAt")
    try:
        parsed = datetime.fromisoformat(raw) if isinstance(raw, str) else None
        due = parsed.astimezone(UTC) if parsed and parsed.tzinfo else None
    except (ValueError, OverflowError):
        due = None
    if (
        due is None
        or due.tzinfo is None
        or not current < due <= current + timedelta(days=30)
    ):
        invalid("publishAt", "请指定未来 30 天内带时区的发布时间")
    release_at = stamp(due)
    document = validate_document(json.loads(row["draft"]), aid)
    if not document["blocks"]:
        invalid("blocks", "请先添加内容块")
    check_assets(db, document, aid)
    check_components(db, who, document)
    scope, members = plan_audience(db, who, aid, body, row)
    job = uuid4().hex
    db.execute("DELETE FROM knowledge_schedules WHERE article=?", (aid,))
    db.execute(
        "INSERT INTO knowledge_schedules(article,id,actor,class_id,base_revision,publish_at,retry_at,state,"
        "scope,members,snapshot,proof) VALUES(?,?,?,?,?,?,?,'pending',?,?,?,?)",
        (
            aid,
            job,
            who.sid,
            who.class_id,
            row["revision"],
            release_at,
            release_at,
            scope,
            encode(members),
            encode(document),
            proof_for(job, who.sid, token),
        ),
    )
    db.execute("UPDATE knowledge_articles SET revision=revision+1 WHERE id=?", (aid,))
    audit(db, who, "schedule.create", aid)
    return {**result(db, aid), "scheduled": receipt(db, aid)}


class Scheduler:
    def __init__(self, database, authority, clock=None, device_active=None):
        self.device_active = device_active
        self.database = database
        self.authority = authority
        self.clock = clock or (lambda: datetime.now(UTC))

    def run_due(self, stop=None):
        current = self.clock()
        with self.database.transaction() as db:
            jobs = [
                dict(r)
                for r in db.all(
                    "SELECT id,article,class_id,actor,proof,publish_at FROM knowledge_schedules "
                    "WHERE state='pending' AND retry_at<=? ORDER BY retry_at,id LIMIT 32",
                    (stamp(current),),
                )
            ]
        count = 0
        for job in jobs:
            if stop and stop.is_set():
                break
            stale = current - datetime.fromisoformat(job["publish_at"]) > timedelta(
                hours=24
            )
            transient = False
            who = None
            if not stale:
                try:
                    who = self.authority(job)
                except AuthorityUnavailable:
                    transient = True
            with self.database.transaction(write=True) as db:
                if db.postgres:
                    db.execute(
                        "SELECT pg_advisory_xact_lock(hashtextextended(?,1))",
                        (job["article"],),
                    )
                lock_creator(db, job["class_id"], job["actor"])
                live = db.one(
                    "SELECT * FROM knowledge_schedules WHERE id=? AND state='pending' AND retry_at<=?"
                    + (" FOR UPDATE" if db.postgres else ""),
                    (job["id"], stamp(current)),
                )
                if not live:
                    continue
                if stale:
                    reason = "delivery_expired"
                elif transient:
                    seconds = min(900, 15 * 2 ** min(live["attempts"], 6))
                    db.execute(
                        "UPDATE knowledge_schedules SET attempts=attempts+1,retry_at=?,reason='identity_retry' WHERE id=?",
                        (stamp(current + timedelta(seconds=seconds)), job["id"]),
                    )
                    continue
                else:
                    reason = self._publish(db, live, who)
                if reason:
                    cancel_pending(db, job["article"], reason)
                    from .app import audit, Identity

                    audit(
                        db,
                        Identity(job["actor"], "", job["class_id"]),
                        "schedule.cancel." + reason,
                        job["article"],
                    )
                count += 1
        return count

    def _publish(self, db, job, who):
        from .app import audience, editor, fetch_article, publish

        aid = job["article"]
        binding = db.one("SELECT fingerprint FROM knowledge_schedule_devices WHERE article=? AND job=?", (aid,job["id"]))
        if not binding or not self.device_active or not self.device_active(binding["fingerprint"]):
            return "console_revoked"
        row = fetch_article(db, aid)
        if (
            not who
            or not who.admin
            or who.sid != job["actor"]
            or who.class_id != job["class_id"]
            or not editor(db, who, row)
        ):
            return "authority_revoked"
        if row["revision"] != job["base_revision"] + 1 or row["status"] == "archived":
            return "article_changed"
        if row["status"] == "review" and not who.admin:
            return "review_required"
        db.execute("SAVEPOINT knowledge_delivery")
        try:
            doc = validate_document(json.loads(job["snapshot"]), aid)
            scope = audience(
                db,
                who,
                aid,
                {"scope": job["scope"], "members": json.loads(job["members"])},
                row,
            )
            released = publish(db, who, aid, row, doc, scope, "schedule.publish")
        except Problem:
            db.execute("ROLLBACK TO SAVEPOINT knowledge_delivery")
            return "validation_changed"
        finally:
            db.execute("RELEASE SAVEPOINT knowledge_delivery")
        db.execute(
            "UPDATE knowledge_schedules SET state='published',version=?,reason='',proof='',snapshot='',members='[]' "
            "WHERE id=?",
            (released["version"], job["id"]),
        )
        return None

    @contextmanager
    def running(self, poll_interval=5.0):
        stop = Event()

        def loop():
            while not stop.is_set():
                try:
                    self.run_due(stop)
                except Exception:
                    # No payload, credentials or connection string in logs. Reconnect after a service outage.
                    logging.getLogger(__name__).error(
                        "Knowledge schedule tick failed; retrying"
                    )
                stop.wait(poll_interval)

        thread = Thread(target=loop, daemon=True, name="knowledge-publications")
        thread.start()
        try:
            yield self
        finally:
            stop.set()
            thread.join()


class AuthorityUnavailable(Exception):
    pass


def database_authority(dsn, class_id):
    """The independent verifier role can only execute the fixed function on the authoritative roster."""
    import psycopg
    from .app import Identity

    def verify(job):
        if job["class_id"] != class_id:
            return None
        try:
            with psycopg.connect(dsn, connect_timeout=3) as connection:
                connection.execute("SET LOCAL statement_timeout='3s'")
                row = connection.execute(
                    "SELECT is_admin FROM knowledge_schedule_auth.verify(%s,%s,%s)",
                    (job["actor"], job["id"], job["proof"]),
                ).fetchone()
        except psycopg.Error:
            raise AuthorityUnavailable() from None
        return Identity(job["actor"], "", class_id, row[0] is True) if row else None

    return verify
