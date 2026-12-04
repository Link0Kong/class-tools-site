"""Advance only snapshots explicitly approved for the complete release by an operator."""
import json
from pathlib import Path

from ledger import audit, canonical, digest, now, public_text_ok, writing

ACTOR = "confirmed-release"


def grant(life, snapshot):
    return life.db.execute("""SELECT * FROM receipts WHERE json_extract(body,'$.snapshot')=?
        AND json_extract(body,'$.action') IN ('release','resume_release') ORDER BY rowid DESC LIMIT 1""",
        (snapshot,)).fetchone()


def check(life, key, step, snapshot, nonce):
    approval = grant(life, step["snapshot"])
    if not approval or approval["nonce"] != nonce:
        raise PermissionError("发布步骤缺少当前快照的人工确认")
    original = json.loads(approval["body"])
    life.verify_signature(key, {"message":original,"signer":approval["actor"],"signature":approval["signature"]},
                          at=approval["at"])
    if (original["snapshot"] != digest(snapshot) or original["project"] != key or
            original["authority"] != life.policy.get("authority") or step["authority"] != original["authority"] or
            step["project"] != key or step["version"] != original["version"] or
            step["channels"] != original["channels"] or step["action"] not in ("build","publish","verify_channel") or
            (step["action"] != "build" and step["channel"] not in original["channels"])):
        raise PermissionError("发布步骤与人工确认范围不符")


def advance(life, key):
    active = life.active(key)
    if not active:
        return False
    ident, state = active["id"], active["state"]
    approval = grant(life, ident)
    if not approval:
        return False
    db = life.db
    body = json.loads(active["body"])
    jobs = list(db.execute("""SELECT j.*,r.signature FROM jobs j LEFT JOIN receipts r
        ON json_extract(j.details,'$.receipt')=r.nonce WHERE j.snapshot=? ORDER BY j.rowid DESC""", (ident,)))
    if any(j["state"] in ("running","queued") for j in jobs):
        return False
    channel = ""
    if state in ("reviewed","build_failed"):
        if state == "build_failed" and jobs and jobs[0]["signature"] == approval["nonce"]:
            return False
        action = "build"
    else:
        for channel in body["draft"]["channels"]:
            if db.execute("SELECT 1 FROM history WHERE snapshot=? AND channel=?", (ident,channel)).fetchone():
                continue
            attempts = [j for j in jobs if j["channel"] == channel]
            previous = next((j for j in attempts if j["action"] == "publish"), None)
            if previous is None:
                action = "publish"
                break
            if previous["state"] == "retryable":
                if previous["signature"] != approval["nonce"]:
                    action = "publish"
                    break
                return False
            if attempts[0]["state"] == "awaiting_desktop":
                if not json.loads(previous["details"]).get("desktop_receipt"):
                    return False
                action = "verify_channel"
                break
            if attempts[0]["state"] == "awaiting_operator":
                conf = life.policy.get("adapters", {}).get(key, {}).get("channels", {}).get(channel, {})
                inbox = conf.get("confirmations")
                if not conf.get("observe"):
                    if not (inbox and (Path(inbox)/(ident+".json")).is_file()):
                        return False
                    action = "verify_channel"
                    break
            if attempts[0]["ended"] is not None and attempts[0]["ended"]+300 <= now():
                action = "verify_channel"
                break
            return False
        else:
            return False
    msg = life.challenge(key, action, channel)
    check(life,key,msg,body,approval["nonce"])
    life.accept(key,msg,ACTOR,approval["nonce"])
    return True


def tick(life):
    # Only inspect outstanding snapshots. Neither an edit nor an idle Git repository can start a build.
    for active in life.db.execute("SELECT project FROM snapshots WHERE state NOT IN ('published','cancelled','withdrawn')").fetchall():
        key = active["project"]
        try:
            with writing(life.db):
                if advance(life,key):
                    return True
        except (ValueError,PermissionError,KeyError,OSError) as exc:
            reason = str(exc) if public_text_ok(str(exc)) else "执行条件已改变"
            detail = {"reason":reason[:350]}
            with writing(life.db):
                last = life.db.execute("SELECT detail FROM audit WHERE project=? AND action='release_blocked' ORDER BY id DESC LIMIT 1",(key,)).fetchone()
                if not last or last[0] != canonical(detail):
                    audit(life.db,ACTOR,"release_blocked",key,detail)
    return False
