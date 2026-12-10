"""Versioned request handler for desktop, developer CLI and the protected worker."""
from contextlib import nullcontext
import json
import sqlite3
import workspace
from ledger import audit, canonical, digest, event, failed_before_delivery, pool, read_draft, rows, save_draft, writing
from sources import validate_link
from lifecycle import Lifecycle
from release_units import registry
from sources import SHA

READ={"catalog","page","readiness","release_history","overview","project","notes","manifest","history","audit","jobs","check","challenge","revisions"}
READ_ONLY = (READ - {"check","challenge"}) | {"source_plan","wechat_upload_tool"}
DEVELOPER={"register","append"}
EDITOR={"save_draft","organize","edit"}
class Manager:
    def __init__(self,db,root,state,projects,policy=None,adapters=None):
        policy = policy or {}
        # Optional administrator-maintained Git mirrors for formerly unversioned sources.
        projects = {key: {**unit, "sources": [
            {"repo": src["repo"], "paths": [":(glob)"+p for p in src["files"]], "start": start}
            if "files" in src and SHA.fullmatch(start := policy.get("mirror_starts", {}).get(src["repo"], ""))
            else src for src in unit["sources"]]} for key, unit in projects.items()}
        self.db,self.root,self.projects=db,root,projects
        self.life=Lifecycle(db,root,state,projects,adapters if adapters is not None else registry(projects,policy),policy)

    def dispatch(self,req,actor="local-developer",role="editor"):
        db=self.db
        key=req.get("project","")
        action=req.get("action","")
        try:
            if req.get("schema_version")!=1: raise ValueError("不支持的协议版本")
            protected={"source_plan","wechat_upload_tool","authorize","prepare_windows","confirm_windows","adopt_pending","backup",
                       "desktop_claim","desktop_receipt","desktop_error","desktop_resume","channel_preview"}
            if action not in READ|DEVELOPER|EDITOR|protected: raise ValueError("未知操作")
            if (action in EDITOR and role not in ("editor","operator") or
                action in protected and role!="operator" or role not in ("developer","editor","operator")):
                raise PermissionError("当前身份不能执行该操作")
            if action not in ("overview","audit","jobs","history","manifest","catalog","adopt_pending","backup") and key not in self.projects:
                raise ValueError("未知项目")
            if key and key not in self.projects: raise ValueError("未知项目")
            data=req.get("data",{})
            if (self.projects.get(key,{}).get("retired") and
                    (action in DEVELOPER|EDITOR|{"readiness","source_plan","channel_preview"} or
                     action=="prepare_windows" and data.get("operation")=="release")):
                raise ValueError(workspace.RETIRED_MESSAGE)
            if action=="backup":
                from ledger import copy_database, uid
                return copy_database(self.life.state/"versions.sqlite3",self.life.state/"backups"/(uid()+".sqlite3"))
            with (nullcontext() if db.in_transaction else writing(db, immediate=action not in READ_ONLY)):
                request_id=req.get("request_id")
                if action in DEVELOPER|EDITOR|{"adopt_pending"}:
                    if not isinstance(request_id,str) or not 1<=len(request_id)<=160 or request_id=="manual-release-host-v1":
                        raise ValueError("写请求需要稳定的 request_id")
                    fingerprint=digest([actor,req])
                    old=db.execute("SELECT digest,result FROM requests WHERE id=?",(request_id,)).fetchone()
                    if old:
                        if old[0]!=fingerprint: raise ValueError("请求编号已绑定其他内容")
                        return json.loads(old[1])
                result=self.execute(action,key,data,actor)
                if action in DEVELOPER|EDITOR|{"adopt_pending"}:
                    db.execute("INSERT INTO requests VALUES(?,?,?)",(request_id,fingerprint,canonical(result)))
                return result
        except (ValueError,TypeError,KeyError,PermissionError,sqlite3.IntegrityError) as exc:
            with (nullcontext() if db.in_transaction else writing(db)):
                audit(db,actor,"denied",key,{"operation":action,"error":str(exc)[:350]})
            raise

    def public_manifest(self):
        from urllib.parse import urlsplit
        units={}
        for row in rows(self.db,"SELECT project,body FROM channels ORDER BY project,channel"):
            record=json.loads(row["body"])
            link=urlsplit(record.get("url",""))
            if link.scheme!="https" or link.netloc!="tool.furina.fun" or not link.path.startswith("/"):
                continue
            if record.get("kind")!="stable" or "-" in record["version"]:
                continue
            safe={k:record[k] for k in ("version","number","channel","notes","url","sha256")}
            units.setdefault(row["project"],[]).append(safe)
        return {"schema_version":1,"projects":units}

    def scan(self,key):
        return self.life.scan(key)

    def register(self,key,data,actor):
        if self.projects[key].get("retired"):
            raise ValueError(workspace.RETIRED_MESSAGE)
        links=[]
        for link in data.get("links",[]):
            if self.life.policy.get("authority"):
                # A newly pushed commit need not be in the offline mirror yet. Preflight proves
                # the complete project-scoped range before any release grant can be issued.
                if not SHA.fullmatch(link["sha"]) or not any(src["repo"]==link["repo"] and "paths" in src for src in self.projects[key]["sources"]):
                    raise ValueError("提交关联与发布单元不符")
                links.append((link["repo"],link["sha"]))
            else:
                links.append(validate_link(self.life.workspace(key),self.projects[key],link))
        ident=event(self.db,key,data,actor)
        self.db.executemany("INSERT OR IGNORE INTO links VALUES(?,?,?)",[(ident,*link) for link in links])
        for repo,sha in links:
            matching=rows(self.db,"""SELECT e.* FROM links l JOIN entries e ON e.id=l.entry
                WHERE l.repo=? AND l.sha=? AND e.project=? AND e.id<>? AND e.archived IS NULL
                AND NOT EXISTS (SELECT 1 FROM members m JOIN snapshots s ON s.id=m.snapshot
                    WHERE m.entry=e.id AND s.state NOT IN ('cancelled','withdrawn','published'))""",repo,sha,key,ident)
            for original in matching:
                fields=json.loads(original["body"])
                if fields.get("source")=="git" and fields.get("disposition")=="incomplete":
                    event(self.db,key,{"id":original["id"],"revision":original["revision"],
                          "fields":{"disposition":"merged","related":[ident]}},actor)
        return {"id":ident}

    def execute(self,action,key,data,actor):
        db=self.db
        if action=="adopt_pending":
            return workspace.adopt(self,data,actor)
        if action=="catalog":
            return [{"project":k,"name":v["name"]} for k,v in self.projects.items() if v.get("channels") and not v.get("retired")]
        if action=="page": return workspace.page(self.life,key,compact=data.get("form") is True)
        if action=="readiness":
            from windows_approval import enabled
            if not enabled(self.life,key):
                return {"errors":["此节点尚未开通该项目的正式发布权限"],"heads":{}}
            report = self.life.report(key, manual=True)
            return {"errors":report["errors"],"heads":report["snapshot"]["heads"]}
        if action=="release_history": return workspace.history(db,key)
        if action=="edit": return workspace.edit(self.life,key,data)
        if action=="append":
            note=data["note"].strip()
            if not note: raise ValueError("请填写实际更新说明")
            return self.register(key,{"id":data["id"],"links":data.get("links",[]),
                "fields":{"title":note[:500],"public_text":note,"public":True,"user_visible":True,
                          "evidence":data.get("evidence","")}},actor)
        if action=="overview":
            return [{"project":k,"name":v["name"],"pending":sum(e["fields"]["disposition"]=="pending" for e in pool(db,k))}
                    for k,v in self.projects.items() if not v.get("retired")]
        if action=="project":
            from windows_approval import enabled
            active=self.life.active(key)
            return {"windows_approval":enabled(self.life,key),"config":self.projects[key],
                    "sources":[json.loads(r[0]) for r in db.execute("SELECT report FROM scans WHERE project=?",(key,))],
                    "draft":read_draft(db,key),"entries":pool(db,key),"active":dict(active) if active else None}
        if action=="register": return self.register(key,data,actor)
        if action=="organize":
            # Batch, merge and split preserve every original and every link within one transaction.
            items=data["entries"]
            if not isinstance(items,list) or not 1<=len(items)<=1000: raise ValueError("请选择 1 至 1000 条变更")
            return [self.register(key,item,actor) for item in items]
        if action=="save_draft":
            if "covered" in read_draft(db,key)["fields"]: raise ValueError("请使用新版编辑器保存更新说明")
            return save_draft(db,key,data,actor)
        if action=="notes":
            entries=pool(db,key)
            return {"markdown":"\n".join("- "+e["fields"]["public_text"] for e in entries
                if e["fields"]["public"] and e["fields"]["disposition"]=="pending")}
        if action=="revisions":
            return rows(db,"SELECT revisions.* FROM revisions JOIN entries ON entries.id=entry WHERE project=? AND entry=? ORDER BY revisions.revision",key,data["id"])
        if action=="check": return self.life.report(key)
        if action=="source_plan":
            from windows_approval import enabled
            from delivery_inputs import source_plan
            return source_plan(self.life,key) if enabled(self.life,key) else {}
        if action=="wechat_upload_tool":
            from windows_approval import enabled
            if key!="mp" or not enabled(self.life,key) or key not in self.life.policy.get("desktop_cloud",{}):
                return {}
            ref=self.life.policy["adapters"][key]["development_upload"]["cli"]
            return {"path":ref["path"], "sha256":ref["sha256"]}
        if action=="channel_preview":
            from windows_approval import enabled
            from delivery_inputs import prepared_sources
            if not enabled(self.life,key):
                return {"errors":["项目尚未接入发布节点"]}
            active = self.life.active(key)
            if active and not failed_before_delivery(db,active):
                raise ValueError("已有进行中的正式发布")
            db.execute("SAVEPOINT preview_channel")
            try:
                with prepared_sources(self.life,key,data.get("source_packs"),restore=True):
                    if key in self.life.policy.get("registered_source_projects",()):
                        self.life.scan(key)
                    report=self.life.report(key,manual=True,preview_version=data["version"])
                snap=report["snapshot"]
                return {"errors":report["errors"],"heads":snap["heads"],"channels":snap["draft"]["channels"],
                        "deferred":snap.get("pending_next_commit",[])}
            finally:
                db.execute("ROLLBACK TO preview_channel")
                db.execute("RELEASE preview_channel")
        if action=="prepare_windows":
            from windows_approval import prepare
            if (data["operation"]=="release" or data["operation"]=="resume_release" and
                    failed_before_delivery(db,self.life.active(key))):
                from windows_approval import enabled
                if not enabled(self.life,key): raise PermissionError("此项目尚未接入人工确认发布的执行节点")
                if data.get("document")!=workspace.document(db,key): raise ValueError("待发布记录已变化，请核对后再发布")
                from delivery_inputs import prepared_sources, sync
                sync(self.life,key)
                with prepared_sources(self.life,key,data.get("source_packs")):
                    if key in self.life.policy.get("registered_source_projects",()):
                        self.life.scan(key)
                    return prepare(self.life,key,"release","")
            return prepare(self.life,key,data["operation"],data.get("channel",""))
        if action=="confirm_windows":
            from windows_approval import envelope
            result=self.life.authorize(key,envelope(self.life,data))
            if data["action"] in ("release","resume_release") and key in self.life.policy.get("desktop_cloud",{}):
                result["desktop_cloud"]=True
            return result
        if action in ("desktop_claim","desktop_receipt","desktop_error"):
            from desktop_cloud import exchange
            return exchange(self.life,key,action,data)
        if action=="desktop_resume":
            from manual_release import grant
            active=self.life.active(key)
            if key not in self.life.policy.get("desktop_cloud",{}) or not active or not grant(self.life,active["id"]):
                raise ValueError("没有这个项目已确认的云端发布")
            return {"desktop_cloud":True,"snapshot":active["id"]}
        if action=="challenge": return self.life.challenge(key,data["operation"],data.get("channel",""))
        if action=="authorize": return self.life.authorize(key,data)
        if action=="manifest":
            return [json.loads(r["body"]) for r in rows(db,"SELECT body FROM channels WHERE (?='' OR project=?) ORDER BY project,channel",key,key)]
        if action=="jobs":
            return rows(db,"SELECT j.*,s.project,s.version FROM jobs j JOIN snapshots s ON s.id=j.snapshot WHERE (?='' OR s.project=?) ORDER BY j.rowid DESC LIMIT 500",key,key)
        if action=="history":
            return rows(db,"SELECT * FROM history WHERE (?='' OR project=?) ORDER BY at DESC LIMIT 500",key,key)
        return rows(db,"SELECT * FROM audit WHERE (?='' OR project=?) ORDER BY id DESC LIMIT 500",key,key)
