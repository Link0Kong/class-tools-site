"""Read-only maintenance check, run with the installed interpreter before and after replacement."""
import json
import sqlite3
from contextlib import closing
from pathlib import Path

from adapters import file_hash
from ledger import digest
from manager import Manager
from manual_release import ACTOR, check
from windows_approval import INSTALL, STATE


def inspect_handoffs(life):
    db = life.db
    if db.execute("SELECT 1 FROM jobs WHERE state IN ('queued','running')").fetchone():
        raise ValueError("仍有待运行或正在运行的交付任务")
    result = {}
    for snap in db.execute("SELECT * FROM snapshots WHERE state NOT IN ('published','cancelled','withdrawn')"):
        key, ident = snap["project"], snap["id"]
        channel = {"mp":"wechat", "harmony":"appgallery"}.get(key)
        body = json.loads(snap["body"])
        if snap["state"] == "build_failed" and digest(body) == ident and body["project"] == key:
            jobs = db.execute("SELECT * FROM jobs WHERE snapshot=? ORDER BY rowid", (ident,)).fetchall()
            if (jobs and all(j["action"]=="build" and j["state"]=="failed" for j in jobs) and
                    not db.execute("SELECT 1 FROM history WHERE snapshot=?", (ident,)).fetchone()):
                # Already idle. A retry must present a newly reviewed snapshot to the operator.
                result[ident] = {"project":key, "binding":digest([ident,[dict(j) for j in jobs]])}
                continue
        if (not channel or snap["state"] != "awaiting_operator" or digest(body) != ident or
                body["project"] != key or body["draft"]["channels"] != [channel]):
            raise ValueError("存在正在交付的快照，请完成后再升级")
        config = life.policy["adapters"][key]["channels"][channel]
        if (config.get("mode") != "manual" or config.get("observe") or not config.get("confirmations") or
                not Path(config["confirmations"]).is_dir() or (Path(config["confirmations"])/(ident+".json")).exists()):
            raise ValueError("平台回执状态已改变，请先核验")
        publish = db.execute("""SELECT details,state FROM jobs WHERE snapshot=? AND action='publish'
                             AND channel=? ORDER BY rowid DESC LIMIT 1""", (ident,channel)).fetchone()
        if (not publish or publish["state"] != "awaiting_operator" or
                db.execute("SELECT 1 FROM history WHERE snapshot=?", (ident,)).fetchone()):
            raise ValueError("缺少待人工确认的原交付记录")
        details = json.loads(publish["details"])
        receipt = db.execute("SELECT * FROM receipts WHERE nonce=?", (details["receipt"],)).fetchone()
        if not receipt or receipt["actor"] != ACTOR:
            raise ValueError("缺少原发布确认")
        msg = json.loads(receipt["body"])
        if msg["action"] != "publish" or msg["snapshot"] != ident or msg["channel"] != channel:
            raise ValueError("交付授权与候选不一致")
        check(life, key, msg, body, receipt["signature"])
        info = life.artifact(ident)
        artifact = life.state/"candidates"/info["file"]
        if (artifact.resolve().parent != (life.state/"candidates").resolve() or info["sha256"] != msg["artifact"] or
                artifact.stat().st_size != info["size"] or file_hash(artifact) != msg["artifact"]):
            raise ValueError("发布账本中的候选文件已改变")
        adapter = life.adapters[life.projects[key]["adapter"]]
        if adapter.id != body["adapter"]:
            raise ValueError("平台核验适配器与快照不一致")
        observed = adapter.verify_channel(life.workspace(key),body,artifact,channel,details)
        if (observed != details["result"] or observed["status"] != "awaiting_operator" or
                observed["snapshot"] != ident or observed["sha256"] != msg["artifact"]):
            raise ValueError("平台交付文件与原回执不一致")
        result[ident] = {"project":key, "channel":channel, "sha256":msg["artifact"],
                         "environment":digest(life.environment(key)),
                         "binding":digest([msg,receipt["signature"],observed,config,life.policy["authority"]])}
    return result


if __name__ == "__main__":
    directory = INSTALL/"deploy/version_manager"
    policy = json.loads((directory/"policy.json").read_bytes())
    projects = json.loads((directory/"projects.json").read_bytes())
    with closing(sqlite3.connect((STATE/"versions.sqlite3").as_uri()+"?mode=ro", uri=True)) as db:
        db.row_factory = sqlite3.Row
        db.execute("BEGIN")
        life = Manager(db, Path(policy["workspace"]), STATE, projects, policy).life
        print(json.dumps(inspect_handoffs(life)))
