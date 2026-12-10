"""Incremental local Git observation. Never fetch, commit, reset or run repository hooks."""
import hashlib
import json
import re
import subprocess
from pathlib import Path
from ledger import CREDENTIAL, canonical, digest, event, now

SHA = re.compile(r"[a-f0-9]{40}(?:[a-f0-9]{24})?\Z")

def trusted_checkout(repo):
    state=Path(r"C:\ProgramData\ClassTools Release")
    console=(repo.name in ("web","windows-class-tools","service-console") and
             repo.parent in (state/"console-inputs",state/"console-inputs-v2",state/"sources/console"))
    if (console or repo.parent.parent==state/"registered-inputs") and repo.resolve()==repo:
        # Admin installs these private checkouts; only the release service can update their refs.
        return ["-c","safe.directory="+repo.as_posix()]
    return []

def git(repo, *args, binary=False):
    # Release ranges, parents and paths must describe the same immutable objects.
    cp=subprocess.run(["git","--no-optional-locks","--no-replace-objects",*trusted_checkout(repo),"-c","core.quotepath=false","-c","core.fsmonitor=false","-c","core.hooksPath=NUL","-C",str(repo),*args],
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

def follows_release(root, sources, heads, entry, *, previous_head=None):
    """Keep a verified next commit pending, including a previously deferred branch after a fast-forward."""
    fields = entry["fields"]
    if fields.get("public") or fields["disposition"] != "pending" or len(entry["links"]) != 1 or not fields.get("files"):
        return False
    link = entry["links"][0]
    name, sha = link["repo"], link["sha"]
    source = next((s for s in sources if s["repo"] == name and "paths" in s), None)
    if not source or not SHA.fullmatch(sha) or not SHA.fullmatch(heads.get(name, "")):
        return False
    repo, head = root/name, heads[name]
    try:
        if git(repo, "cat-file", "-t", sha) != "commit":
            return False
        parents = git(repo, "show", "-s", "--format=%P", sha).split()
        if len(parents) != 1:
            return False
        parent = parents[0]
        if parent != head and (not previous_head or not SHA.fullmatch(previous_head)):
            return False
        if set(changed_files(repo, sha, source["paths"])) != set(fields["files"]):
            return False
        if parent == head:
            return True
        git(repo, "merge-base", "--is-ancestor", parent, previous_head)
        git(repo, "merge-base", "--is-ancestor", previous_head, head)
        # The registered commit has exactly one parent. Once included, its merge base is itself.
        return git(repo, "merge-base", sha, head) == parent
    except (ValueError, OSError):
        return False


def uncommitted_internal(root, sources, heads, bases, entry, evidence=None):
    """Keep a documented, unpublished workspace change out of an unrelated frozen release."""
    fields = entry["fields"]
    if (len(sources) != 1 or entry["links"] or
            fields.get("public") or fields["disposition"]!="pending" or not fields.get("files")):
        return False
    repo = sources[0]["repo"]
    paths = fields["files"]
    if fields.get("source")!="workspace":
        if repo!="briefdesk" or fields.get("source")!="Codex":
            return False
        from collector_cloud import FILES
        if not set(paths).isdisjoint(FILES):
            return False
    if not all(isinstance(p,str) and re.fullmatch(r"[\w./ -]+",p) and not p.startswith(("/", "-"))
               and ".." not in p.split("/") for p in paths):
        return False
    try:
        if (evidence and evidence.get("entry_digest")==digest([fields,entry["links"]]) and
                evidence.get("missing_file") in paths):
            anchor=evidence["missing_file"]
            if all(not git(root/repo,"ls-tree",rev,"--",anchor) for rev in (bases[repo],heads[repo])):
                return True
        if git(root/repo, "diff", "--name-only", bases[repo], heads[repo], "--", *paths):
            return False
        present = git(root/repo,"ls-tree","-r","--name-only","-z",heads[repo],"--",*paths)
        return bool(set(paths)-set(present.split("\0")))
    except (KeyError,ValueError,OSError):
        return False

def observe(db, root, key, source, record=True, *, ref="HEAD"):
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
            if record and previous and changed:
                ident="local-"+digest([key,name,cursor,fingerprint])
                if not db.execute("SELECT 1 FROM entries WHERE id=?",(ident,)).fetchone():
                    event(db,key,{"id":ident,"fields":{"title":"本机源码变更待补充","files":changed,
                          "disposition":"incomplete","source":name}},"filesystem")
            cursor=fingerprint
        else:
            if Path(git(repo,"rev-parse","--show-toplevel")).resolve()!=repo.resolve():
                raise ValueError("注册目录不是独立仓库根目录")
            head=git(repo,"rev-parse",ref)
            paths=source["paths"]
            dirty=git(repo,"status","--porcelain=v1","--no-renames","-z","--",*paths)
            report.update(branch=git(repo,"rev-parse","--abbrev-ref","HEAD"),head=head,
                          dirty=list(filter(None,dirty.split("\0"))),last_change=git(repo,"log","-1","--format=%cI",head,"--",*paths))
            for sha in commits(repo,cursor,head,paths) if record else ():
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
    if record: db.execute("INSERT OR REPLACE INTO scans VALUES(?,?,?,?)",(key,name,cursor,canonical(report)))
    return report

def validate_link(root, config, link):
    repo_name,sha=link["repo"],link["sha"]
    source=next((s for s in config["sources"] if s["repo"]==repo_name and "paths" in s),None)
    if not source or not SHA.fullmatch(sha):
        raise ValueError("Git 关联与项目不匹配")
    if git(root/repo_name,"rev-parse","--verify",sha+"^{commit}")!=sha or not changed_files(root/repo_name,sha,source["paths"]):
        raise ValueError("提交未修改本发布单元")
    return repo_name,sha
