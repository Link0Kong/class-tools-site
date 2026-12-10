"""Commission the build account by compiling the existing console into a disposable directory."""
import json
import sqlite3
import tempfile
import zipfile
from contextlib import closing
from pathlib import Path

from manager import Manager
from managed_build import git_inputs
from ledger import digest
from native_build import INSTALL, SPOOL


def check(stage):
    directory = INSTALL/"deploy/version_manager"
    state = SPOOL.parent
    policy = json.loads((directory/"policy.json").read_text("utf8"))
    projects = json.loads((directory/"projects.json").read_text("utf8"))
    with closing(sqlite3.connect((state/"versions.sqlite3").as_uri()+"?mode=ro",uri=True)) as db:
        manager = Manager(db,Path(policy["workspace"]),state,projects,policy)
        root = manager.life.workspace("console")
        adapter = manager.life.adapters["console"]
        published = db.execute("SELECT id,body FROM snapshots WHERE project='console' AND state='published' "
                               "ORDER BY at DESC,rowid DESC LIMIT 1").fetchone()
        if published:
            snap = json.loads(published[1])
            if digest(snap) != published[0]:
                raise ValueError("控制台上次正式快照的摘要不符")
            heads = snap["heads"]
        else:
            baseline = policy["baselines"]["console"]
            heads = baseline["heads"]
            draft = {k:baseline[k] for k in ("version","number")}
            prior = stage/"previous-projects.json"
            initial = Manager(db,root,state,json.loads(prior.read_bytes()),policy).life.adapters["console"] if prior.exists() else adapter
            snap = {"project":"console","draft":draft,"tests":{"inputs":git_inputs(root,heads,initial.selection())}}
        with tempfile.TemporaryDirectory(dir=stage) as tmp:
            candidate = Path(tmp)/"console.zip"
            adapter.builder.build(root,snap,candidate)
            with zipfile.ZipFile(candidate) as archive:
                if archive.testzip() or "ClassTools.ServiceConsole.exe" not in archive.namelist():
                    raise ValueError("本机工具构建的控制端未通过回读")
            checks = {"heads":heads,"candidate_bytes":candidate.stat().st_size,
                      "identity":"LOCAL SERVICE","channel_writes":0,"verified":True,"failed_builds":{}}
            if (stage/"gradle.sha256").exists():
                for key, ident, raw in db.execute("SELECT project,id,body FROM snapshots WHERE state='build_failed' AND project IN ('android','windows')"):
                    failed = json.loads(raw)
                    if digest(failed) != ident:
                        raise ValueError("失败构建的源码快照摘要不符")
                    out = Path(tmp)/key
                    try:
                        manager.life.adapters[key].builder.build(manager.life.workspace(key),failed,out)
                    except ValueError as exc:
                        raise ValueError(key+" 原失败快照的隔离构建未通过："+str(exc)) from exc
                    with zipfile.ZipFile(out) as archive:
                        required = "AndroidManifest.xml" if key=="android" else "ClassTools.exe"
                        if archive.testzip() or required not in archive.namelist():
                            raise ValueError(key+" 的隔离构建产物未通过回读")
                    checks["failed_builds"][key] = {"snapshot":ident,"bytes":out.stat().st_size}
            (stage/"native-check.json").write_text(json.dumps(checks),"utf8")


if __name__=="__main__":
    check(Path(__file__).resolve().parent)
