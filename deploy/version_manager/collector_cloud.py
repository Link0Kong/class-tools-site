"""Release the notification scheduler and its existing board API, without accessing message data."""
import ast
import base64
import hashlib
import json
import os
import subprocess
import tempfile
import time
from pathlib import Path
import re
from zipfile import ZipFile

from adapters import file_hash
from ledger import digest
from ledger import CREDENTIAL
from sources import git
from web_home_delivery import transports

LOCAL = ("scripts/push_tick_all.py","scripts/notice_push_routes.py")
CLOUD = ("cloud/server.py",)
FILES = (*LOCAL,*CLOUD)

def distributable(data):
    if len(data)>2*1024*1024:
        return False
    for node in ast.walk(ast.parse(data.decode("utf-8-sig"))):
        if isinstance(node,ast.Constant) and isinstance(node.value,str) and CREDENTIAL.search(node.value):
            return False
        if isinstance(node,ast.Assign) and any(re.search(r"(token|password|secret|api_key)$",getattr(t,"id",""),re.I) for t in node.targets):
            value=node.value
            if isinstance(value,ast.Call) and len(value.args)>1:
                value=value.args[1]
            if isinstance(value,ast.Constant) and value.value:
                return False
    return True


def capture(root):
    """Keep the three distributable notification sources separate from all operational data."""
    source=root/"briefdesk"
    repo=source/"release-source"
    repo.mkdir(exist_ok=True)
    if not (repo/".git").is_dir():
        git(repo,"init","--initial-branch=main","--template=")
    for name in FILES:
        original=source/name
        if original.is_symlink() or original.resolve()!=original:
            raise ValueError("通知发布源码不能指向其他目录")
        data=original.read_bytes()
        if not distributable(data):
            raise ValueError("通知源码中有不可分发的内容")
        target=repo/name
        target.parent.mkdir(exist_ok=True)
        if not target.exists() or target.read_bytes()!=data:
            write_local(target,data)
    if set(git(repo,"ls-files").splitlines())-set(FILES):
        raise ValueError("通知发布仓库含有未登记的文件")
    git(repo,"-c","core.autocrlf=false","add","--",*FILES)
    if git(repo,"diff","--cached","--name-only"):
        git(repo,"-c","user.name=ClassTools Release","-c","user.email=delivery@localhost",
            "commit","--quiet","-m","记录已核验的通知调度与云服务源码","--",*FILES)
    return git(repo,"rev-parse","HEAD")


def revision(root, sha, channel):
    repo=root/"briefdesk/release-source" if (root/"briefdesk/release-source/.git").is_dir() else root/"briefdesk"
    paths = LOCAL if channel=="local" else CLOUD
    return {n:hashlib.sha256(git(repo,"show",sha+":"+n,binary=True)).hexdigest() for n in paths}


def scheduled(root):
    powershell=Path(os.environ["SystemRoot"])/"System32/WindowsPowerShell/v1.0/powershell.exe"
    script="""$ErrorActionPreference='Stop'
$task=Get-ScheduledTask -TaskName ClasstoolsPushWatch
$info=Get-ScheduledTaskInfo -TaskName ClasstoolsPushWatch
if ($task.Actions.Count -ne 1 -or $task.State -eq 'Disabled') { throw 'scheduler disabled' }
[pscustomobject]@{arguments=$task.Actions[0].Arguments; executable=$task.Actions[0].Execute; result=$info.LastTaskResult; last=([DateTimeOffset]$info.LastRunTime).ToUnixTimeSeconds()} | ConvertTo-Json -Compress"""
    cp=subprocess.run([str(powershell),"-NoProfile","-NonInteractive","-Command",script],
                      capture_output=True,check=True,timeout=20)
    data=json.loads(cp.stdout)
    if (Path(data["arguments"].strip('"')).resolve()!=(root/"briefdesk"/LOCAL[0]).resolve() or
            Path(data["executable"]).name.lower() not in ("python.exe","pythonw.exe")):
        raise ValueError("通知定时任务的程序入口已改变")
    return data["last"],data["result"]


def write_local(path,blob):
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as stream:
        temp=Path(stream.name)
        stream.write(blob)
    try:
        os.replace(temp,path)
    finally:
        temp.unlink(missing_ok=True)


def local(root,snap,artifact,write):
    old=revision(root,snap["bases"]["briefdesk"],"local")
    new=revision(root,snap["heads"]["briefdesk"],"local")
    if digest(old)!=snap["channel_bases"]["local"]:
        raise ValueError("通知调度的旧源码与渠道基线不符")
    last, result=scheduled(root)
    folder=root/"briefdesk"
    live={n:file_hash(folder/n) for n in LOCAL}
    if write and live!=new:
        if live!=old:
            raise ValueError("通知脚本出现并行修改，保留当前文件")
        backup=artifact.parent/(digest(snap)+".local.previous")
        backup.mkdir(exist_ok=True)
        with ZipFile(artifact) as package:
            files={n:package.read("briefdesk/"+n) for n in LOCAL}
        if {n:hashlib.sha256(b).hexdigest() for n,b in files.items()}!=new:
            raise ValueError("通知候选文件与已确认源码不符")
        for n in LOCAL:
            previous=backup/Path(n).name
            if not previous.exists():
                write_local(previous,(folder/n).read_bytes())
            if file_hash(previous)!=old[n]:
                raise ValueError("原通知脚本备份核验失败")
        changed=[]
        try:
            for n,blob in files.items():
                if file_hash(folder/n)!=old[n]:
                    raise ValueError("通知脚本在切换期间发生变化")
                if new[n]!=old[n]:
                    write_local(folder/n,blob)
                    changed.append(n)
        except Exception:
            for n in reversed(changed):
                if file_hash(folder/n)==new[n]:
                    write_local(folder/n,(backup/Path(n).name).read_bytes())
            raise
        live={n:file_hash(folder/n) for n in LOCAL}
    if live==new:
        end=time.monotonic()+135
        while last<max((folder/n).stat().st_mtime for n in LOCAL) or result==267009:
            if time.monotonic()>end:
                raise ValueError("正在等待原有通知定时任务的下一次运行")
            time.sleep(5)
            last,result=scheduled(root)
        if result:
            raise ValueError("本机通知定时任务尚未恢复正常，未核销本次发布")
        return {"status":"published","verified":"scheduled-task-and-files","marker":digest(new),"sha256":file_hash(artifact)}
    if not write and live==old:
        return {"status":"baseline_verified","verified":"scheduled-task-and-files","marker":digest(old),"sha256":file_hash(artifact)}
    raise ValueError("本机通知运行文件与确认范围不符")


PROBE="""from pathlib import Path
import hashlib,http.client,json,os,subprocess
def health():
    unit='briefdesk-board.service'
    pid=int(subprocess.check_output(['systemctl','show',unit,'--property=MainPID','--value']))
    cloud=Path('/opt/briefdesk/cloud')
    if pid<2 or (Path('/proc')/str(pid)/'cwd').resolve()!=cloud: raise ValueError('different service process')
    ticks=int((Path('/proc')/str(pid)/'stat').read_text().rsplit(')',1)[1].split()[19])
    boot=int(next(l.split()[1] for l in Path('/proc/stat').read_text().splitlines() if l.startswith('btime ')))
    if (cloud/'server.py').stat().st_ctime>boot+ticks/os.sysconf('SC_CLK_TCK')+1: raise ValueError('source changed after start')
    c=http.client.HTTPConnection('127.0.0.1',8090,timeout=8)
    c.request('GET','/healthz');r=c.getresponse()
    if r.status!=200 or json.loads(r.read(65536)).get('ok') is not True: raise ValueError('unhealthy')
    c.close()
    return hashlib.sha256((cloud/'server.py').read_bytes()).hexdigest()
"""


def cloud(root,snap,artifact,write):
    old=revision(root,snap["bases"]["briefdesk"],"ecs")
    new=revision(root,snap["heads"]["briefdesk"],"ecs")
    if digest(old)!=snap["channel_bases"]["ecs"]:
        raise ValueError("通知云服务的旧源码与基线不符")
    body=PROBE
    if write:
        with ZipFile(artifact) as archive:
            raw=archive.read("briefdesk/cloud/server.py")
        if hashlib.sha256(raw).hexdigest()!=new["cloud/server.py"]:
            raise ValueError("通知云服务的候选摘要不符")
        body+="""
import fcntl,shutil,tempfile,time
lock=open('/run/lock/classtools-board-release.lock','a');fcntl.flock(lock,fcntl.LOCK_EX)
p=Path('/opt/briefdesk/cloud/server.py')
previous=health()
def put(data):
    with tempfile.NamedTemporaryFile(dir=p.parent,delete=False) as f:
        f.write(data);t=Path(f.name)
    try:t.chmod(0o644);t.replace(p)
    finally:t.unlink(missing_ok=True)
def restart(expected):
    subprocess.run(['systemctl','restart','briefdesk-board.service'],check=True)
    for i in range(20):
        try:
            if health()==expected:return
        except Exception:pass
        time.sleep(1)
    raise ValueError('health did not recover')
"""
        body+="\nold="+repr(old["cloud/server.py"])+"\nnew="+repr(new["cloud/server.py"])+"\n"
        body+="""if previous!=new:
    if previous!=old:raise ValueError('baseline changed')
    backup=Path(tempfile.mkdtemp(prefix='briefdesk-board.',dir='/var/www/tool_backup'))/'server.py'
    shutil.copy2(p,backup)
    if hashlib.sha256(backup.read_bytes()).hexdigest()!=old: raise ValueError('backup mismatch')
    import base64
    candidate=base64.b64decode('"""+base64.b64encode(raw).decode()+"""',validate=True)
    if hashlib.sha256(candidate).hexdigest()!=new:raise ValueError('candidate mismatch')
    compile(candidate,'server.py','exec')
    put(candidate)
    try:restart(new)
    except Exception:
        put(backup.read_bytes());restart(old);raise
"""
    with transports(root/"web") as (_,ecs):
        script="#!/bin/sh\nset -eu\n/usr/bin/python3 -I -B - <<'CT_BOARD'\n"+body+"\nprint(health())\nCT_BOARD\n"
        status,code,output=ecs.run_script(script,timeout=90,wait=130,label="board-verified-channel",compress=True)
    if status!="Success" or str(code)!="0":
        raise ValueError("通知云服务没有返回已加载程序和健康检查的回执")
    actual=output.strip().splitlines()[-1]
    if actual==new["cloud/server.py"]:
        return {"status":"published","verified":"loaded-process-and-files","sha256":file_hash(artifact),"marker":digest(new)}
    if not write and actual==old["cloud/server.py"]:
        return {"status":"baseline_verified","verified":"loaded-process-and-files","sha256":file_hash(artifact),"marker":digest(old)}
    raise ValueError("通知云服务当前运行内容与候选及基线不符")


def publish(root,snap,artifact,channel):
    return (local if channel=="local" else cloud)(root,snap,artifact,True)


def verify_channel(root,snap,artifact,channel,previous):
    return (local if channel=="local" else cloud)(root,snap,artifact,False)
