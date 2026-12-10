"""Upgrade a commissioned host to manually approved releases."""
from contextlib import closing
import json
import hashlib
import ctypes
import os
import shutil
import sqlite3
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT=Path(r"C:\Program Files\ClassTools Control\Release")
VM=ROOT/"deploy/version_manager"
DB=Path(r"C:\ProgramData\ClassTools Release\versions.sqlite3")
SC=Path(os.environ["SystemRoot"])/"System32/sc.exe"
POWERSHELL = SC.parent/"WindowsPowerShell/v1.0/powershell.exe"

def replace_file(source, target):
    if target.exists():
        # ReplaceFile preserves the target's DACL, including per-file policy permissions.
        if not ctypes.windll.kernel32.ReplaceFileW(str(target),str(source),None,0,None,None):
            raise ctypes.WinError()
    else:
        os.replace(source,target)

def install_native_console(policy, stage):
    # Only change the builder of an already commissioned delivery channel. Keep all authority scopes.
    console = policy.get("adapters", {}).get("console", {})
    if ("console" not in policy.get("windows_admin", {}).get("projects", []) or
            "delivery" not in console.get("channels", {}) or console.get("build")):
        return False
    dotnet = Path(os.environ["ProgramFiles"])/"dotnet/dotnet.exe"
    existing = ROOT/"console-tools/image-context/packages"
    if not dotnet.is_file() or not existing.is_dir():
        return False
    # Use the administrator-owned offline packages already on this machine.
    packs = {p.name.split(".10.")[0] for p in existing.glob("*.nupkg")}
    if not {"microsoft.netcore.app.runtime.win-x64","microsoft.windowsdesktop.app.runtime.win-x64",
            "microsoft.aspnetcore.app.runtime.win-x64"}.issubset(packs):
        return False
    installed = subprocess.run([str(POWERSHELL), "-NoProfile", "-NonInteractive", "-File",
                               str(stage/"native-task.ps1")], check=True, capture_output=True)
    with dotnet.open("rb") as stream:
        checksum = hashlib.file_digest(stream, "sha256").hexdigest()
    console["build"] = {"engine":"native","tool":{"path":str(dotnet),"sha256":checksum},
                        "environment":{"CT_NATIVE_NUGET_SOURCE":str(existing)}}
    return b"created" in installed.stdout
def service(action):
    subprocess.run([str(SC),action,"ClassToolsRelease"],check=True,capture_output=True)
    desired="STOPPED" if action=="stop" else "RUNNING"
    for _ in range(100):
        status=subprocess.check_output([str(SC),"query","ClassToolsRelease"]).decode("ascii","ignore")
        if desired in status: return
        time.sleep(.2)
    raise TimeoutError("SCM "+desired)

def ready():
    client=urllib.request.build_opener(urllib.request.ProxyHandler({}))
    for _ in range(30):
        try:
            with client.open("http://127.0.0.1:18763/v1/public/manifest",timeout=2) as response:
                if json.load(response)["schema_version"]==1: return
        except OSError: pass
        time.sleep(.4)
    raise OSError("正式执行服务启动检查失败")

def install(stage):
    if stage.parent.parent!=ROOT or not DB.is_file(): raise OSError("需要现有受保护的发布服务")
    new=json.loads((stage/"catalog.json").read_text("utf8"))
    old=json.loads((VM/"projects.json").read_text("utf8"))
    policy=json.loads((VM/"policy.json").read_text("utf8"))
    manifest=json.loads((stage/"inputs.json").read_text("utf8"))
    # Keep any previously commissioned project definitions, adding native platform channels.
    for key,previous in old.items():
        current=new.get(key,previous)
        new[key]={**current,**previous,"name":current["name"],"retired":current.get("retired",False),
                  "channels":list(dict.fromkeys(previous["channels"]+current["channels"]))}
    with closing(sqlite3.connect(DB,timeout=30)) as guard:
        if guard.execute("SELECT 1 FROM snapshots WHERE state NOT IN ('published','cancelled','withdrawn') LIMIT 1").fetchone():
            raise ValueError("存在正在交付的快照，请完成后再升级")
    service("stop")
    backup=DB.parent/"backups"/("host-"+stage.name)
    changes=[]
    created_task=False
    try:
        backup.mkdir(parents=True)
        with closing(sqlite3.connect(DB)) as db:
            if db.execute("SELECT 1 FROM snapshots WHERE state NOT IN ('published','cancelled','withdrawn') LIMIT 1").fetchone():
                raise ValueError("存在正在交付的快照，请完成后再升级")
            with closing(sqlite3.connect(backup/"versions.sqlite3")) as dest:
                db.backup(dest)
                if dest.execute("PRAGMA integrity_check").fetchall()!=[("ok",)] or dest.execute("PRAGMA foreign_key_check").fetchone():
                    raise ValueError("受保护账本备份未通过完整性检查")
            if db.execute("SELECT 1 FROM sqlite_master WHERE name='delivery_inbox'").fetchone() and db.execute(
                    "SELECT 1 FROM delivery_inbox WHERE state='waiting'").fetchone():
                raise ValueError("旧节点仍有未接收的开发登记，请先核对并备份")
        old_rule=policy.pop("auto_delivery",{})
        policy.setdefault("release_channels",old_rule.get("projects",{}))
        policy.setdefault("source_remotes",manifest["remotes"])
        policy.setdefault("tracked_projects",[key for key in new if all(s.get("paths") and s["repo"] in manifest["remotes"] for s in new[key]["sources"])])
        def replace(name,content,base=VM):
            target=base/name
            if target.exists(): shutil.copy2(target,backup/name)
            tmp=base/(name+".upgrade-tmp")
            tmp.write_bytes(content)
            replace_file(tmp,target)
            changes.append(target)
        for src in sorted((stage/"modules").glob("*.py")): replace(src.name,src.read_bytes())
        if (manifest.get("refresh_console_sources") and "console" in policy.get("admin_mirrors",[]) and
                "console" in policy.get("windows_admin",{}).get("projects",[])):
            policy["refresh_console_sources"] = True
        created_task=install_native_console(policy,stage)
        if (stage/"channel-plan.json").is_file():
            import runpy
            configure = runpy.run_path(str(stage/"channel_setup.py"))["configure"]
            configure(ROOT,DB.parent,policy,json.loads((stage/"channel-plan.json").read_bytes()))
            replace("record_platform.py",(stage/"record_platform.py").read_bytes())
        replace("ClassTools.Approval.exe",(stage/"ClassTools.Approval.exe").read_bytes(),ROOT)
        replace("policy.json",json.dumps(policy,ensure_ascii=False).encode())
        replace("projects.json",json.dumps(new,ensure_ascii=False).encode())
        for name in ("autodelivery.py","plans.py"):
            target=VM/name
            if target.exists():
                os.replace(target,backup/name)
                changes.append(target)
        subprocess.run([str(ROOT/"runtime/python.exe"),"-I","-B","-c","import executor,manager,manual_release,delivery_inputs"],check=True)
        if policy.get("adapters",{}).get("console",{}).get("build",{}).get("engine")=="native":
            subprocess.run([str(ROOT/"runtime/python.exe"),"-I","-B","-X","utf8",str(stage/"check_native.py")],check=True)
        service("start")
        ready()
        (VM/"auto-enabled.json").unlink(missing_ok=True)
    except Exception:
        status=subprocess.check_output([str(SC),"query","ClassToolsRelease"])
        if b"STOPPED" not in status: service("stop")
        for target in reversed(changes):
            previous=backup/target.name
            if previous.exists(): replace_file(previous,target)
            else: target.unlink(missing_ok=True)
        if created_task:
            subprocess.run([str(POWERSHELL), "-NoProfile", "-NonInteractive", "-File", str(stage/"native-task.ps1"), "-Undo"],check=True)
        service("start")
        raise
    if (stage/"native-check.json").exists() and (stage/"retire_sdk.py").is_file():
        subprocess.run([str(ROOT/"runtime/python.exe"),"-I","-B","-X","utf8",str(stage/"retire_sdk.py")],
                       check=False)

if __name__=="__main__":
    install(Path(__file__).resolve().parent)
