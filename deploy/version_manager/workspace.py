"""One editable document per release unit, projected from the existing ledger."""
import json

from ledger import canonical, pool, public_text_ok, read_draft, rows
from lifecycle import version_key

RETIRED_MESSAGE = "此项目已移出版本管理；请使用该项目自己的部署入口。"


def channel_states(channels, manifests, log, active):
    result = []
    for channel in channels:
        previous = next((r for r in manifests if r.get("channel") == channel), {})
        latest = next((j for j in reversed(log) if j["channel"] == channel), {}) if active else {}
        status = latest.get("state", "")
        if status == "done":
            status = "verified" if previous else "unverified"
        result.append({"channel":channel, "version":previous.get("version", ""),
                       "state":status or ("verified" if previous else "unverified")})
    return result


def public_notes(entries):
    return {e["id"]: (e["revision"], e["fields"]["public_text"]) for e in entries
            if e["fields"].get("public") and e["fields"]["disposition"] == "pending"}


def document(db, key):
    draft = read_draft(db, key)
    fields = draft["fields"]
    notes = fields.get("notes", "")
    public = public_notes(pool(db, key))
    covered = fields.get("covered", {})
    lines = set(notes.splitlines())
    for ident, (revision, note) in public.items():
        if covered.get(ident) == revision or note in lines:
            continue
        notes += ("\n" if notes and not notes.endswith("\n") else "") + note
        lines.add(note)
    # Includes only entries the editor actually saw. Concurrent additions remain outside its edit.
    return {"notes": notes, "version": fields.get("version", ""), "revision": draft["revision"],
            "seen": {ident: rev for ident, (rev, _) in public.items()}}


def edit(life, key, data):
    db = life.db
    old = read_draft(db, key)
    if data["revision"] != old["revision"]:
        raise ValueError("另一窗口已保存修改，请先合并最新文本")
    active = life.active(key)
    if active and active["state"] != "build_failed":
        raise ValueError("本次发布说明已锁定，新增登记将保留到下次发布")
    seen = data["seen"]
    public = public_notes(pool(db, key))
    if not isinstance(seen, dict) or any(k not in public or public[k][0] != v for k, v in seen.items()):
        raise ValueError("已有登记发生修订，请合并最新文本")
    notes, version = data["notes"], data["version"]
    if not public_text_ok(notes) or len(notes) > 16000 or not isinstance(version, str) or len(version) > 80:
        raise ValueError("说明含内部路径、凭据或超过长度限制")
    if active:
        # A failed build has never reached any channel. Release its members for the edited retry.
        db.execute("UPDATE snapshots SET state='cancelled' WHERE id=?", (active["id"],))
    fields = {**old["fields"], "version": version, "notes": notes, "covered": seen}
    db.execute("INSERT OR REPLACE INTO drafts VALUES(?,?,?)", (key, old["revision"]+1, canonical(fields)))
    return document(db, key)


def history(db, key):
    records = []
    seen = set()
    for row in db.execute("""SELECT h.*, s.state FROM history h LEFT JOIN snapshots s ON s.id=h.snapshot
            WHERE h.project=? AND (s.state='published' OR s.id IS NULL) ORDER BY h.at DESC,h.rowid DESC""", (key,)):
        if row["snapshot"] in seen:
            continue
        seen.add(row["snapshot"])
        body = json.loads(row["body"])
        records.append({"version": body["version"], "at": row["at"], "notes": body.get("notes", ""),
                        "component": body.get("component", ""), "snapshot": row["snapshot"]})
    return records


def current(life, key):
    records = history(life.db, key)
    full=next((r for r in records if not r["component"]),None)
    if full:
        return full
    baseline = life.policy.get("baselines", {}).get(key, {})
    if baseline.get("evidence") and baseline.get("version") and "-" not in baseline["version"]:
        return {"version": baseline["version"], "at": baseline.get("released_at")}
    # An observed Android update manifest can point at a beta. Do not promote it to stable.
    return {}


def page(life, key, *, compact=False):
    from windows_approval import enabled
    state = document(life.db, key)
    active = life.active(key)
    if compact and not active:
        return {**state,"enabled":enabled(life,key),"active":"","retry":False,"issue":"","stage":""}
    details = []
    snapshot = active or life.db.execute("SELECT * FROM snapshots WHERE project=? ORDER BY at DESC,rowid DESC LIMIT 1", (key,)).fetchone()
    if snapshot:
        for job in life.db.execute("SELECT action,channel,state,details FROM jobs WHERE snapshot=? ORDER BY rowid", (snapshot["id"],)):
            error = json.loads(job["details"]).get("error", "")
            result = json.loads(job["details"]).get("result", {})
            details.append({"stage": job["action"], "channel": job["channel"],
                            "state": result.get("status") if job["state"]=="done" and result.get("status") in
                            ("baseline_verified","uploaded","waiting_review","approved","published") else job["state"],
                            "file": result.get("file",""), "sha256": result.get("sha256",""),
                            "error": error if public_text_ok(error) else "详细错误含私有信息，已隐藏"})
    issue = life.db.execute("SELECT action,detail FROM audit WHERE project=? ORDER BY id DESC LIMIT 1",(key,)).fetchone()
    blocked = json.loads(issue["detail"]).get("reason","") if active and issue and issue["action"]=="release_blocked" else ""
    retry = False
    if active:
        from manual_release import grant
        approval = grant(life, active["id"])
        retry = active["state"] in ("built","reviewed","partial","external_review","external_approved","external_upload","publish_uncertain") and not approval
        if approval and active["state"] in ("built","partial"):
            recent = life.db.execute("""SELECT j.state,r.signature FROM jobs j JOIN receipts r
                ON r.nonce=json_extract(j.details,'$.receipt') WHERE j.snapshot=? AND j.action='publish'
                AND j.rowid=(SELECT MAX(k.rowid) FROM jobs k WHERE k.snapshot=j.snapshot
                    AND k.channel=j.channel AND k.action='publish')""",(active["id"],))
            retry = any(j["state"]=="retryable" and j["signature"]==approval["nonce"] for j in recent)
    stage = ""
    resume_development = False
    if active and active["state"] == "build_running":
        from native_build import current_stage
        stage = current_stage(key)
    if active and active["state"] == "awaiting_operator":
        stage = "候选文件已备好，等待平台人工审核、发布及正式回执。"
        if key=="mp" and life.db.execute("""SELECT 1 FROM jobs WHERE snapshot=? AND action='publish'
                AND json_extract(details,'$.development_uploaded.bytes')>0 LIMIT 1""",(active["id"],)).fetchone():
            stage = "微信开发版已上传，等待在公众平台审核并正式发布。"
        elif key == "mp" and key in life.policy.get("desktop_cloud", {}):
            resume_development = True
    if active and active["state"] == "awaiting_desktop":
        stage = "桌面账号正在执行已确认的云端发布。"
    if compact:
        issue = blocked or (details[-1]["error"] if details else "")
        return {**state,"enabled":enabled(life,key),"active":active["state"],"retry":retry,"issue":issue,"stage":stage}
    official = current(life, key)
    suggestion = ""
    try:
        major, minor, patch, code, _ = version_key(official.get("version", ""))
        suggestion = f"{major}.{minor}.{patch + int(code == 3)}"
    except ValueError:
        pass
    internal=[e["fields"]["title"] for e in pool(life.db,key)
              if e["fields"]["disposition"]=="pending" and not e["fields"].get("public") and public_text_ok(e["fields"]["title"])]
    channels = release_channels(life, key)
    records = [dict(r) for r in life.db.execute("SELECT channel,version FROM channels WHERE project=?", (key,))]
    return {**state, "internal":internal, "retry":retry,"blocked":blocked,"current": official, "suggestion": suggestion, "enabled": enabled(life, key),
            "active": active["state"] if active else "", "log": details,
            "channels":channels, "stage":stage, "resume_development":resume_development,
            "channel_status":channel_states(channels, records, details, bool(active))}


def release_channels(life, key):
    configured = life.policy.get("release_channels", {}).get(key)
    if configured is not None:
        return configured
    channels = life.projects[key]["channels"]
    installed = life.policy.get("adapters", {}).get(key, {}).get("channels", {})
    return [c for c in channels if c in installed] if installed else channels


def release_draft(life, key):
    saved = read_draft(life.db, key)
    doc = document(life.db, key)
    previous = rows(life.db, "SELECT number FROM channels WHERE project=?", key)
    base = life.release_baseline(key)
    observed = life.projects[key].get("observed") or {}
    number = max([0, base.get("number", 0), observed.get("number", 0)] + [r["number"] for r in previous]) + 1
    fields = {k:v for k,v in saved["fields"].items() if k in ("minimum","compatibility","rollback")}
    version=doc["version"]
    if not version and current(life,key).get("version"):
        major,minor,patch,stage,_=version_key(current(life,key)["version"])
        version=f"{major}.{minor}.{patch+int(stage==3)}"
    fields.update(version=version, number=number, channels=release_channels(life,key), notes=doc["notes"],
                  kind=doc["version"].split("-")[-1].rstrip("0123456789") if "-" in doc["version"] else "stable")
    fields.setdefault("rollback", "停止后续渠道，按已核验的渠道基线与备份恢复。")
    return {"revision": saved["revision"], "fields": fields}

def adopt(manager, data, actor):
    """Import editable developer records only. Authority, jobs and official receipts stay on the host."""
    db = manager.db
    for key, unit in data["units"].items():
        if key not in manager.projects or manager.life.active(key):
            raise ValueError("项目缺少配置或有进行中的发布：" + key)
        existing = {e["id"]: e for e in pool(db, key)}
        for entry in unit["entries"]:
            old = existing.get(entry["id"])
            if old:
                if old["fields"] != entry["fields"] or old["links"] != entry["links"]:
                    raise ValueError("两本账的同名记录不同，请核对：" + entry["id"])
                continue
            manager.register(key, {"id":entry["id"],"fields":entry["fields"],"links":entry["links"]}, actor)
        doc = unit["document"]
        before = read_draft(db,key)
        if before["fields"] and (before["fields"].get("version","") != doc["version"] or
                                 before["fields"].get("notes","") != doc["notes"]):
            raise ValueError("执行节点已有不同的编辑稿，请先核对：" + key)
        imported = public_notes(pool(db,key))
        seen = {i:imported[i][0] for i in doc["seen"] if i in imported}
        edit(manager.life,key,{**doc,"revision":before["revision"],"seen":seen})
    return {"accepted":True}
