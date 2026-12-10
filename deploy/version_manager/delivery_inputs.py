"""Receive source registrations and fetch only the upstreams pinned by the installed policy."""
import base64
from contextlib import contextmanager
import os
import re
import subprocess
import tempfile
import time
from pathlib import Path

from ledger import failed_before_delivery
from sources import SHA, git, trusted_checkout

CONSOLE_REPOS = ("web", "windows-class-tools", "service-console")
PROJECT_REPOS = {
    "web": ("web",), "server": ("web", "mp-class-tools"),
    "android": ("android-class-tools","web"), "harmony": ("harmony-class-tools",),
    "mp": ("mp-class-tools",), "windows": ("windows-class-tools",),
    "showcase": ("class-tools-showcase","web"), "collector":("briefdesk",), "console": CONSOLE_REPOS,
}
PACK_LIMIT = 48 * 1024 * 1024
PREPARE_LIMIT = 4 * (PACK_LIMIT // 3) + 1048576


SOURCE_REF = "refs/classtools/console-input"


def console_stores(life):
    legacy = life.state/"console-inputs"
    return (life.state/"console-inputs-v2", legacy) if life.policy.get("refresh_standalone_console") else (legacy,)


def tracks_registered(life, key, name):
    if key not in life.policy.get("admin_mirrors", ()):
        return False
    if key == "console":
        if name == "service-console" and not life.policy.get("refresh_standalone_console"):
            return False
        return name in CONSOLE_REPOS and bool(life.policy.get("refresh_console_sources"))
    return key in life.policy.get("registered_source_projects", ()) and name in PROJECT_REPOS.get(key, ())


def pinned_input(repo):
    return git(repo,"for-each-ref","--format=%(objectname)",SOURCE_REF)


def source_plan(life, key):
    names = [n for n in PROJECT_REPOS.get(key, ()) if tracks_registered(life, key, n)]
    if not names:
        return {}
    active = life.active(key)
    if active and not failed_before_delivery(life.db,active):
        raise ValueError("已有锁定快照")
    plan = {}
    for name in names:
        links = life.db.execute("""SELECT DISTINCT l.sha FROM links l JOIN entries e ON e.id=l.entry
                    WHERE e.project=? AND e.archived IS NULL AND l.repo=?""", (key,name))
        repo = life.workspace(key)/name
        plan[name] = {"base":pinned_input(repo) or git(repo,"rev-parse","HEAD"), "registered":[r[0] for r in links]}
    return plan


def source_packs(root, plan):
    """Read only committed objects reachable on both synchronized tracking branches."""
    result = {}
    total = 0
    for name, item in plan.items():
        if name not in {n for group in PROJECT_REPOS.values() for n in group} or not SHA.fullmatch(item["base"]):
            raise ValueError("源码计划无效")
        base = item["base"]
        registered = set(item["registered"]) - {base}
        if not registered:
            # The node already holds the pinned input. No desktop Git objects will be sent.
            continue
        repo = root/"briefdesk/release-source" if name=="briefdesk" else root/name
        branch = git(repo,"symbolic-ref","--short","HEAD")
        refs = ([git(repo,"rev-parse","HEAD")] * 2 if name in ("class-tools-showcase","briefdesk") else
                [git(repo,"rev-parse","--verify","refs/remotes/"+remote+"/"+branch+"^{commit}")
                 for remote in ("origin","gitee")])
        if refs[0]!=refs[1]:
            remotes=(("origin","github.com"),("gitee","gitee.com"))
            if {"origin","gitee"}<=set(git(repo,"remote").splitlines()) and all(re.fullmatch(r"https://"+re.escape(site)+r"/[\w.-]+/[\w.-]+",
                                git(repo,"remote","get-url",remote)) for remote,site in remotes):
                for remote,_ in remotes:
                    ref="refs/remotes/"+remote+"/"+branch
                    git(repo,"fetch","--quiet","--no-tags",remote,"refs/heads/"+branch+":"+ref)
                refs=[git(repo,"rev-parse","refs/remotes/"+remote+"/"+branch) for remote,_ in remotes]
        if refs[0] != refs[1]:
            raise ValueError(name+" 双远端尚未同步")
        git(repo,"merge-base","--is-ancestor",base,refs[0])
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


def prepare_object_store(life, key):
    # Original administrator checkouts stay read-only. Git alternates reuse all their existing objects.
    dest = console_stores(life)[0]
    if (dest/".ready").is_file():
        return
    frozen = life.workspace(key)
    with tempfile.TemporaryDirectory(prefix="console-input-", dir=life.state) as folder:
        staging = Path(folder)/"sources"
        staging.mkdir()
        for name in CONSOLE_REPOS:
            original, repo = frozen/name, staging/name
            sha = (pinned_input(original) if tracks_registered(life,key,name) else "") or git(original,"rev-parse","HEAD")
            repo.mkdir()
            git(repo,"init","--quiet","--template=")
            (repo/".git/objects/info/alternates").write_text(
                (original/".git/objects").resolve().as_posix()+"\n",encoding="utf8",newline="\n")
            git(repo,"sparse-checkout","set","--no-cone","/.classtools-release-sparse")
            git(repo,"checkout","--quiet","--detach",sha)
        (staging/".ready").touch()
        for attempt in range(5):
            try:
                staging.rename(dest)
                break
            except PermissionError as exc:
                # A scanner can briefly hold a freshly closed Git object on Windows.
                if getattr(exc,"winerror",None) not in (5,32,33) or attempt==4:
                    raise
                time.sleep(0.1 * 2**attempt)


@contextmanager
def prepared_sources(life, key, packs, *, restore=False):
    """Only pinned fast-forwards named by the ledger may enter a release preflight."""
    if not packs:
        yield
        return
    plan = source_plan(life,key)
    if not isinstance(packs,dict) or not set(packs).issubset(plan):
        raise ValueError("此项目未开通登记源码增量")
    if key == "console":
        prepare_object_store(life,key)
    root = life.workspace(key)
    targets = {}
    previous = {}
    total = 0
    clean_env = {**os.environ,"GIT_CONFIG_NOSYSTEM":"1","GIT_CONFIG_GLOBAL":os.devnull,
                 "GIT_TERMINAL_PROMPT":"0","GIT_NO_REPLACE_OBJECTS":"1","TEMP":str(life.state),"TMP":str(life.state)}
    def command(repo,*args,data=None):
        cp = subprocess.run(["git","--no-optional-locks",*trusted_checkout(repo),"-c","core.hooksPath="+os.devnull,
                             "-c","core.fsmonitor=false","-c","core.autocrlf=false","-c","protocol.allow=never",
                             "-c","user.name=ClassTools Release","-c","user.email=release@localhost.invalid",
                             "-C",str(repo),*args],input=data if data is not None else b"",
                            capture_output=True,timeout=120,env=clean_env)
        if cp.returncode:
            detail = cp.stderr.decode("utf8","replace").lower()
            cause = next((text for fragment,text in (
                ("permission denied","没有目录写入权限"),("access is denied","没有目录写入权限"),
                ("unable to create","无法创建 Git 文件"),("pack exceeds","增量超过上限"),
                ("missing","缺少 Git 对象"),("invalid","对象格式无效"),("not set","Git 运行环境未配置"),
                ("dubious ownership","目录所有者不符"),("unable to read","对象无法读取"),
                ("no such file","缺少所需文件")) if fragment in detail), "校验失败")
            # Keep opaque paths and payload contents out of the operator-facing error.
            raise ValueError(repo.name+" 的 "+args[0]+" 未完成（"+str(cp.returncode)+"）："+cause)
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
        previous[name] = pinned_input(repo)
    moved = []
    try:
        for name, target in targets.items():
            # Archives use immutable commits. Keep the administrator's working files and detached HEAD intact.
            command(root/name,"update-ref",SOURCE_REF,target,previous[name] or "0"*len(target))
            moved.append(name)
        yield
    except BaseException:
        restore = True
        raise
    finally:
        if restore:
            for name in reversed(moved):
                if previous[name]:
                    command(root/name,"update-ref",SOURCE_REF,previous[name],targets[name])
                else:
                    command(root/name,"update-ref","-d",SOURCE_REF,targets[name])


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
        original=alternates.read_bytes() if alternates.exists() else b""
        lines=original.decode("utf8").splitlines()
        if object_path not in lines:
            lines.append(object_path)
        normalized=("\n".join(lines)+"\n").encode("utf8")
        if normalized!=original:
            alternates.write_bytes(normalized)
        exists=subprocess.run(["git","-C",str(dest),"cat-file","-e",refs[0]+"^{commit}"],capture_output=True).returncode==0
        if not exists:
            upstream(cache,"fetch","--no-tags","--no-auto-maintenance",recipe["urls"][0],"refs/heads/"+branch)
            if git(cache,"rev-parse","FETCH_HEAD^{commit}")!=refs[0]:
                raise ValueError("拉取期间远端分支已变化")
            upstream(cache,"update-ref","refs/classtools/"+refs[0],refs[0])
        if git(dest,"rev-parse",refs[0]+"^{commit}")!=refs[0]: raise ValueError("拉取期间远端分支已变化")
    for repo,sha in heads.items(): upstream(root/repo,"checkout","--quiet","--detach",sha)
    (root/".ready").touch()
