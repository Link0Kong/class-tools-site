"""Versioned request handler for desktop, developer CLI and the protected worker."""
import json
import sqlite3
import plans
from ledger import audit, canonical, digest, event, now, pool, read_draft, rows, save_draft, uid, writing
from sources import changed_files, git, preview_patch, validate_link
from lifecycle import Lifecycle
from release_units import registry
from sources import SHA

READ={"overview","project","notes","diff","manifest","history","audit","jobs","check","challenge","revisions","plans","settings","compare"}
DEVELOPER={"register"}
EDITOR={"save_draft","organize","save_plan","save_settings"}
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
            protected={"authorize","prepare_windows","confirm_windows","enqueue_delivery"}
            if action not in READ|DEVELOPER|EDITOR|protected: raise ValueError("未知操作")
            if (action in EDITOR and role not in ("editor","operator") or
                action in protected and role!="operator" or role not in ("developer","editor","operator")):
                raise PermissionError("当前身份不能执行该操作")
            if action not in ("overview","audit","jobs","history","manifest","plans","save_plan") and key not in self.projects:
                raise ValueError("未知项目")
            if key and key not in self.projects: raise ValueError("未知项目")
            data=req.get("data",{})
            with writing(db):
                request_id=req.get("request_id")
                if action in DEVELOPER|EDITOR:
                    if not isinstance(request_id,str) or not 1<=len(request_id)<=160:
                        raise ValueError("写请求需要稳定的 request_id")
                    fingerprint=digest([actor,req])
                    old=db.execute("SELECT digest,result FROM requests WHERE id=?",(request_id,)).fetchone()
                    if old:
                        if old[0]!=fingerprint: raise ValueError("请求编号已绑定其他内容")
                        return json.loads(old[1])
                result=self.execute(action,key,data,actor)
                if action in DEVELOPER|EDITOR:
                    db.execute("INSERT INTO requests VALUES(?,?,?)",(request_id,fingerprint,canonical(result)))
                return result
        except (ValueError,TypeError,KeyError,PermissionError,sqlite3.IntegrityError) as exc:
            with writing(db):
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
        links=[validate_link(self.life.workspace(key),self.projects[key],link) for link in data.get("links",[])]
        ident=event(self.db,key,data,actor)
        self.db.executemany("INSERT OR IGNORE INTO links VALUES(?,?,?)",[(ident,*link) for link in links])
        for repo,sha in links:
            matching=rows(self.db,"""SELECT e.* FROM links l JOIN entries e ON e.id=l.entry
                WHERE l.repo=? AND l.sha=? AND e.project=? AND e.id<>? AND e.archived IS NULL""",repo,sha,key,ident)
            for original in matching:
                fields=json.loads(original["body"])
                if fields.get("source")=="git" and fields.get("disposition")=="incomplete":
                    event(self.db,key,{"id":original["id"],"revision":original["revision"],
                          "fields":{"disposition":"merged","related":[ident]}},actor)
        return {"id":ident}

    def execute(self,action,key,data,actor):
        db=self.db
        if action=="overview":
            units=[]
            for name,cfg in self.projects.items():
                scanned=self.scan(name)
                records=pool(db,name)
                reserved={r["entry"] for r in rows(db,"""SELECT m.entry FROM members m JOIN snapshots s ON s.id=m.snapshot
                        WHERE s.project=? AND s.state NOT IN ('cancelled','published','withdrawn')""",name)}
                pending=[r for r in records if r["id"] not in reserved and r["fields"]["disposition"] in ("pending","incomplete")]
                draft=read_draft(db,name)["fields"]
                active=self.life.active(name)
                official=rows(db,"SELECT channel,version,number FROM channels WHERE project=?",name)
                risk=[r["error"] for r in scanned if r["error"]]
                units.append({"project":name,"name":cfg["name"],"pending":len(pending),"missing":sum(
                    e["fields"]["disposition"]=="incomplete" for e in pending),"official":official,
                    "observed":cfg.get("observed"),"draft":draft.get("version",""),"state":active["state"] if active else "developing",
                    "heads":[{k:r[k] for k in ("repo","head","branch")} for r in scanned],
                    "dirty":sum(len(r["dirty"]) for r in scanned),"risks":risk,"reminders":plans.reminders(db,name,pending),"channels":cfg["channels"],
                    "tests":"已锁定快照自动检查通过" if active else "尚无已审核的测试结果",
                    "last_change":max((r.get("last_change","") for r in scanned),default=""),
                    "last_release":db.execute("SELECT MAX(at) FROM history WHERE project=?",(name,)).fetchone()[0]})
            return units
        if action=="project":
            scanned=self.scan(key)
            for r in scanned: r.pop("hashes",None)
            active=self.life.active(key)
            entries=pool(db,key)
            reserved={r["entry"] for r in rows(db,"SELECT entry FROM members WHERE snapshot=?",active["id"])} if active else set()
            for e in entries: e["reserved"]=e["id"] in reserved
            from windows_approval import enabled
            from autodelivery import channels
            auto=channels(self.life,key)
            issue=db.execute("SELECT action,detail FROM audit WHERE actor='release-policy' AND project=? ORDER BY id DESC LIMIT 1",(key,)).fetchone()
            reason=json.loads(issue[1]).get("reason","") if issue and issue[0]=="auto_blocked" else ""
            if auto and not self.life.policy.get("baselines",{}).get(key,{}).get("evidence") and not db.execute("SELECT 1 FROM channels WHERE project=?",(key,)).fetchone():
                reason=reason or "首次上线前需核实现行版本和源码，并接入目标渠道。"
            return {"auto_channels":auto,"auto_blocked":reason,
                    "windows_approval":enabled(self.life,key),"config":self.projects[key],"sources":scanned,"draft":read_draft(db,key),
                    "entries":entries,"active":dict(active) if active else None}
        if action=="plans": return plans.list_plans(db)
        if action=="save_plan": return plans.save(db,self.projects,data,actor)
        if action=="settings": return plans.preferences(db,key)
        if action=="save_settings": return plans.preferences(db,key,data,actor)
        if action=="compare":
            source=next((s for s in self.projects[key]["sources"] if s.get("repo")==data["repo"] and "paths" in s),None)
            from sources import SHA
            if not source or any(not SHA.fullmatch(data[v]) for v in ("from","to")): raise ValueError("请输入同仓两个完整提交 SHA")
            repo=self.life.workspace(key)/source["repo"]
            bounds=[data["from"],data["to"]]
            return {"commits":git(repo,"log","--oneline",bounds[0]+".."+bounds[1],"--",*source["paths"]),
                    "files":git(repo,"diff","--no-ext-diff","--stat",*bounds,"--",*source["paths"])}
        if action=="register": return self.register(key,data,actor)
        if action=="organize":
            # Batch, merge and split preserve every original and every link within one transaction.
            items=data["entries"]
            if not isinstance(items,list) or not 1<=len(items)<=1000: raise ValueError("请选择 1 至 1000 条变更")
            return [self.register(key,item,actor) for item in items]
        if action=="save_draft": return save_draft(db,key,data,actor)
        if action=="notes":
            entries=pool(db,key)
            return {"markdown":"\n".join("- "+e["fields"]["public_text"] for e in entries
                if e["fields"]["public"] and e["fields"]["disposition"]=="pending")}
        if action=="revisions":
            return rows(db,"SELECT revisions.* FROM revisions JOIN entries ON entries.id=entry WHERE project=? AND entry=? ORDER BY revisions.revision",key,data["id"])
        if action=="diff":
            root=self.life.workspace(key)
            repo,sha=validate_link(root,self.projects[key],data)
            src=next(s for s in self.projects[key]["sources"] if s["repo"]==repo)
            files=changed_files(root/repo,sha,src["paths"])
            return {"commit":sha,"files":files,"patch":preview_patch(root/repo,sha,files),
                    "stat":git(root/repo,"show","--format=","--no-ext-diff","--stat",sha,"--",*src["paths"])}
        if action=="enqueue_delivery":
            from delivery_inputs import enqueue
            return enqueue(self,key,data,actor)
        if action=="check": return self.life.report(key)
        if action=="prepare_windows":
            from windows_approval import prepare
            return prepare(self.life,key,data["operation"],data.get("channel",""))
        if action=="confirm_windows":
            from windows_approval import envelope
            return self.life.authorize(key,envelope(self.life,data))
        if action=="challenge": return self.life.challenge(key,data["operation"],data.get("channel",""))
        if action=="authorize": return self.life.authorize(key,data)
        if action=="manifest":
            return [json.loads(r["body"]) for r in rows(db,"SELECT body FROM channels WHERE (?='' OR project=?) ORDER BY project,channel",key,key)]
        if action=="jobs":
            return rows(db,"SELECT j.*,s.project,s.version FROM jobs j JOIN snapshots s ON s.id=j.snapshot WHERE (?='' OR s.project=?) ORDER BY j.rowid DESC LIMIT 500",key,key)
        if action=="history":
            return rows(db,"SELECT * FROM history WHERE (?='' OR project=?) ORDER BY at DESC LIMIT 500",key,key)
        return rows(db,"SELECT * FROM audit WHERE (?='' OR project=?) ORDER BY id DESC LIMIT 500",key,key)
