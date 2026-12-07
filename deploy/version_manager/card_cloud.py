"""Bind the existing editorial-only ECS installer to a reviewed server candidate."""
import base64
import gzip
import hashlib
import json
import uuid
from concurrent.futures import ThreadPoolExecutor
from zipfile import ZipFile

from adapters import file_hash
from card_evidence import FILES, HEAD
from ledger import canonical, digest
from sources import git

DAILY = "class-tools-home-context-daily.service"
WRITES = {"home_context_app.py","home_context_editorial.py","home_context_catalog.jsonl",DAILY}


def files_at(repo, revision):
    rows = {}
    for path, name in FILES.items():
        if git(repo,"ls-tree",revision,"--",path):
            rows[name] = hashlib.sha256(git(repo,"show",revision+":"+path,binary=True)).hexdigest()
    return rows


def record(revision, files):
    return {"schema":1,"scope":"home-context","commit":revision,"files":files}


def inputs(root, snap):
    before = record(snap["bases"]["web"], files_at(root/"web",snap["bases"]["web"]))
    after = record(snap["heads"]["web"], files_at(root/"web",snap["heads"]["web"]))
    if digest(before)!=snap["channel_bases"]["ecs"]:
        raise ValueError("ECS 卡片旧版的实际文件与快照基线不一致")
    if (set(after["files"])!=set(FILES.values()) or
            any(before["files"].get(n)!=v for n,v in after["files"].items() if n not in WRITES)):
        raise ValueError("本次变更超出已接入的卡片部署范围")
    return before,after


# This probe emits digests and HTTP statuses only. It does not read the running application's database.
PROBE = """
import hashlib,http.client,json,os,subprocess
from pathlib import Path
app=Path('/opt/class-tools/home-context')
unit=Path('/etc/systemd/system/class-tools-home-context-daily.service')
service='class-tools-home-context-api.service'
def current_files(names):
    result={}
    for name in names:
        p=unit if name==unit.name else app/name
        if p.exists():
            if p.is_symlink() or not p.is_file():raise ValueError('unexpected component path')
            result[name]=hashlib.sha256(p.read_bytes()).hexdigest()
    return result
def active():
    def mainpid():
        return subprocess.check_output(['systemctl','show','--property=MainPID','--value',service],text=True).strip()
    pid=mainpid()
    if not pid.isdecimal() or int(pid)<2:raise ValueError('no process')
    proc=Path('/proc')/pid
    if os.fsencode(app/'home_context_app.py') not in (proc/'cmdline').read_bytes().split(b'\\0'):raise ValueError('different process')
    ticks=int((proc/'stat').read_text().rsplit(')',1)[1].split()[19])
    boot=int(next(line.split()[1] for line in Path('/proc/stat').read_text().splitlines() if line.startswith('btime ')))
    started=boot+ticks/os.sysconf('SC_CLK_TCK')
    if any((app/n).stat().st_ctime>started+1 for n in ('home_context_app.py','home_context_editorial.py','task_ai_app.py')):raise ValueError('source changed after startup')
    subprocess.run(['systemctl','is-active','--quiet','class-tools-home-context-daily.timer'],check=True)
    for view in ('default','channel','library','period'):
        c=http.client.HTTPConnection('127.0.0.1',8097,timeout=8)
        try:
            c.request('GET','/home-context/content/v1'+('' if view=='default' else '?view='+view))
            r=c.getresponse()
            if r.status!=200 or not json.loads(r.read(1000000)):raise ValueError('unhealthy endpoint')
        finally:c.close()
    if mainpid()!=pid:raise ValueError('process changed')
"""


def remote(root, script, label, timeout=50):
    from web_home_delivery import transports
    with transports(root/"web") as (_,ecs):
        status, rc, output=ecs.run_script(script,timeout=timeout,wait=timeout+65,label=label,compress=True)
    if status!="Success" or str(rc)!="0":
        raise ValueError("ECS 服务回执未通过："+label)
    return output


def python_script(source):
    return "#!/bin/bash\nset -eu\n/usr/bin/python3 -I -B - <<'CT_FIXED_COMPONENT'\n"+source+"\nCT_FIXED_COMPONENT\n"


def verify_channel(root,snap,artifact,channel,previous):
    before,after=inputs(root,snap)
    probe=PROBE+"\nactive()\nprint(json.dumps(current_files("+repr(sorted(FILES.values()))+")))\n"
    measured=json.loads(remote(root,python_script(probe),"card-runtime-readback").strip().splitlines()[-1])
    if measured==after["files"]:
        return {"status":"published","verified":"loaded-process-and-files","marker":digest(after),"sha256":file_hash(artifact)}
    if measured==before["files"]:
        return {"status":"baseline_verified","verified":"loaded-process-and-files","marker":digest(before),"sha256":file_hash(artifact)}
    raise ValueError("线上服务与两个已知版本均不一致")


def current(root):
    probe=PROBE+"\nactive()\nprint(json.dumps(current_files("+repr(sorted(FILES.values()))+")))\n"
    return json.loads(remote(root,python_script(probe),"card-preflight").strip().splitlines()[-1])


def publish(root,snap,artifact,channel):
    before,after=inputs(root,snap)
    with ZipFile(artifact) as archive:
        blobs={name:archive.read("web/"+path) for path,name in FILES.items()}
    if {n:hashlib.sha256(b).hexdigest() for n,b in blobs.items()}!=after["files"]:
        raise ValueError("ECS 组件候选与确认源码不符")
    # A retry after a successful activation but a failed readback must not reinstall
    # and trip the installer's baseline check; verify the already-active candidate.
    live=current(root)
    if live==after["files"]:
        return verify_channel(root,snap,artifact,channel,{})
    if live!=before["files"]:
        raise ValueError("ECS 卡片当前文件与基线或候选均不一致")
    bundle=gzip.compress(canonical({n:base64.b64encode(blobs[n]).decode() for n in sorted(WRITES)}).encode(),mtime=0)
    parts=base64.b64encode(bundle).decode()
    stage="/var/tmp/classtools-editorial-"+uuid.uuid4().hex
    remote(root,"#!/bin/sh\nset -eu\ninstall -d -m 0700 "+stage,"card-stage")
    try:
        from web_home_delivery import transports
        with transports(root/"web") as (_,ecs):
            def send_part(i):
                piece=parts[i:i+10000]
                script="#!/bin/sh\nset -eu\nprintf '%s' '"+piece+"' > "+stage+f"/{i:09d}.part"
                status,rc,_=ecs.run_script(script,timeout=30,wait=70,label="card-part")
                if status!="Success" or str(rc)!="0":
                    raise ValueError("服务候选分段传输未完成")
            with ThreadPoolExecutor(max_workers=3) as pool:
                list(pool.map(send_part,range(0,len(parts),10000)))
        # Run only the pinned, existing installer with its own backup, migration preflight and rollback.
        installer=git(root/"web","show",HEAD+":deploy/home_context/install_on_ecs.py",binary=True).decode()
        body=(PROBE+"\nimport fcntl,base64,gzip\n"+
              "lock=open('/run/lock/class-tools-editorial-release.lock','a');fcntl.flock(lock,fcntl.LOCK_EX)\n"+
              "active()\nif current_files("+repr(sorted(FILES.values()))+")!="+repr(before["files"])+":raise ValueError('baseline changed')\n"+
              "raw=base64.b64decode(''.join(p.read_text() for p in sorted(Path("+repr(stage)+").glob('*.part'))),validate=True)\n"+
              "if hashlib.sha256(raw).hexdigest()!="+repr(hashlib.sha256(bundle).hexdigest())+":raise ValueError('candidate changed')\n"+
              "bundle={k:base64.b64decode(v,validate=True) for k,v in json.loads(gzip.decompress(raw)).items()}\n"+
              "module={'__name__':'reviewed_installer'}\nexec("+repr(installer)+",module)\nmodule['install_editorial'](bundle)\n")
        if "HOME_CONTEXT_EDITORIAL_OK" not in remote(root,python_script(body),"card-activate",260):
            raise ValueError("缺少现有安装程序的切换回执")
    finally:
        remote(root,"#!/bin/sh\nset -eu\nfind "+stage+" -maxdepth 1 -type f -name '*.part' -delete\nrmdir "+stage,"card-release-staging")
    return verify_channel(root,snap,artifact,channel,{})
