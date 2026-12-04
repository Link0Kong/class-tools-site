"""Receive source registrations and fetch only the upstreams pinned by the installed policy."""
import base64
from contextlib import contextmanager
import os
import re
import subprocess
import tempfile
from pathlib import Path

from sources import SHA, git

# These two checkout roots are administrator-owned. The standalone console stays on its curated ref.
CONSOLE_REPOS = ("web", "windows-class-tools")
PACK_LIMIT = 48 * 1024 * 1024
PREPARE_LIMIT = 4 * (PACK_LIMIT // 3) + 1048576


def source_plan(life, key):
    if (key != "console" or not life.policy.get("refresh_console_sources") or
            key not in life.policy.get("admin_mirrors", ())):
        return {}
    if life.active(key):
        raise ValueError("已有锁定快照")
    plan = {}
    for name in CONSOLE_REPOS:
        links = life.db.execute("""SELECT DISTINCT l.sha FROM links l JOIN entries e ON e.id=l.entry
                    WHERE e.project=? AND e.archived IS NULL AND l.repo=?""", (key,name))
        plan[name] = {"base":git(life.workspace(key)/name,"rev-parse","HEAD"), "registered":[r[0] for r in links]}
    return plan


def source_packs(root, plan):
    """Read only committed objects reachable on both synchronized tracking branches."""
    result = {}
    total = 0
    for name, item in plan.items():
        if name not in CONSOLE_REPOS or not SHA.fullmatch(item["base"]):
            raise ValueError("源码计划无效")
        repo, base = root/name, item["base"]
        branch = git(repo,"symbolic-ref","--short","HEAD")
        refs = [git(repo,"rev-parse","--verify","refs/remotes/"+remote+"/"+branch+"^{commit}")
                for remote in ("origin","gitee")]
        if refs[0] != refs[1]:
            raise ValueError(name+" 双远端尚未同步")
        git(repo,"merge-base","--is-ancestor",base,refs[0])
        registered = set(item["registered"])
        newer = git(repo,"rev-list","--topo-order",refs[0],"^"+base).splitlines()
        target = next((sha for sha in newer if sha in registered), None)
        if not target:
            continue
        raw = subprocess.run(["git","--no-replace-objects","-C",str(repo),"pack-objects","--stdout",
                              "--revs","--delta-base-offset"],input=(target+"\n^"+base+"\n").encode("ascii"),
                             capture_output=True,timeout=120,check=True).stdout
        total += len(raw)
        if total > PACK_LIMIT:
            raise ValueError("本次源码增量超过 48 MiB，需要维护者同步受保护快照")
        result[name] = {"base":base, "target":target, "pack":base64.b64encode(raw).decode("ascii")}
    return result


@contextmanager
def prepared_sources(life, key, packs):
    """Only pinned fast-forwards named by the ledger may enter a release preflight."""
    if not packs:
        yield
        return
    plan = source_plan(life,key)
    if not isinstance(packs,dict) or not set(packs).issubset(plan):
        raise ValueError("此项目未开通登记源码增量")
    root = life.workspace(key)
    targets = {}
    total = 0
    clean_env = {**os.environ,"GIT_CONFIG_NOSYSTEM":"1","GIT_CONFIG_GLOBAL":os.devnull,
                 "GIT_TERMINAL_PROMPT":"0","GIT_NO_REPLACE_OBJECTS":"1"}
    def command(repo,*args,data=None):
        cp = subprocess.run(["git","--no-optional-locks","-c","core.hooksPath="+os.devnull,
                             "-c","core.fsmonitor=false","-c","submodule.recurse=false","-c","protocol.allow=never",
                             "-C",str(repo),*args],input=data if data is not None else b"",
                            capture_output=True,timeout=120,env=clean_env)
        if cp.returncode:
            raise ValueError(repo.name+" 的 Git 增量或受保护快照未通过校验")
        return cp.stdout
    for name, obj in packs.items():
        base, target = obj["base"], obj["target"]
        if base != plan[name]["base"] or target not in plan[name]["registered"] or not SHA.fullmatch(target):
            raise ValueError("源码已变化或提交尚未登记，请重新核对")
        data = base64.b64decode(obj["pack"],validate=True)
        total += len(data)
        if total > PACK_LIMIT:
            raise ValueError("源码增量超过上限")
        repo = root/name
        if command(repo,"status","--porcelain","--untracked-files=normal"):
            raise ValueError(name+" 的受保护快照有未保存的更改")
        command(repo,"index-pack","--strict","--stdin","--max-input-size="+str(PACK_LIMIT),data=data)
        command(repo,"merge-base","--is-ancestor",base,target)
        targets[name] = target
    moved = []
    try:
        for name, target in targets.items():
            command(root/name,"checkout","--quiet","--detach",target)
            moved.append(name)
        yield
    except BaseException:
        for name in reversed(moved):
            command(root/name,"checkout","--quiet","--detach",plan[name]["base"])
        raise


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
