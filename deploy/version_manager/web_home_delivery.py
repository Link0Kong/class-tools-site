"""Deliver the static tool homepage from a verified Git revision using its existing OSS/ECS transports."""
import argparse
import contextlib
import hashlib
import json
import os
import re
import sys
from types import ModuleType
import uuid
from pathlib import Path
from channel_store import public_digest
from sources import SHA, changed_files, commits, git

ROOT=Path(__file__).resolve().parents[3]
REPO=ROOT/"web"
STATE=ROOT/"briefdesk/data/service-console/version-management/web-home"
SITES=("https://tool-furina-fun.oss-cn-hongkong.aliyuncs.com/","https://tool.furina.fun/")
ASSET=re.compile(r"assets/app-([0-9a-f]{8})\.(css|js)")
TRANSPORT_COMMIT="741517ee264f1cadacfc2b53c81bd914f8a453f8"
def sha(data): return hashlib.sha256(data).hexdigest()

def candidate(repo,commit):
    if not SHA.fullmatch(commit): raise ValueError("需要完整的网页提交")
    files={"index.html":git(repo,"show",commit+":tools/index.html",binary=True)}
    refs=list(ASSET.finditer(files["index.html"].decode("utf8")))
    if {m[2] for m in refs}!={"css","js"}: raise ValueError("网页入口缺少哈希脚本或样式")
    for m in refs:
        path=m[0]
        blob=git(repo,"show",commit+":tools/"+path,binary=True)
        if sha(blob)[:8]!=m[1] or blob!=git(repo,"show",commit+":tools/src/app."+m[2],binary=True):
            raise ValueError("网页构建资源与已提交源码不匹配")
        files[path]=blob
    return files

def write_json(path,data):
    tmp=path.with_name(path.name+uuid.uuid4().hex+".tmp")
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding="utf8")
    os.replace(tmp,path)

@contextlib.contextmanager
def exclusive():
    import msvcrt
    STATE.mkdir(parents=True,exist_ok=True)
    with (STATE/"delivery.lock").open("a+b") as stream:
        stream.seek(0)
        msvcrt.locking(stream.fileno(),msvcrt.LK_NBLCK,1)
        yield

def verify(site,files):
    for path,blob in files.items():
        if public_digest(site+path)!=sha(blob): raise ValueError("网页公网文件与提交不一致："+path)

def enroll():
    with exclusive():
        config=STATE/"route.json"
        if config.exists(): return json.loads(config.read_text("utf8"))
        head=git(REPO,"rev-parse","HEAD")
        files=candidate(REPO,head)
        for site in SITES: verify(site,files)
        current={"commit":head,"entry_sha256":sha(files["index.html"]),"scope":"tools homepage","channels":["oss","ecs"]}
        write_json(config,current)
        return current

def assets_script(files,old):
    # This script receives only fixed paths, validated content-hash names and hexadecimal digests.
    payload="""#!/bin/bash
set -eu
exec 9>/var/www/.class-tools-index.lock
flock -w 45 9
cd /var/www/tool
stage=$(mktemp -d /var/www/tool/.home.XXXXXXXX)
trap 'rm -rf -- "$stage"' EXIT
fetch() {
    curl -fsS --max-time 45 --retry 2 "https://tool-furina-fun.oss-cn-hongkong.aliyuncs.com/$1" -o "$stage/file"
    echo "$2  $stage/file" | sha256sum -c --status
    chmod 0644 "$stage/file"
    mv -f -- "$stage/file" "$1"
}
"""
    for path,blob in files.items():
        if path=="index.html": continue
        if not ASSET.fullmatch(path): raise ValueError("无效的网页资源名")
        h=sha(blob)
        payload+=f'if test -e {path}; then echo "{h}  {path}" | sha256sum -c --status; else fetch {path} {h}; fi\n'
    if not re.fullmatch("[a-f0-9]{64}",old): raise ValueError("无效的首页基线")
    h=sha(files["index.html"])
    payload+=f'''if echo "{h}  index.html" | sha256sum -c --status; then exit 0; fi
echo "{old}  index.html" | sha256sum -c --status
mkdir -p /var/www/tool_backup
backup=$(mktemp -d /var/www/tool_backup/static.XXXXXXXX)
cp -p index.html "$backup/"
for sidecar in index.html.gz index.html.zst; do
    if test -e "$sidecar"; then mv -- "$sidecar" "$backup/"; fi
done
fetch index.html {h}
'''
    return payload

@contextlib.contextmanager
def transports():
    # Cloud access uses the existing deployed transport implementation, including its credential lookup.
    # Unrelated edits to deployment scripts in the development checkout must not run here.
    old_path=sys.path.copy()
    previous=sys.modules.get("sync_tools")
    try:
        modules=[]
        for name in ("sync_tools","ecs_site"):
            module=ModuleType(name)
            path="deploy/"+name+".py"
            module.__file__=str(REPO/path)
            source=git(REPO,"show",TRANSPORT_COMMIT+":"+path,binary=True)
            exec(compile(source,module.__file__,"exec"),module.__dict__)
            if name=="sync_tools": sys.modules[name]=module
            modules.append(module)
        yield modules
    finally:
        sys.path[:]=old_path
        if previous is None: sys.modules.pop("sync_tools",None)
        else: sys.modules["sync_tools"]=previous

def publish(files,previous):
    import oss2
    with transports() as (oss,ecs):
        bucket=oss2.Bucket(oss2.Auth(*oss.load_creds()),"https://oss-cn-hongkong.aliyuncs.com","tool-furina-fun")
        publish_channels(files,previous,bucket,ecs.run_script)

def publish_channels(files,previous,bucket,run_script):
    old=sha(previous["index.html"])
    new=sha(files["index.html"])
    at=[public_digest(site+"index.html") for site in SITES]
    if any(value not in (old,new) for value in at): raise ValueError("在线首页已发生其他更新，请核对后恢复")
    for path,blob in files.items():
        if path=="index.html": continue
        if not bucket.object_exists(path):
            bucket.put_object(path,blob,headers={"x-oss-forbid-overwrite":"true","Cache-Control":"public, max-age=31536000, immutable",
                                                 "Content-Type":"text/css" if path.endswith(".css") else "application/javascript"})
        verify(SITES[0],{path:blob})
    if at[0]!=new:
        if public_digest(SITES[0]+"index.html")!=old: raise ValueError("OSS 首页已变化")
        bucket.put_object("index.html",files["index.html"],headers={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache"})
    verify(SITES[0],files)
    if at[1]!=new:
        # The cloud helper prints its invocation id; keep the JSON client's stdout clean.
        with contextlib.redirect_stdout(sys.stderr):
            status,code,_=run_script(assets_script(files,old),timeout=240,wait=300,label="static-home")
        if status!="Success" or code not in (0,"0",None): raise ValueError("ECS 更新回执异常，重试将先回读两个渠道")
    verify(SITES[1],files)

def deliver(links,fields):
    cfg=STATE/"route.json"
    if not cfg.is_file() or fields.get("test_status")!="passed" or not fields.get("evidence","").strip() or fields.get("disposition","pending")!="pending": return
    linked={l["sha"] for l in links if l["repo"]=="web"}
    if not linked: return
    with exclusive():
        prior=json.loads(cfg.read_text("utf8"))
        previous=prior["commit"]
        unfinished=STATE/"pending.json"
        if unfinished.exists():
            head=json.loads(unfinished.read_text("utf8"))["commit"]
            if head not in linked: raise ValueError("上次网页交付正在等待回读，请先重放原登记")
            if head==previous and (STATE/(head+".json")).exists():
                unfinished.unlink()
                return json.loads((STATE/(head+".json")).read_text("utf8"))
        else:
            tip=git(REPO,"rev-parse","HEAD")
            already=next((s for s in linked if (STATE/(s+".json")).exists()),None)
            if already and len(linked)==1: return json.loads((STATE/(already+".json")).read_text("utf8"))
            recent=set(commits(REPO,previous,tip,["tools"])) & linked
            if not recent: return
            head=next(s for s in git(REPO,"rev-list",tip,"^"+previous).splitlines() if s in recent)
        changed=set(commits(REPO,previous,head,["tools"]))
        if not changed: return
        if changed-linked: raise ValueError("网页登记需要覆盖自上次上线起的首页提交")
        scope=json.loads((Path(__file__).parent/"projects.json").read_text("utf8"))["web"]["sources"][0]["paths"]
        if changed!=linked or any(not p.startswith("tools/") for s in linked for p in changed_files(REPO,s,scope)):
            return
        paths=git(REPO,"diff","--no-renames","--name-only",previous,head,"--","tools").splitlines()
        if any(p not in ("tools/index.html","tools/src/app.js","tools/src/app.css") and not ASSET.fullmatch(p.removeprefix("tools/")) for p in paths):
            return
        for remote in ("origin","gitee"):
            branch=git(REPO,"symbolic-ref","--short","HEAD")
            published=git(REPO,"ls-remote","--exit-code",remote,"refs/heads/"+branch).split()[0]
            git(REPO,"merge-base","--is-ancestor",head,published)
        files=candidate(REPO,head)
        before=candidate(REPO,previous)
        if sha(before["index.html"])!=prior["entry_sha256"]: raise ValueError("网页登记的旧版源码摘要不一致")
        write_json(unfinished,{"commit":head,"previous":previous})
        (STATE/(previous+".html")).write_bytes(before["index.html"])
        publish(files,before)
        record={**prior,"commit":head,"commits":sorted(changed),"entry_sha256":sha(files["index.html"]),"verified":list(SITES)}
        write_json(STATE/(head+".json"),record)
        write_json(cfg,record)
        unfinished.unlink(missing_ok=True)
        return record

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command",choices=["enroll","check"])
    if parser.parse_args().command=="enroll": result=enroll()
    else:
        head=git(REPO,"rev-parse","HEAD")
        files=candidate(REPO,head)
        for site in SITES: verify(site,files)
        result={"commit":head,"verified":list(SITES),"files":list(files)}
    print(json.dumps(result,ensure_ascii=False))
