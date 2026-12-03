"""Install a future-only automatic policy alongside the existing protected Windows executor."""
import json
import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.request
import uuid
from pathlib import Path

ROOT=Path(r"C:\Program Files\ClassTools Release")
VM=ROOT/"deploy/version_manager"
DB=Path(r"C:\ProgramData\ClassTools Release\versions.sqlite3")
SC=Path(os.environ["SystemRoot"])/"System32/sc.exe"
CATALOG={"web":["oss","ecs"],"server":["ecs"],"mp":["wechat"],"harmony":["appgallery"],
         "windows":["platform"],"console":["delivery"],"showcase":["ecs"],"collector":["local","ecs"]}
HELD_CARD="home-context-editorial-v3-20261202"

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
        new[key]={**current,**previous,"channels":list(dict.fromkeys(previous["channels"]+current["channels"]))}
    with sqlite3.connect(DB,timeout=30) as guard:
        guard.execute("BEGIN IMMEDIATE")
        if guard.execute("SELECT 1 FROM snapshots WHERE state NOT IN ('published','cancelled','withdrawn') LIMIT 1").fetchone():
            raise ValueError("存在正在交付的快照，请完成后再升级")
        service("stop")
    backup=stage/"previous"
    changes=[]
    try:
        backup.mkdir()
        with sqlite3.connect(DB) as db:
            if db.execute("SELECT 1 FROM snapshots WHERE state NOT IN ('published','cancelled','withdrawn') LIMIT 1").fetchone():
                raise ValueError("存在正在交付的快照，请完成后再升级")
            with sqlite3.connect(DB.parent/("pre-upgrade-"+stage.name+".sqlite3")) as dest: db.backup(dest)
            held={key:[r[0] for r in db.execute("SELECT id FROM entries WHERE project=? AND archived IS NULL",(key,))] for key in CATALOG}
        held["server"]=sorted(set(held["server"]+[HELD_CARD]))
        policy.setdefault("auto_delivery",{"id":str(uuid.uuid4()),"since":int(time.time()),"projects":CATALOG,
                                           "held_entries":held,"start_heads":manifest["starts"]})
        policy["source_remotes"]=manifest["remotes"]
        policy["tracked_projects"]=[key for key in CATALOG if all(s.get("paths") and s["repo"] in manifest["remotes"] for s in new[key]["sources"])]
        def replace(name,content):
            target=VM/name
            if target.exists(): shutil.copy2(target,backup/name)
            tmp=VM/(name+".upgrade-tmp")
            tmp.write_bytes(content)
            os.replace(tmp,target)
            changes.append(target)
        for src in sorted((stage/"modules").glob("*.py")): replace(src.name,src.read_bytes())
        replace("policy.json",json.dumps(policy,ensure_ascii=False).encode())
        replace("projects.json",json.dumps(new,ensure_ascii=False).encode())
        subprocess.run([str(ROOT/"runtime/python.exe"),"-I","-B","-c","import executor,manager,autodelivery,delivery_inputs"],check=True)
        service("start")
        ready()
        replace("auto-enabled.json",json.dumps({"projects":CATALOG,"since":policy["auto_delivery"]["since"]}).encode())
    except Exception:
        status=subprocess.check_output([str(SC),"query","ClassToolsRelease"])
        if b"STOPPED" not in status: service("stop")
        for target in reversed(changes):
            previous=backup/target.name
            if previous.exists(): os.replace(previous,target)
            else: target.unlink(missing_ok=True)
        service("start")
        raise

if __name__=="__main__":
    install(Path(__file__).resolve().parent)
