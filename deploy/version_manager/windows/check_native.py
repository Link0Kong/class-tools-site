"""Commission the build account by compiling the existing console into a disposable directory."""
import json
import sqlite3
import tempfile
import zipfile
from contextlib import closing
from pathlib import Path

from manager import Manager
from managed_build import git_inputs
from delivery_inputs import pinned_input, tracks_registered
from native_build import INSTALL, SPOOL
from sources import git


def check(stage):
    directory = INSTALL/"deploy/version_manager"
    state = SPOOL.parent
    policy = json.loads((directory/"policy.json").read_text("utf8"))
    projects = json.loads((directory/"projects.json").read_text("utf8"))
    with closing(sqlite3.connect((state/"versions.sqlite3").as_uri()+"?mode=ro",uri=True)) as db:
        manager = Manager(db,Path(policy["workspace"]),state,projects,policy)
        root = manager.life.workspace("console")
        adapter = manager.life.adapters["console"]
        selection = adapter.selection()
        heads = {repo:(pinned_input(root/repo) if tracks_registered(manager.life,"console",repo) else "")
                or git(root/repo,"rev-parse","HEAD") for repo in selection}
        baseline = policy["baselines"]["console"]
        draft = {k:baseline[k] for k in ("version","number")}
        snap = {"project":"console","draft":draft,"tests":{"inputs":git_inputs(root,heads,selection)}}
        with tempfile.TemporaryDirectory(dir=stage) as tmp:
            candidate = Path(tmp)/"console.zip"
            adapter.builder.build(root,snap,candidate)
            with zipfile.ZipFile(candidate) as archive:
                if archive.testzip() or "ClassTools.ServiceConsole.exe" not in archive.namelist():
                    raise ValueError("本机工具构建的控制端未通过回读")
            (stage/"native-check.json").write_text(json.dumps({"heads":heads,"candidate_bytes":candidate.stat().st_size,
                    "identity":"LOCAL SERVICE","channel_writes":0,"verified":True}),"utf8")


if __name__=="__main__":
    check(Path(__file__).resolve().parent)
