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
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT=Path(r"C:\Program Files\ClassTools Control\Release")
VM=ROOT/"deploy/version_manager"
DB=Path(r"C:\ProgramData\ClassTools Release\versions.sqlite3")
SC=Path(os.environ["SystemRoot"])/"System32/sc.exe"
POWERSHELL = SC.parent/"WindowsPowerShell/v1.0/powershell.exe"
NUGET_PACKAGES = {
    ("jint", "4.17.0"): "3330d3a7c7f9640601e0db89f7e09e6f35d837b1c89c06c4cf6fd1dc562cbe59",
    ("acornima", "1.7.0"): "44c74d86bf468a71986380b787bf32fc6a38ecdc293396fd1056b0bb94dbf404",
}

def replace_file(source, target):
    if target.exists():
        # ReplaceFile preserves the target's DACL, including per-file policy permissions.
        if not ctypes.windll.kernel32.ReplaceFileW(str(target),str(source),None,0,None,None):
            raise ctypes.WinError()
    else:
        os.replace(source,target)


def file_dacl(path):
    if os.name != "nt":
        return None
    api = ctypes.windll.advapi32
    size = ctypes.c_ulong()
    api.GetFileSecurityW(str(path),4,None,0,ctypes.byref(size))
    descriptor = ctypes.create_string_buffer(size.value)
    if not api.GetFileSecurityW(str(path),4,descriptor,size.value,ctypes.byref(size)):
        raise ctypes.WinError()
    control, revision = ctypes.c_ushort(), ctypes.c_ulong()
    if not api.GetSecurityDescriptorControl(descriptor,ctypes.byref(control),ctypes.byref(revision)):
        raise ctypes.WinError()
    return descriptor, (0x80000004 if control.value & 0x1000 else 4)


def put_file(target, data, security):
    # Stage in the target's directory. A file moved from the private ledger backup can retain
    # inherited ledger permissions, including write access for the release service.
    def protect(path):
        if security and not ctypes.windll.advapi32.SetFileSecurityW(str(path),security[1],security[0]):
            raise ctypes.WinError()
    with tempfile.NamedTemporaryFile(dir=target.parent,delete=False) as output:
        tmp=Path(output.name)
    try:
        protect(tmp)
        tmp.write_bytes(data)
        replace_file(tmp,target)
        protect(target)
    finally:
        tmp.unlink(missing_ok=True)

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

def pending_handoffs(db, stage, preserve):
    if not db.execute("SELECT 1 FROM snapshots WHERE state NOT IN ('published','cancelled','withdrawn') LIMIT 1").fetchone():
        return {}
    if not preserve:
        raise ValueError("存在正在交付的快照，请完成后再升级")
    process = subprocess.run([str(ROOT/"runtime/python.exe"),"-I","-B","-X","utf8",str(stage/"check_handoffs.py")],
                             stdout=subprocess.PIPE, check=True)
    return json.loads(process.stdout)


def install(stage):
    if stage.parent.parent!=ROOT or not DB.is_file(): raise OSError("需要现有受保护的发布服务")
    new=json.loads((stage/"catalog.json").read_text("utf8"))
    old=json.loads((VM/"projects.json").read_text("utf8"))
    policy=json.loads((VM/"policy.json").read_text("utf8"))
    manifest=json.loads((stage/"inputs.json").read_text("utf8"))
    console_sources = new["console"]["sources"]
    # Keep any previously commissioned project definitions, adding native platform channels.
    for key,previous in old.items():
        current=new.get(key,previous)
        new[key]={**current,**previous,"name":current["name"],"retired":current.get("retired",False),
                  "channels":list(dict.fromkeys(previous["channels"]+current["channels"]))}
    preserve = manifest.get("preserve_platform_handoffs") is True
    with closing(sqlite3.connect(DB,timeout=30)) as guard:
        pending_before = pending_handoffs(guard, stage, preserve)
    service("stop")
    backup=DB.parent/"backups"/("host-"+stage.name)
    changes=[]
    originals={}
    created_cache=None
    created_task=False
    try:
        backup.mkdir(parents=True)
        with closing(sqlite3.connect(DB)) as db:
            if pending_handoffs(db, stage, preserve) != pending_before:
                raise ValueError("停服期间候选状态已变化，请重新核对")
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
            previous=backup/target.relative_to(ROOT.parent)
            first = (target,previous) not in changes
            if target.exists():
                old_content=target.read_bytes()
                if old_content==content: return
                if first:
                    previous.parent.mkdir(parents=True,exist_ok=True)
                    previous.write_bytes(old_content)
                    originals[target]=(hashlib.sha256(old_content).digest(),file_dacl(target))
            if first:
                changes.append((target,previous))
            put_file(target,content,originals.get(target,(None,None))[1])
        for src in sorted((stage/"modules").glob("*.py")): replace(src.name,src.read_bytes())
        if (manifest.get("refresh_console_sources") and "console" in policy.get("admin_mirrors",[]) and
                "console" in policy.get("windows_admin",{}).get("projects",[])):
            if "service-console" not in manifest["remotes"]:
                raise ValueError("缺少独立控制台源码的双远端配置")
            policy["refresh_console_sources"] = True
            policy["refresh_standalone_console"] = True
            new["console"]["sources"] = console_sources
            desktop = ROOT.parent/"tools/web/deploy/version_manager"
            for src in sorted((stage/"modules").glob("*.py")):
                replace(src.name, src.read_bytes(), desktop)
            replace("projects.json", (stage/"catalog.json").read_bytes(), desktop)
            replace("client.py", (stage/"desktop/client.py").read_bytes(), desktop)
            feed = ROOT/"console-tools/image-context/packages"
            if feed.is_dir():
                for (package, version), expected in NUGET_PACKAGES.items():
                    name = f"{package}.{version}.nupkg"
                    installed = feed/name
                    if installed.exists():
                        if hashlib.sha256(installed.read_bytes()).hexdigest() != expected:
                            raise ValueError("节点离线包与核验摘要不符：" + name)
                        continue
                    data = (stage/"nuget"/name).read_bytes()
                    if hashlib.sha256(data).hexdigest() != expected:
                        raise ValueError("升级包中的离线依赖摘要不符：" + name)
                    replace(name, data, feed)
        created_task=install_native_console(policy,stage)
        cache=None
        if (stage/"gradle.sha256").is_file():
            import runpy
            checksum = (stage/"gradle.sha256").read_text("ascii")
            tools = ROOT/"console-tools"
            existing = (tools/("gradle-"+checksum)).exists()
            cache = runpy.run_path(str(stage/"gradle_cache.py"))["install_cache"](tools,stage/"gradle-dependencies.zip",checksum)
            if not existing:
                created_cache = cache
        if (stage/"channel-plan.json").is_file():
            import runpy
            configure = runpy.run_path(str(stage/"channel_setup.py"))["configure"]
            configure(ROOT,DB.parent,policy,json.loads((stage/"channel-plan.json").read_bytes()),gradle_cache=cache)
            replace("record_platform.py",(stage/"record_platform.py").read_bytes())
        if cache:
            android = policy.get("adapters",{}).get("android",{}).get("build",{})
            if android.get("engine")!="native" or not android.get("environment",{}).get("GRADLE_RO_DEP_CACHE"):
                raise ValueError("原节点未配置 Android 离线构建源")
            android["environment"]["GRADLE_RO_DEP_CACHE"]=str(cache)
        replace("ClassTools.Approval.exe",(stage/"ClassTools.Approval.exe").read_bytes(),ROOT)
        replace("policy.json",json.dumps(policy,ensure_ascii=False).encode())
        replace("projects.json",json.dumps(new,ensure_ascii=False).encode())
        if pending_before:
            with closing(sqlite3.connect(DB)) as db:
                retained = pending_handoffs(db, stage, preserve)
            if (retained.keys() != pending_before.keys() or
                    any(item["binding"] != pending_before[ident]["binding"] for ident,item in retained.items())):
                raise ValueError("升级前后的候选授权、交付文件或回执位置不一致")
            policy["retained_platform_handoffs"] = {ident:item for ident,item in retained.items() if "channel" in item}
            replace("policy.json",json.dumps(policy,ensure_ascii=False).encode())
        for name in ("autodelivery.py","plans.py"):
            target=VM/name
            if target.exists():
                data=target.read_bytes()
                originals[target]=(hashlib.sha256(data).digest(),file_dacl(target))
                (backup/name).write_bytes(data)
                changes.append((target,backup/name))
                target.unlink()
        subprocess.run([str(ROOT/"runtime/python.exe"),"-I","-B","-c","import executor,manager,manual_release,delivery_inputs"],check=True)
        if policy.get("adapters",{}).get("console",{}).get("build",{}).get("engine")=="native":
            (stage/"previous-projects.json").write_text(json.dumps(old,ensure_ascii=False),"utf8")
            subprocess.run([str(ROOT/"runtime/python.exe"),"-I","-B","-X","utf8",str(stage/"check_native.py")],check=True)
        service("start")
        ready()
        (VM/"auto-enabled.json").unlink(missing_ok=True)
    except Exception:
        status=subprocess.check_output([str(SC),"query","ClassToolsRelease"])
        if b"STOPPED" not in status: service("stop")
        for target,previous in reversed(changes):
            if target in originals:
                checksum,security=originals[target]
                data=previous.read_bytes()
                if hashlib.sha256(data).digest()!=checksum:
                    raise ValueError("节点程序回滚文件的摘要不符")
                put_file(target,data,security)
            else:
                target.unlink(missing_ok=True)
        if created_cache and created_cache.resolve().parent == (ROOT/"console-tools").resolve():
            shutil.rmtree(created_cache)
        if created_task:
            subprocess.run([str(POWERSHELL), "-NoProfile", "-NonInteractive", "-File", str(stage/"native-task.ps1"), "-Undo"],check=True)
        service("start")
        raise
    if (stage/"native-check.json").exists() and (stage/"retire_sdk.py").is_file():
        subprocess.run([str(ROOT/"runtime/python.exe"),"-I","-B","-X","utf8",str(stage/"retire_sdk.py")],
                       check=False)

if __name__=="__main__":
    install(Path(__file__).resolve().parent)
