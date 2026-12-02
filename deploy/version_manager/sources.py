"""Incremental local Git observation. Never fetch, commit, reset or run repository hooks."""
import hashlib
import json
import re
import subprocess
from pathlib import Path
from ledger import CREDENTIAL, canonical, digest, event, now

SHA = re.compile(r"[a-f0-9]{40}(?:[a-f0-9]{24})?\Z")

def git(repo, *args, binary=False):
    cp=subprocess.run(["git","--no-optional-locks","-c","core.quotepath=false","-c","core.fsmonitor=false","-c","core.hooksPath=NUL","-C",str(repo),*args],
                      stdin=subprocess.DEVNULL,capture_output=True,timeout=90)
    if cp.returncode:
        raise ValueError("Git 无法完成 " + args[0] + "，请核对仓库、提交与权限")
    return cp.stdout if binary else cp.stdout.decode("utf-8","replace").rstrip("\r\n")

def commits(repo, start, head, paths):
    if not SHA.fullmatch(start) or not SHA.fullmatch(head):
        raise ValueError("需要完整 Git SHA")
    git(repo,"merge-base","--is-ancestor",start,head)
    if start==head:
        return []
    return git(repo,"rev-list","--full-history","--reverse",start+".."+head,"--",*paths).splitlines()

def changed_files(repo, sha, paths):
    value=git(repo,"diff-tree","--root","-m","--no-renames","--no-commit-id","--name-only","-r","-z",sha,"--",*paths)
    return sorted(set(filter(None,value.split("\0"))))

def observe(db, root, key, source):
    name=source["repo"]
    repo=root/name
    previous=db.execute("SELECT cursor,report FROM scans WHERE project=? AND repo=?",(key,name)).fetchone()
    cursor=previous[0] if previous else source.get("start","")
    if previous and json.loads(previous[1]).get("scope")!=digest(source) and "paths" in source:
        cursor=source["start"]
    report={"scope":digest(source),"repo":name,"at":now(),"branch":"","head":"","dirty":[],"error":""}
    try:
        if not repo.is_dir():
            raise ValueError("源码目录不存在")
        if "files" in source:
            files={}
            for pattern in source["files"]:
                for p in sorted(repo.glob(pattern)):
                    relative=p.relative_to(repo)
                    if {"obj","bin","__pycache__"} & set(relative.parts) or not p.is_file():
                        continue
                    if p.is_symlink() or not p.resolve().is_relative_to(repo.resolve()):
                        raise ValueError("本机源码目录存在外部文件链接")
                    files[relative.as_posix()]=hashlib.sha256(p.read_bytes()).hexdigest()
            fingerprint=digest(files)
            old=json.loads(previous[1]).get("hashes",{}) if previous else {}
            changed=sorted(k for k in files.keys()|old.keys() if files.get(k)!=old.get(k))
            report.update(hashes=files,head=fingerprint,error="此源目录没有 Git 基线，正式审核阻断")
            if previous and changed:
                ident="local-"+digest([key,name,cursor,fingerprint])
                if not db.execute("SELECT 1 FROM entries WHERE id=?",(ident,)).fetchone():
                    event(db,key,{"id":ident,"fields":{"title":"本机源码变更待补充","files":changed,
                          "disposition":"incomplete","source":name}},"filesystem")
            cursor=fingerprint
        else:
            if Path(git(repo,"rev-parse","--show-toplevel")).resolve()!=repo.resolve():
                raise ValueError("注册目录不是独立仓库根目录")
            head=git(repo,"rev-parse","HEAD")
            paths=source["paths"]
            dirty=git(repo,"status","--porcelain=v1","--no-renames","-z","--",*paths)
            report.update(branch=git(repo,"rev-parse","--abbrev-ref","HEAD"),head=head,
                          dirty=list(filter(None,dirty.split("\0"))),last_change=git(repo,"log","-1","--format=%cI",head,"--",*paths))
            for sha in commits(repo,cursor,head,paths):
                existing=db.execute("""SELECT 1 FROM links JOIN entries ON entries.id=entry
                   WHERE project=? AND repo=? AND sha=?""",(key,name,sha)).fetchone()
                if existing:
                    continue
                ident="git-"+digest([key,name,sha])
                title=git(repo,"show","-s","--format=%s",sha) or "Git 提交"
                if CREDENTIAL.search(title): title="Git 提交（原始主题需脱敏）"
                fields={"title":title[:500],"files":changed_files(repo,sha,paths),"source":"git",
                        "disposition":"incomplete","description":"分支 "+report["branch"]}
                event(db,key,{"id":ident,"fields":fields},"git")
                db.execute("INSERT INTO links VALUES(?,?,?)",(ident,name,sha))
            cursor=head
    except (ValueError,OSError,subprocess.TimeoutExpired) as exc:
        report["error"]=str(exc)
        if previous and "files" in source:
            report["hashes"]=json.loads(previous[1]).get("hashes",{})
    db.execute("INSERT OR REPLACE INTO scans VALUES(?,?,?,?)",(key,name,cursor,canonical(report)))
    return report

def validate_link(root, config, link):
    repo_name,sha=link["repo"],link["sha"]
    source=next((s for s in config["sources"] if s["repo"]==repo_name and "paths" in s),None)
    if not source or not SHA.fullmatch(sha):
        raise ValueError("Git 关联与项目不匹配")
    if git(root/repo_name,"rev-parse","--verify",sha+"^{commit}")!=sha or not changed_files(root/repo_name,sha,source["paths"]):
        raise ValueError("提交未修改本发布单元")
    return repo_name,sha

def preview_patch(repo, sha, names, limit=48000):
    allowed=[]
    for name in names:
        lower=name.lower()
        if (Path(name).suffix.lower() in (".py",".cs",".js",".ts",".ets",".kt",".kts",".css",".xaml",".wxml",".wxss",".md")
                and not any(part in lower for part in ("secret","credential","roster","keystore","private","/data/"))):
            allowed.append(name)
    if not allowed:
        return "该提交没有适合在控制端预览的文本文件"
    proc=subprocess.Popen(["git","--literal-pathspecs","-C",str(repo),"show","--no-ext-diff","--no-textconv",
                           "--format=","--unified=2",sha,"--",*allowed],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    try:
        output=proc.stdout.read(limit+1)
    finally:
        proc.stdout.close()
        if proc.poll() is None: proc.kill()
        proc.wait(timeout=10)
    lines=output[:limit].decode("utf8","replace").splitlines()
    safe=["[已省略疑似凭据行]" if CREDENTIAL.search(line) else line[:1000] for line in lines]
    if len(output)>limit: safe.append("… 已截断，请在仓库中查看该提交完整差异。")
    return "\n".join(safe)
