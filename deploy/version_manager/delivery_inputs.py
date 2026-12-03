"""Receive source registrations and fetch only the upstreams pinned by the installed policy."""
import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

from ledger import canonical, digest, now, writing
from sources import SHA, git

def enqueue(manager,key,data,actor):
    from autodelivery import channels
    if not channels(manager.life,key): raise PermissionError("当前项目未开通自动交付")
    request=data["request"]
    if (request.get("schema_version")!=1 or request.get("action")!="register" or request.get("project")!=key
            or not isinstance(request.get("request_id"),str) or not 0<len(request["request_id"])<=160):
        raise ValueError("自动交付仅接收本单元的变更登记")
    value=canonical(request)
    ident=key+"/"+request["request_id"]
    existing=manager.db.execute("SELECT body FROM delivery_inbox WHERE id=?",(ident,)).fetchone()
    if existing and existing[0]!=value: raise ValueError("自动交付登记编号冲突")
    manager.db.execute("INSERT OR IGNORE INTO delivery_inbox(id,project,body,actor,state) VALUES(?,?,?,?,?)",
                       (ident,key,value,actor,"waiting"))
    return {"accepted":True,"id":ident}

def upstream(repo,*args):
    env={**os.environ,"GIT_TERMINAL_PROMPT":"0","GIT_CONFIG_NOSYSTEM":"1","GIT_CONFIG_GLOBAL":os.devnull}
    process=subprocess.run(["git","-c","credential.helper=","-c","core.hooksPath=NUL","-c","core.autocrlf=false",
                            "-c","protocol.allow=never","-c","protocol.https.allow=always","-C",str(repo),*args],
                           stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE,env=env,timeout=120)
    if process.returncode: raise ValueError("无法从登记的只读远端同步源码，请核对连接和读取权限")
    return process.stdout.decode("ascii","replace").strip()

def sync(life,key):
    rules=life.policy.get("source_remotes",{})
    if key not in life.policy.get("tracked_projects",[]): return
    root=life.state/"sources"/key
    root.mkdir(parents=True,exist_ok=True)
    heads={}
    for source in life.projects[key]["sources"]:
        if "paths" not in source: continue
        name=source["repo"]
        recipe=rules.get(name)
        if not recipe: raise ValueError(name+" 缺少已登记的只读远端")
        branch=recipe["branch"]
        if not re.fullmatch(r"[A-Za-z0-9._/-]+",branch) or ".." in branch or branch.startswith("-"):
            raise ValueError("部署分支无效")
        refs=[]
        for url in recipe["urls"]:
            if not re.fullmatch(r"https://(?:github|gitee)\.com/[\w.-]+/[\w.-]+",url): raise ValueError("来源不在受信仓库范围内")
            ref=upstream(root,"ls-remote","--exit-code",url,"refs/heads/"+branch).split()
            if len(ref)!=2 or not SHA.fullmatch(ref[0]): raise ValueError("无法识别远端分支提交")
            refs.append(ref[0])
        if len(refs)!=2 or len(set(refs))!=1: raise ValueError(name+" 的双远端提交尚未一致")
        heads[name]=refs[0]
        dest=root/name
        if not dest.exists():
            with tempfile.TemporaryDirectory(dir=root) as tmp:
                src=Path(tmp)/"repository"
                upstream(root,"init","--template=",str(src))
                upstream(src,"sparse-checkout","set","--no-cone","/.classtools-release-sparse")
                src.rename(dest)
        if upstream(dest,"rev-parse","--is-bare-repository")!="false": raise ValueError("源码镜像类型无效")
        exists=subprocess.run(["git","-C",str(dest),"cat-file","-e",refs[0]+"^{commit}"],capture_output=True).returncode==0
        if not exists: upstream(dest,"fetch","--no-tags",recipe["urls"][0],"refs/heads/"+branch)
        if git(dest,"rev-parse",refs[0]+"^{commit}")!=refs[0]: raise ValueError("拉取期间远端分支已变化")
    for repo,sha in heads.items(): upstream(root/repo,"checkout","--quiet","--detach",sha)
    (root/".ready").touch()

def receive(manager,key):
    db=manager.db
    waiting=db.execute("SELECT * FROM delivery_inbox WHERE project=? AND state='waiting' AND (attempted IS NULL OR attempted<=?) ORDER BY rowid LIMIT 50",(key,now()-90)).fetchall()
    if not waiting or manager.life.active(key): return
    def failed(row,exc):
        message=str(exc) if not isinstance(exc,subprocess.TimeoutExpired) else "同步源码超时"
        with writing(db): db.execute("UPDATE delivery_inbox SET attempted=?,error=? WHERE id=?",(now(),message[:350],row["id"]))
    try:
        sync(manager.life,key)
        with writing(db): manager.scan(key)
    except (ValueError,OSError,PermissionError,subprocess.TimeoutExpired) as exc:
        for row in waiting: failed(row,exc)
        return
    for row in waiting:
        try:
            request=json.loads(row["body"])
            # Prefix transport idempotency keys so a desktop request cannot collide with the importer.
            request["request_id"]="relay-"+digest([key,request])
            manager.dispatch(request,row["actor"],"developer")
            with writing(db): db.execute("UPDATE delivery_inbox SET state='done',error=NULL WHERE id=?",(row["id"],))
        except (ValueError,OSError,TypeError,KeyError,PermissionError,subprocess.TimeoutExpired) as exc:
            failed(row,exc)
