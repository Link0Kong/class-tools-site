"""Durable publication, authorization and cancellation on the real content databases."""

import os
import sys
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from knowledge.app import Identity
from knowledge.schedule import (
    AuthorityUnavailable,
    Scheduler,
    database_authority,
    proof_for,
)
from knowledge_fixture import ACCOUNTS, DEPLOY, fixture
import test_knowledge as existing
from test_knowledge import lesson, temporary_database


class ScheduleTest(unittest.TestCase):
    call = existing.KnowledgeTest.call
    save = existing.KnowledgeTest.save
    publish = existing.KnowledgeTest.publish
    root = "/articles/quadratic"

    def setUp(self):
        self.store = self.enterContext(temporary_database())
        self.app = fixture(self.store)
        self.worker = self.app.extensions["knowledge_scheduler"]
        self.at = datetime(2030, 5, 1, tzinfo=UTC)
        self.worker.clock = lambda: self.at
        self.doc = lesson()

    def plan(
        self,
        base=1,
        scope="class",
        token="test-admin",
        status=200,
        headers=None,
        **extra,
    ):
        return self.call(
            "POST",
            self.root + "/schedule",
            token,
            {
                "baseRevision": base,
                "publishAt": (self.at + timedelta(minutes=1)).isoformat(),
                "scope": scope,
                **extra,
            },
            status,
            headers,
        ).json

    def read(self, token="test-admin", status=200):
        return self.call("GET", self.root + "/schedule", token, status=status).json

    def cancel(self, job, revision, token="test-admin", status=200, headers=None):
        return self.call(
            "POST",
            self.root + "/schedule/cancel",
            token,
            {"scheduleId": job, "baseRevision": revision},
            status,
            headers,
        ).json

    def tick(self, seconds=61):
        self.at += timedelta(seconds=seconds)
        return self.worker.run_due()

    def check_terminal(self, state, reason=""):
        self.assertEqual(self.read()["scheduled"]["state"], state)
        self.assertEqual(self.read()["scheduled"]["reason"], reason)
        with self.store.transaction() as db:
            row = db.one(
                "SELECT proof,snapshot,members FROM knowledge_schedules WHERE article=?",
                ("quadratic",),
            )
            self.assertEqual(
                (row["proof"], row["snapshot"], row["members"]), ("", "", "[]")
            )

    def test_due_only_once_with_restart_two_workers_and_new_audience(self):
        self.save()
        self.publish("self")
        self.doc["title"] = "经作者确认的第二版"
        self.save(rev=2)
        self.assertIsNone(self.read()["scheduled"])
        rec = self.plan(3, "members", members=[ACCOUNTS["test-reader"].sid])
        self.assertEqual(
            (rec["revision"], rec["version"], rec["scope"]), (4, 1, "self")
        )
        pending = rec["scheduled"]
        self.assertEqual(pending, self.read()["scheduled"])
        self.assertEqual(
            set(pending),
            {"id", "state", "publishAt", "scope", "baseRevision", "reason", "version"},
        )
        self.assertEqual(self.worker.run_due(), 0)
        self.call("GET", self.root, "test-reader", status=404)
        self.read("test-reader", 404)
        self.at += timedelta(minutes=1)
        restored = Scheduler(self.store, self.worker.authority, self.worker.clock)
        with ThreadPoolExecutor(2) as pool:
            results = list(pool.map(lambda w: w.run_due(), (self.worker, restored)))
        self.assertEqual(sum(results), 1)
        self.assertEqual(restored.run_due(), 0)
        self.check_terminal("published")
        self.assertEqual(self.read()["scheduled"]["version"], 2)
        self.assertEqual(
            self.call("GET", self.root, "test-reader").json["document"]["title"],
            self.doc["title"],
        )
        self.call("GET", self.root, "test-outsider", status=404)
        self.assertEqual(
            len(self.call("GET", self.root + "/versions").json["items"]), 2
        )
        audits = self.call("GET", "/admin/audit").json["items"]
        self.assertEqual(
            len([a for a in audits if a["action"] == "schedule.publish"]), 1
        )
        self.cancel(pending["id"], 5, status=409)

    def test_retries_cancels_and_rejects_cross_class_stale_or_expired_inputs(self):
        self.save()
        for invalid in (
            "2030-05-01T00:01",
            "2030-04-30T18:00Z",
            "2030-07-01T00:00Z",
            23,
            "0001-01-01T00:00+14:00",
        ):
            self.plan(status=422, publishAt=invalid)
        self.plan(base=0, status=409)
        self.plan(classId="other", status=403)
        outsider = Identity("999999", "他班管理员", "other", True)
        with patch.dict(ACCOUNTS, {"other-admin": outsider}):
            self.plan(token="other-admin", status=404)
            self.read("other-admin", 404)
        replay = {"Idempotency-Key": "plan-retry"}
        first = self.plan(headers=replay)
        self.assertEqual(first, self.plan(headers=replay))
        self.plan(base=2, status=409)
        self.cancel("wrong", 2, status=409)
        self.cancel(first["scheduled"]["id"], 1, status=409)
        cancel_key = {"Idempotency-Key": "cancel-retry"}
        cancelled = self.cancel(first["scheduled"]["id"], 2, headers=cancel_key)
        self.assertEqual(
            cancelled, self.cancel(first["scheduled"]["id"], 2, headers=cancel_key)
        )
        self.check_terminal("cancelled", "author_cancelled")
        self.assertEqual(self.tick(), 0)
        self.app = fixture(self.store, schedule=False)
        self.assertFalse(self.call("GET", "/me").json["scheduleEnabled"])
        self.plan(base=3, status=503)
        self.assertEqual(self.read()["scheduled"]["id"], first["scheduled"]["id"])

    def test_draft_review_manual_release_withdraw_and_archive_invalidate(self):
        self.save(token="test-creator")
        self.plan(token="test-creator")
        self.save(rev=2, token="test-creator")
        self.check_terminal("cancelled", "draft_changed")
        self.plan(3, token="test-creator")
        self.call("POST", self.root + "/review", "test-creator", {"baseRevision": 4})
        self.plan(5, token="test-creator", status=403)
        self.check_terminal("cancelled", "review")
        self.plan(5)
        self.publish(rev=6)
        self.check_terminal("cancelled", "manual_release")
        self.plan(7)
        self.call("POST", self.root + "/withdraw", body={"baseRevision": 8})
        self.check_terminal("cancelled", "withdraw")
        self.plan(9)
        self.call("POST", self.root + "/archive", body={"baseRevision": 10})
        self.check_terminal("cancelled", "archive")
        self.assertEqual(self.tick(), 0)
        self.call("GET", self.root, "test-reader", status=404)

    def test_local_creator_revocation_cannot_be_undone_by_regrant(self):
        self.save(token="test-creator")
        self.plan(token="test-creator")
        path = "/admin/creators/" + ACCOUNTS["test-creator"].sid
        self.call("PUT", path, body={"enabled": False})
        self.call("PUT", path, body={"enabled": True})
        self.check_terminal("cancelled", "creator_revoked")
        self.assertEqual(self.tick(), 0)
        self.call("GET", self.root, "test-reader", status=404)

    def test_unavailable_verifier_defers_and_unverified_or_stale_jobs_never_publish(
        self,
    ):
        self.save()
        plan = self.plan()
        real = self.worker.authority

        def unavailable(job):
            raise AuthorityUnavailable()

        self.worker.authority = unavailable
        self.assertEqual(self.tick(), 0)
        self.assertEqual(self.read()["scheduled"]["reason"], "identity_retry")
        self.call("GET", self.root, "test-reader", status=404)
        self.worker.authority = lambda job: None
        self.assertEqual(self.tick(14), 0)
        self.assertEqual(self.tick(1), 1)
        self.check_terminal("cancelled", "authority_revoked")
        self.worker.authority = real
        rec = self.plan(plan["revision"])
        self.assertEqual(self.tick(25 * 3600), 1)
        self.check_terminal("cancelled", "delivery_expired")
        self.plan(rec["revision"])
        self.assertEqual(self.tick(), 1)
        self.check_terminal("published")

    def test_deactivated_component_rolls_back_audience_and_snapshot(self):
        self.save()
        self.publish("members", members=[ACCOUNTS["test-reader"].sid])
        self.plan(2, "members", members=[ACCOUNTS["test-creator"].sid])
        self.call("PUT", "/admin/components/markdown", body={"enabled": False})
        self.assertEqual(self.tick(), 1)
        self.check_terminal("cancelled", "validation_changed")
        self.assertEqual(self.read()["version"], 1)
        self.call("GET", self.root, "test-reader")
        self.call("GET", self.root, "test-creator", status=404)

    def test_obsolete_sessions_and_changed_class_or_role_are_rejected_at_delivery(self):
        self.save(token="test-creator")
        self.call("POST", self.root + "/review", "test-creator", {"baseRevision": 1})
        rec = self.plan(2)
        self.worker.authority = lambda job: Identity(
            ACCOUNTS["test-admin"].sid, "", "other", True
        )
        self.tick()
        self.check_terminal("cancelled", "authority_revoked")
        self.plan(rec["revision"])
        self.worker.authority = lambda job: Identity(
            ACCOUNTS["test-admin"].sid, "", "class", False
        )
        self.tick()
        self.check_terminal("cancelled", "authority_revoked")
        self.call("GET", self.root, "test-reader", status=404)

    @unittest.skipUnless(
        os.environ.get("KNOWLEDGE_QA_PG"),
        "requires disposable PostgreSQL identity database",
    )
    def test_restricted_identity_verifier_sql(self):
        import psycopg
        from psycopg.conninfo import make_conninfo

        with psycopg.connect(self.store.location, autocommit=True) as owner:
            owner.execute("CREATE SCHEMA private")
            owner.execute(
                "CREATE TABLE private.class_ids(sid text PRIMARY KEY,is_admin boolean)"
            )
            owner.execute(
                "CREATE TABLE private.class_sessions(sid text,token text,expires_at timestamptz)"
            )
            owner.execute("INSERT INTO private.class_ids VALUES('fixture',true)")
            owner.execute(
                "INSERT INTO private.class_sessions VALUES('fixture','ephemeral-token',now()+interval '1 hour')"
            )
            owner.execute(
                (DEPLOY / "knowledge/schedule_authority.sql").read_text(encoding="utf8")
            )
            dsn = make_conninfo(
                self.store.location, options="-c role=knowledge_schedule_verify"
            )
            job = {"class_id": "class", "id": uuid4().hex, "actor": "fixture"}
            job["proof"] = proof_for(job["id"], job["actor"], "ephemeral-token")
            verify = database_authority(dsn, "class")
            self.assertTrue(verify(job).admin)
            self.assertIsNone(verify({**job, "class_id": "other"}))
            self.assertIsNone(
                verify(
                    {
                        **job,
                        "proof": proof_for(
                            uuid4().hex, job["actor"], "ephemeral-token"
                        ),
                    }
                )
            )
            with psycopg.connect(dsn, autocommit=True) as limited:
                self.assertEqual(
                    limited.execute("SELECT current_user").fetchone()[0],
                    "knowledge_schedule_verify",
                )
                with self.assertRaises(psycopg.errors.InsufficientPrivilege):
                    limited.execute("SELECT sid FROM private.class_ids")
                with self.assertRaises(psycopg.errors.InsufficientPrivilege):
                    limited.execute("SELECT token FROM private.class_sessions")
            owner.execute("UPDATE private.class_ids SET is_admin=false")
            self.assertFalse(verify(job).admin)
            owner.execute(
                "UPDATE private.class_sessions SET expires_at=now()-interval '1 second'"
            )
            self.assertIsNone(verify(job))
            owner.execute(
                "REVOKE EXECUTE ON FUNCTION knowledge_schedule_auth.verify(text,text,text) FROM knowledge_schedule_verify"
            )
            with self.assertRaises(AuthorityUnavailable):
                verify(job)


if __name__ == "__main__":
    unittest.main()
