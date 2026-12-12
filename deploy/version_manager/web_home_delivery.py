"""Deliver the static tool homepage from a verified Git revision using its existing OSS/ECS transports."""
import argparse
import contextlib
import hashlib
import json
import mimetypes
import os
import posixpath
import re
import sys
from types import ModuleType
from urllib.error import HTTPError
import uuid
from pathlib import Path
from channel_store import public_bytes, public_digest
from sources import SHA, git
from adapters import file_hash
from zipfile import ZipFile

ROOT=Path(__file__).resolve().parents[3]
REPO=ROOT/"web"
STATE=ROOT/"briefdesk/data/service-console/version-management/web-home"
SITES=("https://tool-furina-fun.oss-cn-hongkong.aliyuncs.com/","https://tool.furina.fun/")
ASSET=re.compile(r"assets/app-([0-9a-f]{8})\.(css|js)")
REMOTE_BUNDLE=re.compile(r"assets/remote-([0-9a-f]{8})\.(css|js)")
REMOTE_SOURCE=re.compile(r"assets/remote-(?:desktop|demo|peer|files|host|window|browser|workbench)-v1\.(?:css|js)")
KNOWLEDGE=re.compile(r"knowledge/[A-Za-z0-9_][A-Za-z0-9_./-]*\Z")
TRANSPORT_COMMIT="741517ee264f1cadacfc2b53c81bd914f8a453f8"
def sha(data): return hashlib.sha256(data).hexdigest()

def homepage_source(repo,commit,ext):
    source=git(repo,"show",commit+":tools/src/app."+ext,binary=True)
    if ext!="js" or not git(repo,"ls-tree","--name-only",commit,"--","draw/bundle.py"):
        return source
    builder=git(repo,"show",commit+":tools/build_static_assets.py",binary=True)
    if b"draw['browser']() + APP_JS.read_bytes()" not in builder:
        return source
    # Mirror the homepage builder using immutable blobs. Never execute code from a release candidate.
    def read(name):
        return git(repo,"show",commit+":draw/"+name,binary=True).decode("utf8").replace("\r\n","\n")
    prefix="\n;\n"+read("core.js")+read("archive.js")+read("view.js")
    prefix+="\nwindow.DrawPanelCSS="+json.dumps(read("view.css"),ensure_ascii=False)+";\n"
    return prefix.encode("utf8")+source

def candidate(repo,commit):
    if not SHA.fullmatch(commit): raise ValueError("需要完整的网页提交")
    files={"index.html":git(repo,"show",commit+":tools/index.html",binary=True)}
    refs=list(ASSET.finditer(files["index.html"].decode("utf8")))
    if {m[2] for m in refs}!={"css","js"}: raise ValueError("网页入口缺少哈希脚本或样式")
    for m in refs:
        path=m[0]
        blob=git(repo,"show",commit+":tools/"+path,binary=True)
        if sha(blob)[:8]!=m[1] or blob!=homepage_source(repo,commit,m[2]):
            raise ValueError("网页构建资源与已提交源码不匹配")
        files[path]=blob
    remote=list(REMOTE_BUNDLE.finditer(files["index.html"].decode("utf8")))
    if remote and {m[2] for m in remote}!={"css","js"}:
        raise ValueError("远控工作台缺少脚本或样式")
    for match in remote:
        path=match[0]
        blob=git(repo,"show",commit+":tools/"+path,binary=True)
        if sha(blob)[:8]!=match[1]:
            raise ValueError("远控资源与提交的哈希不符")
        files[path]=blob
    listing=git(repo,"ls-tree","-r","--name-only","-z",commit,"--","tools/knowledge")
    for name in filter(None,listing.split("\0")):
        rel=name.removeprefix("tools/")
        if not KNOWLEDGE.fullmatch(rel) or any(part.startswith(".") for part in rel.split("/")):
            continue
        files[rel]=git(repo,"show",commit+":"+name,binary=True)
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

def assets_script(files,old,include_index=True):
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
        h=sha(blob)
        if path.startswith("knowledge/"):
            if not KNOWLEDGE.fullmatch(path): raise ValueError("无效的知识工坊资源名")
            parent=posixpath.dirname(path)
            payload+=f'if test -e {path}; then if echo "{h}  {path}" | sha256sum -c --status; then :; else fetch {path} {h}; fi; else mkdir -p {parent}; fetch {path} {h}; fi\n'
            continue
        if not (ASSET.fullmatch(path) or REMOTE_BUNDLE.fullmatch(path)): raise ValueError("无效的网页资源名")
        payload+=f'if test -e {path}; then echo "{h}  {path}" | sha256sum -c --status; else fetch {path} {h}; fi\n'
    if include_index:
        payload+=r'''
echo "=== knowledge static route (first knowledge release) ==="
if grep -Fq 'handle /knowledge-api/*' /etc/caddy/Caddyfile; then
    echo "knowledge route already static"
elif grep -Fq '@knowledge path /knowledge/* /knowledge-api/*' /etc/caddy/Caddyfile; then
    cp -p /etc/caddy/Caddyfile "/etc/caddy/Caddyfile.bak-$(date +%s)"
    python3 - <<'PY_ROUTE'
from pathlib import Path
p = Path('/etc/caddy/Caddyfile')
s = p.read_text()
old = "\t@knowledge path /knowledge/* /knowledge-api/*\n\thandle @knowledge {\n\t\treverse_proxy 127.0.0.1:18762\n\t}\n\tredir /knowledge /knowledge/ 308\n"
new = "\thandle /knowledge-api/* {\n\t\treverse_proxy 127.0.0.1:18762\n\t}\n\thandle /knowledge {\n\t\tredir * /knowledge/ 308\n\t}\n\thandle /knowledge/* {\n\t\troot * /var/www/tool\n\t\ttry_files {path} {path}/index.html /knowledge/index.html\n\t\tfile_server\n\t}\n"
if old not in s:
    raise SystemExit('knowledge Caddy block not found')
p.with_name('Caddyfile.new').write_text(s.replace(old, new, 1))
PY_ROUTE
    caddy validate --config /etc/caddy/Caddyfile.new --adapter caddyfile
    mv -f /etc/caddy/Caddyfile.new /etc/caddy/Caddyfile
    systemctl reload caddy
else
    echo "FATAL knowledge Caddy route not found"
    exit 9
fi
'''
    if not include_index:
        return payload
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
def transports(repo):
    # Cloud access uses the existing deployed transport implementation, including its credential lookup.
    # Unrelated edits to deployment scripts in the development checkout must not run here.
    old_path=sys.path.copy()
    previous=sys.modules.get("sync_tools")
    try:
        modules=[]
        for name in ("sync_tools","ecs_site"):
            module=ModuleType(name)
            path="deploy/"+name+".py"
            module.__file__=str(repo/path)
            source=git(repo,"show",TRANSPORT_COMMIT+":"+path,binary=True)
            exec(compile(source,module.__file__,"exec"),module.__dict__)
            if name=="sync_tools": sys.modules[name]=module
            modules.append(module)
        yield modules
    finally:
        sys.path[:]=old_path
        if previous is None: sys.modules.pop("sync_tools",None)
        else: sys.modules["sync_tools"]=previous

def publish_oss(files,old,bucket):
    at=public_digest(SITES[0]+"index.html")
    if at not in (old,sha(files["index.html"])): raise ValueError("OSS 首页已发生其他更新")
    for path,blob in files.items():
        if path=="index.html": continue
        if path.startswith("knowledge/"):
            if not KNOWLEDGE.fullmatch(path): raise ValueError("无效的知识工坊资源名")
            ctype=mimetypes.guess_type(path)[0] or "application/octet-stream"
            # Knowledge files keep stable names; overwrite so a rebuild is actually published.
            bucket.put_object(path,blob,headers={"Cache-Control":"no-cache","Content-Type":ctype})
            verify(SITES[0],{path:blob})
            continue
        if not (ASSET.fullmatch(path) or REMOTE_BUNDLE.fullmatch(path)): raise ValueError("无效的网页资源名")
        if not bucket.object_exists(path):
            bucket.put_object(path,blob,headers={"x-oss-forbid-overwrite":"true","Cache-Control":"public, max-age=31536000, immutable",
                                                 "Content-Type":"text/css" if path.endswith(".css") else "application/javascript"})
        verify(SITES[0],{path:blob})
    if at!=sha(files["index.html"]):
        if public_digest(SITES[0]+"index.html")!=old: raise ValueError("OSS 首页已变化")
        bucket.put_object("index.html",files["index.html"],headers={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache"})
    verify(SITES[0],files)

class Homepage:
    """Use the commissioned homepage transports, one frozen candidate and one receipt per channel."""
    id="web-home-v1"

    def __init__(self,project, deployed_files=None):
        self.paths=next(src["paths"] for src in project["sources"] if src["repo"]=="web")
        self.deployed_files = deployed_files or {}

    def check(self,root,heads):
        files=candidate(root/"web",heads["web"])
        return {name:sha(data) for name,data in files.items()}

    def check_scope(self,root,heads,bases):
        names=git(root/"web","diff","--no-renames","--name-only","-z",bases["web"],heads["web"],"--",*self.paths)
        for name in filter(None,names.split("\0")):
            if name.startswith(("docs/","tools/tests/")) or name in ("deploy/ecs_site.py","tools/README.md"):
                continue
            if name.startswith("tools/knowledge/"):
                continue
            asset=name.removeprefix("tools/")
            if name in ("tools/build_static_assets.py","tools/index.html","tools/src/app.css","tools/src/app.js"):
                continue
            if not (ASSET.fullmatch(asset) or REMOTE_BUNDLE.fullmatch(asset) or REMOTE_SOURCE.fullmatch(asset)):
                # A tools file outside the frozen homepage manifest cannot be delivered by this
                # channel. Other repository paths are source-only for the homepage release.
                if name.startswith("tools/"):
                    raise ValueError("本次改动超出首页发布范围："+name)
                continue

    def check_draft(self,draft):
        if draft["channels"]!=["oss","ecs"]:
            raise ValueError("首页需要先更新 OSS，再由 ECS 获取和核验已上传文件")

    def build(self,root,snap,destination):
        files=candidate(root/"web",snap["heads"]["web"])
        if {k:sha(v) for k,v in files.items()}!=snap["tests"]:
            raise ValueError("首页与确认的源码不符")
        with ZipFile(destination,"x") as archive:
            for name,data in files.items(): archive.writestr(name,data)
        return {"sha256":file_hash(destination),"size":destination.stat().st_size}

    def verify_channel(self,root,snap,artifact,channel,previous):
        site=SITES[("oss","ecs").index(channel)]
        marker=public_digest(site+"index.html")
        if marker==snap["tests"]["index.html"]:
            for name,expected in snap["tests"].items():
                if public_digest(site+name)!=expected: raise ValueError("首页资源回读不一致："+name)
            return {"sha256":file_hash(artifact),"marker":marker,"url":site}
        if marker==snap["channel_bases"][channel]: return {"status":"baseline_verified","marker":marker}
        raise ValueError("现场首页与已知版本不一致")

    def publish(self,root,snap,artifact,channel):
        old=snap["channel_bases"][channel]
        site=SITES[("oss","ecs").index(channel)]
        from release_units import preserve
        with ZipFile(artifact) as archive: files={name:archive.read(name) for name in snap["tests"]}
        new=sha(files["index.html"])
        marker=public_digest(site+"index.html")
        if marker not in (old,new): raise ValueError("现场首页与已知版本或本次候选不一致")
        before=candidate(root/"web",snap["bases"]["web"])["index.html"]
        if sha(before)==old:
            preserve(artifact,channel,before,old)
        elif marker==old:
            # A known deployment can combine two commits. Back up the exact confirmed live bytes.
            before=public_bytes(site+"index.html", 4*1024*1024)
            preserve(artifact,channel,before,old)
        if marker==new:
            try:
                complete = all(public_digest(site+name)==checksum for name,checksum in snap["tests"].items()
                               if name!="index.html")
            except HTTPError as exc:
                if exc.code!=404:
                    raise
                complete = False
            if complete:
                return {"sha256":file_hash(artifact),"marker":marker,"url":site}
        # Mutable knowledge assets may still need publishing when the entry page is unchanged.
        with transports(root/"web") as (oss,ecs):
            if channel=="oss":
                import oss2
                session=oss2.Session()
                # Ignore a developer machine's system proxy; it is not a publishing dependency.
                session.session.trust_env=False
                bucket=oss2.Bucket(oss2.Auth(*oss.load_creds()),"https://oss-cn-hongkong.aliyuncs.com","tool-furina-fun",session=session)
                publish_oss(files,old,bucket)
            else:
                verify(SITES[0],files)
                items=[(k,v) for k,v in files.items() if k!="index.html"]
                # Publish the entry only after every immutable dependency has arrived.
                chunks=[dict(items[start:start+18]) for start in range(0,len(items),18)]
                chunks.append({"index.html":files["index.html"]})
                for chunk in chunks:
                    with contextlib.redirect_stdout(sys.stderr):
                        status,code,_=ecs.run_script(assets_script(chunk,old,include_index="index.html" in chunk),timeout=240,wait=300,label="static-home")
                    if status!="Success" or code not in (0,"0",None): raise ValueError("ECS 更新回执异常，等待回读")
        return self.verify_channel(root,snap,artifact,channel,{})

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
