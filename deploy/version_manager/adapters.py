"""Fixed-input adapters. Only the installed executor can call a production transport."""
import gzip
from contextlib import contextmanager
import hashlib
import io
import os
import re
import tarfile
import urllib.request
from pathlib import Path, PurePosixPath
from sources import git

def file_hash(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream,"sha256").hexdigest()

class Showcase:
    id="showcase-static-v1"

    def __init__(self, *, desktop=False):
        self.desktop = desktop

    def check(self, root, heads):
        repo=root/"class-tools-showcase"
        sha=heads["class-tools-showcase"]
        tree=git(repo,"rev-parse",sha+":dist")
        index=git(repo,"show",sha+":dist/index.html",binary=True)
        markers=("闽ICP备2026042939号-2","35010202002375","https://beian.miit.gov.cn/","media/gongan.png")
        if not all(marker.encode() in index for marker in markers):
            raise ValueError("展示页备案页脚检查失败")
        for name in ("style.css","app.js","media/gongan.png"):
            git(repo,"cat-file","-e",sha+":dist/"+name)
        if b"foot-legal" not in git(repo,"show",sha+":dist/style.css",binary=True):
            raise ValueError("页脚样式缺失")
        for record in git(repo,"ls-tree","-rz",sha+":dist").split("\0"):
            if record and not record.startswith(("100644 blob ","100755 blob ")):
                raise ValueError("静态站不接受文件链接或子模块")
        return {"test":"备案页脚、脚本、样式、备案图标及 Git 树类型","tree":tree,
                "index_sha256":hashlib.sha256(index).hexdigest()}

    def build(self, root, snapshot, destination):
        heads=snapshot["heads"]
        if self.check(root,heads)!=snapshot["tests"]:
            raise ValueError("固定源码的复检结果与快照不一致")
        repo=root/"class-tools-showcase"
        sha=heads["class-tools-showcase"]
        mtime=git(repo,"show","-s","--format=%cI",sha)
        raw=git(repo,"archive","--format=tar","--mtime="+mtime,sha+":dist",binary=True)
        with tarfile.open(fileobj=io.BytesIO(raw), mode="r:") as archive:
            for member in archive:
                path=PurePosixPath(member.name)
                if path.is_absolute() or ".." in path.parts or "\\" in member.name or not (member.isfile() or member.isdir()):
                    raise ValueError("静态产物包含不支持的成员")
        with destination.open("xb") as out, gzip.GzipFile(filename="",fileobj=out,mode="wb",mtime=0) as compressed:
            compressed.write(raw)
        return {"size":destination.stat().st_size,"sha256":file_hash(destination),"adapter":self.id}

    @contextmanager
    def transports(self, root):
        if self.desktop:
            from web_home_delivery import transports
            with transports(root/"web") as modules:
                yield modules
            return
        import sys
        previous=sys.path.copy()
        try:
            sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
            import ecs_site
            import sync_tools
            yield sync_tools,ecs_site
        finally:
            sys.path[:]=previous

    def publish(self, root, snapshot, artifact, channel):
        if channel!="ecs":
            raise ValueError("展示官网渠道未接入")
        with self.transports(root) as (sync_tools,ecs_site):
            return self.deploy(root,snapshot,artifact,sync_tools,ecs_site)

    def deploy(self, root, snapshot, artifact, sync_tools, ecs_site):
        import oss2
        checksum=file_hash(artifact)
        object_name="showcase/candidates/"+checksum+".tar.gz"
        # The commissioned desktop and service transports use their own identities.
        identity = sync_tools.load_creds() if self.desktop else (os.environ["ALIYUN_AK_ID"],os.environ["ALIYUN_AK_SECRET"])
        bucket=oss2.Bucket(oss2.Auth(*identity),
                           "https://"+sync_tools.REGION+".aliyuncs.com",sync_tools.BUCKET)
        bucket.put_object_from_file(object_name,str(artifact),headers={"Content-Type":"application/gzip"})
        expected=snapshot["tests"]["index_sha256"]
        baseline=snapshot["bases"]["class-tools-showcase"]
        previous=snapshot.get("channel_bases",{}).get("ecs") or hashlib.sha256(
            git(root/"class-tools-showcase","show",baseline+":dist/index.html",binary=True)).hexdigest()
        if not all(re.fullmatch(r"[0-9a-f]{64}",h) for h in (expected,previous)):
            raise ValueError("审核首页摘要无效")
        script=r"""set -euo pipefail
exec 9>/var/lock/class-tools-showcase.lock
flock -x 9
mkdir -p /var/www/tool_backup
echo '__PREVIOUS__  /var/www/tool/showcase/index.html' | sha256sum -c -
stage=$(mktemp -d /var/www/.ct-showcase.XXXXXXXX)
backup=$(mktemp -d /var/www/tool_backup/showcase.XXXXXXXX)
trap 'rm -rf -- "$stage"' EXIT
curl -fsSL --max-time 900 '__URL__' -o "$stage/site.tgz"
echo '__SUM__  '"$stage/site.tgz" | sha256sum -c -
mkdir "$stage/new"
tar --no-same-owner -xzf "$stage/site.tgz" -C "$stage/new"
echo '__INDEX__  '"$stage/new/index.html" | sha256sum -c -
chmod -R a+rX "$stage/new"
live=/var/www/tool/showcase
if [ -e "$live" ]; then mv "$live" "$backup/previous"; fi
if ! mv "$stage/new" "$live"; then
  if [ -e "$backup/previous" ]; then mv "$backup/previous" "$live"; fi
  exit 1
fi
if ! curl -fsS --max-time 30 http://127.0.0.1/showcase/ | sha256sum | grep -q '^__INDEX__ '; then
  mv "$live" "$backup/failed"
  if [ -e "$backup/previous" ]; then mv "$backup/previous" "$live"; fi
  exit 1
fi
printf '%s\n' "$backup" > "/var/www/tool_backup/.showcase-receipt-__SUM__"
echo "SHOWCASE_VERIFIED __SUM__ $backup"
"""
        script=script.replace("__URL__",ecs_site.OSS_BASE+"/"+object_name).replace("__SUM__",checksum).replace("__INDEX__",expected).replace("__PREVIOUS__",previous)
        status,code,output=ecs_site.run_script(script,label="showcase-authorized",timeout=1000,wait=1200)
        match=re.search(r"SHOWCASE_VERIFIED "+checksum+r" (/var/www/tool_backup/showcase\.[a-zA-Z0-9]+)",output or "")
        if status!="Success" or str(code)!="0" or not match:
            raise ValueError("ECS 回执或备份回读失败，需核查实际渠道状态")
        request=urllib.request.Request("https://tool.furina.fun/showcase/",headers={"Accept-Encoding":"identity","Cache-Control":"no-cache"})
        with urllib.request.urlopen(request,timeout=30) as reply:
            if reply.status!=200 or hashlib.sha256(reply.read()).hexdigest()!=expected:
                raise ValueError("公网首页摘要与候选产物不一致，需核查渠道")
        return {"url":"https://tool.furina.fun/showcase/","sha256":checksum,
                "index_sha256":expected,"backup":match.group(1)}

    def verify_channel(self, root, snapshot, artifact, channel, previous):
        """Reconcile an ambiguous transport result without repeating a deployment."""
        if channel != "ecs":
            raise ValueError("未知展示渠道")
        from channel_store import public_digest
        baseline = snapshot.get("channel_bases",{}).get(channel)
        if (self.desktop and baseline and baseline!=snapshot["tests"]["index_sha256"] and
                public_digest("https://tool.furina.fun/showcase/")==baseline):
            return {"status":"baseline_verified","marker":baseline,"sha256":file_hash(artifact)}
        with self.transports(root) as (_,ecs_site):
            return self.inspect_deployment(snapshot,artifact,ecs_site)

    def inspect_deployment(self, snapshot, artifact, ecs_site):
        checksum = file_hash(artifact)
        key = "showcase/candidates/" + checksum + ".tar.gz"
        script = r"""set -euo pipefail
exec 9>/var/lock/class-tools-showcase.lock
flock -s 9
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
curl -fsSL --max-time 900 '__URL__' -o "$tmp/candidate.tgz"
echo '__SUM__  '"$tmp/candidate.tgz" | sha256sum -c -
mkdir "$tmp/tree"
tar --no-same-owner -xzf "$tmp/candidate.tgz" -C "$tmp/tree"
diff -qr "$tmp/tree" /var/www/tool/showcase >/dev/null
cat "/var/www/tool_backup/.showcase-receipt-__SUM__"
""".replace("__SUM__",checksum).replace("__URL__",ecs_site.OSS_BASE+"/"+key)
        status,code,output = ecs_site.run_script(script,label="showcase-readback",timeout=1000,wait=1200)
        backup = re.search(r"(?m)^(/var/www/tool_backup/showcase\.[a-zA-Z0-9]+)\s*$",output or "")
        if status!="Success" or str(code)!="0" or not backup:
            raise ValueError("现场目录或备份回执与候选不匹配，保留待核查状态")
        url="https://tool.furina.fun/showcase/"
        with urllib.request.urlopen(urllib.request.Request(url,headers={"Cache-Control":"no-cache","Accept-Encoding":"identity"}),timeout=30) as reply:
            if reply.status!=200 or hashlib.sha256(reply.read()).hexdigest()!=snapshot["tests"]["index_sha256"]:
                raise ValueError("公网回读未通过")
        return {"url":url,"sha256":checksum,"marker":snapshot["tests"]["index_sha256"],
                "backup":backup.group(1),"verified":"full-tree-and-public-index"}
