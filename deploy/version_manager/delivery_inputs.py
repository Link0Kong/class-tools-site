"""Receive source registrations and fetch only the upstreams pinned by the installed policy."""
import os
import re
import subprocess
import tempfile
from pathlib import Path

from sources import SHA, git

def upstream(repo,*args):
    env={**os.environ,"GIT_TERMINAL_PROMPT":"0","GIT_CONFIG_NOSYSTEM":"1","GIT_CONFIG_GLOBAL":os.devnull}
    process=subprocess.run(["git","-c","credential.helper=","-c","core.hooksPath=NUL","-c","core.autocrlf=false",
                            "-c","protocol.allow=never","-c","protocol.https.allow=always","-C",str(repo),*args],
                           stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE,env=env,timeout=120)
    if process.returncode: raise ValueError("无法从登记的只读远端同步源码，请核对连接和读取权限")
    return process.stdout.decode("ascii","replace").strip()

def sync(life,key):
    if key in life.policy.get("admin_mirrors", []):
        return  # The operator provisions and pins this project's isolated release checkout.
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
        # Each release unit keeps its own immutable checkout. Several units use the same web
        # repository, so new objects are fetched into a single protected store per repository.
        cache=life.state/"git-objects"/name
        if not cache.exists():
            cache.parent.mkdir(parents=True,exist_ok=True)
            upstream(root,"init","--bare","--template=",str(cache))
        if not dest.exists():
            with tempfile.TemporaryDirectory(dir=root) as tmp:
                src=Path(tmp)/"repository"
                upstream(root,"init","--template=",str(src))
                upstream(src,"sparse-checkout","set","--no-cone","/.classtools-release-sparse")
                src.rename(dest)
        if upstream(dest,"rev-parse","--is-bare-repository")!="false": raise ValueError("源码镜像类型无效")
        alternates=dest/".git/objects/info/alternates"
        object_path=(cache/"objects").resolve().as_posix()
        lines=alternates.read_text("utf8").splitlines() if alternates.exists() else []
        if object_path not in lines:
            alternates.write_text("\n".join([*lines,object_path])+"\n","utf8")
        exists=subprocess.run(["git","-C",str(dest),"cat-file","-e",refs[0]+"^{commit}"],capture_output=True).returncode==0
        if not exists:
            upstream(cache,"fetch","--no-tags","--no-auto-maintenance",recipe["urls"][0],"refs/heads/"+branch)
            if git(cache,"rev-parse","FETCH_HEAD^{commit}")!=refs[0]:
                raise ValueError("拉取期间远端分支已变化")
            upstream(cache,"update-ref","refs/classtools/"+refs[0],refs[0])
        if git(dest,"rev-parse",refs[0]+"^{commit}")!=refs[0]: raise ValueError("拉取期间远端分支已变化")
    for repo,sha in heads.items(): upstream(root/repo,"checkout","--quiet","--detach",sha)
    (root/".ready").touch()
