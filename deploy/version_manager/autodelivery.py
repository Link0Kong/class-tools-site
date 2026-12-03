"""Advance tested releases under an explicit host policy. Android production remains manual."""
import json

from ledger import canonical, digest, now, pool, read_draft, save_draft, writing

ACTOR="release-policy"
PROJECTS={"web","server","harmony","mp","windows","console","showcase","collector"}

def channels(life, key):
    rule=life.policy.get("auto_delivery",{})
    selected=rule.get("projects",{}).get(key)
    if key not in PROJECTS or not isinstance(selected,list) or not selected or not rule.get("id"):
        return []
    allowed=life.projects[key]["channels"]
    if any(c not in allowed for c in selected) or len(set(selected))!=len(selected):
        return []
    return selected

def scope(life,key,entries):
    rule=life.policy["auto_delivery"]
    held=set(rule.get("held_entries",{}).get(key,[]))
    since=rule.get("since",0)
    if not entries or any(e["id"] in held or e["created"]<since for e in entries):
        raise ValueError("此批次包含保留为手动交付的更新")
    pending=[e for e in entries if e["fields"]["disposition"]=="pending"]
    starts=rule.get("start_heads",{})
    if starts:
        from sources import git
        for repo,sha in {(link["repo"],link["sha"]) for entry in entries for link in entry["links"]}:
            if repo not in starts or starts[repo]==sha:
                raise ValueError("批次含启用自动交付前的源码")
            try: git(life.workspace(key)/repo,"merge-base","--is-ancestor",starts[repo],sha)
            except ValueError: raise ValueError("批次含启用自动交付前的源码") from None
    if not pending or any(e["fields"].get("test_status")!="passed" or not e["fields"].get("evidence","").strip() for e in pending):
        raise ValueError("请补全待发布更新的通过测试记录")

def proof(life):
    return digest(life.policy["auto_delivery"])

def check(life,key,msg,body,stamp):
    selected=channels(life,key)
    if (not selected or stamp!=proof(life) or msg["project"]!=key or msg["authority"]!=life.policy.get("authority")
            or msg["action"] not in ("review","build","publish","verify_channel")
            or msg["snapshot"]!=digest(body) or msg["version"]!=body["draft"]["version"]
            or msg["channels"]!=body["draft"]["channels"] or not set(msg["channels"]).issubset(selected)
            or (msg["action"] in ("publish","verify_channel") and msg["channel"] not in msg["channels"])
            or not now()<msg["expires"]<=now()+600):
        raise PermissionError("自动交付策略、快照或渠道与授权范围不符")
    scope(life,key,body["changes"])

def ensure_draft(life,key,entries,selected):
    if read_draft(life.db,key)["fields"]:
        return
    from lifecycle import version_key
    base=life.policy.get("baselines",{}).get(key,{})
    versions=[dict(r) for r in life.db.execute("SELECT version,number FROM channels WHERE project=?",(key,))]
    if base.get("version") and base.get("evidence"): versions.append(base)
    if not versions: raise ValueError("需先核对本单元现行版本与编号")
    major,minor,patch,stage,_=max(version_key(r["version"]) for r in versions)
    version=f"{major}.{minor}.{patch+int(stage==3)}"
    notes=[e["fields"]["public_text"] for e in entries if e["fields"].get("public") and e["fields"]["disposition"]=="pending"]
    fields={"version":version,"number":max(r["number"] for r in versions)+1,"channels":selected,
            "notes":"\n".join(notes) or "维护更新。","kind":"stable",
            "rollback":"停止后续渠道，核对已交付版本与备份，按该渠道的恢复流程处理。"}
    save_draft(life.db,key,{"revision":read_draft(life.db,key)["revision"],"fields":fields},ACTOR)

def next_step(life,key):
    selected=channels(life,key)
    if not selected: return
    db=life.db
    active=life.active(key)
    if not active:
        pending=db.execute("SELECT error FROM delivery_inbox WHERE project=? AND state='waiting' ORDER BY rowid LIMIT 1",(key,)).fetchone()
        if pending: raise ValueError(pending[0] or "正在接收变更并核对双远端源码")
        life.scan(key)
        entries=pool(db,key)
        if not entries: return
        scope(life,key,entries)
        ensure_draft(life,key,entries,selected)
        operation,channel="review",""
    else:
        ident=active["id"]
        reviewed=db.execute("SELECT signature FROM receipts WHERE actor=? AND json_extract(body,'$.action')='review' "
                            "AND json_extract(body,'$.snapshot')=? LIMIT 1",(ACTOR,ident)).fetchone()
        if not reviewed or reviewed[0]!=proof(life): return
        if active["state"]=="reviewed":
            operation,channel="build",""
        elif active["state"] in ("built","partial","external_review","publish_uncertain"):
            body=json.loads(active["body"])
            waiting=[]
            for channel in body["draft"]["channels"]:
                if db.execute("SELECT 1 FROM history WHERE snapshot=? AND channel=?",(ident,channel)).fetchone(): continue
                previous=db.execute("SELECT state FROM jobs WHERE snapshot=? AND channel=? AND action='publish' "
                                    "ORDER BY rowid DESC LIMIT 1",(ident,channel)).fetchone()
                if not previous:
                    operation="publish"
                    break
                # A returned baseline or a failed submission needs diagnosis before another write.
                if previous[0]=="retryable": continue
                adapter=life.adapters[life.projects[key]["adapter"]]
                if hasattr(adapter,"verify_channel"):
                    last=db.execute("SELECT MAX(ended) FROM jobs WHERE snapshot=? AND channel=?",(ident,channel)).fetchone()[0]
                    if last is not None and last+300<=now(): waiting.append(channel)
            else:
                if not waiting: return
                operation,channel="verify_channel",waiting[0]
        else: return
    msg=life.challenge(key,operation,channel)
    _,body,_=life.target(key,operation,channel)
    stamp=proof(life)
    check(life,key,msg,body,stamp)
    life.accept(key,msg,ACTOR,stamp)
    return True

def tick(life,key):
    if not channels(life,key): return False
    try:
        with writing(life.db):
            return bool(next_step(life,key))
    except (ValueError,PermissionError,KeyError,OSError) as exc:
        from ledger import audit
        reason={"reason":str(exc)[:500]}
        with writing(life.db):
            last=life.db.execute("SELECT detail FROM audit WHERE actor=? AND project=? ORDER BY id DESC LIMIT 1",(ACTOR,key)).fetchone()
            if not last or last[0]!=canonical(reason): audit(life.db,ACTOR,"auto_blocked",key,reason)
        return False
