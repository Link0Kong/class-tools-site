"""Executed once by a trusted operator on the ECS host; touches only the preparation area."""
import base64
import hashlib
import json
import os
import pwd
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT=Path("/srv/classtools-card-release")
APP=Path("/opt/class-tools/home-context")
UNIT=Path("/etc/systemd/system/class-tools-home-context-daily.service")
BASE="9533c8989970d4d68af44d97824f43453f09e5cf"
HASHES={"home_context_app.py":"34e2ceb3fcd66cf113d425aee6586958586a2fd06a5dedcceef76abd822184f5",
        "home_context_editorial.py":"d0328d41a90819bd275c4f85e1da099c35a325909c4d41e430ca8b6d6b03b4b8",
        "task_ai_app.py":"803a127abb8a58e5dbc5bcc9368d88e0c9aa17bf456ec3df038f89042af95845",
        "card_channel.json":"0cce79f8fb7477ded33f1739590197f7cd82eb3e8ff1c70ff91bdb3e5d0c2dad",
        UNIT.name:"5a6ac3c54eada67cc17dd8b6a3b73cadfc0d9ba3384964c0532b1efbb15eb097"}

def checked_dir(path, owner, mode):
    if not path.exists():
        path.mkdir(mode=mode)
        os.chown(path,owner,-1)
        path.chmod(mode)
    if path.is_symlink() or not path.is_dir() or path.stat().st_uid!=owner or path.stat().st_mode&0o777!=mode:
        raise ValueError("目录所有者或权限与配置不符")

def account(name):
    try: user=pwd.getpwnam(name)
    except KeyError:
        subprocess.run(["/usr/sbin/useradd","--system","--user-group","--no-create-home",
                        "--home-dir","/nonexistent","--shell","/usr/sbin/nologin","--comment","ClassTools card staging",name],check=True)
        user=pwd.getpwnam(name)
    if (not 0<user.pw_uid<1000 or user.pw_shell!="/usr/sbin/nologin" or user.pw_dir!="/nonexistent"
            or user.pw_gecos!="ClassTools card staging" or set(os.getgrouplist(name,user.pw_gid))!={user.pw_gid}):
        raise ValueError("已有同名账户与发布准备身份不符")
    return user

def protected_file(path, content, predecessor=None):
    if path.is_symlink(): raise ValueError("准备目录包含符号链接")
    if path.exists():
        if not path.is_file() or path.stat().st_uid!=0 or path.stat().st_mode&0o022:
            raise ValueError("已有文件与本次准备不一致")
        previous=path.read_bytes()
        if previous==content: return
        if hashlib.sha256(previous).hexdigest()!=predecessor:
            raise ValueError("已安装文件有未登记的改动")
    fd,name=tempfile.mkstemp(dir=path.parent)
    try:
        with os.fdopen(fd,"wb") as f: f.write(content)
        os.chmod(name,0o644)
        if path.exists(): os.replace(name,path)
        else: os.link(name,path)
    finally: Path(name).unlink(missing_ok=True)

def prepare(probe):
    if os.geteuid()!=0: raise PermissionError("需要主机配置权限")
    files={n:(UNIT if n==UNIT.name else APP/n).read_bytes() for n in HASHES}
    if (any(hashlib.sha256(data).hexdigest()!=HASHES[n] for n,data in files.items())
            or (APP/"home_context_catalog.jsonl").exists()): raise ValueError("现网基线与待准备版本不符")
    checked_dir(ROOT,0,0o755)
    stage=account("ctcardstage")
    account("ctcardobserve")
    checked_dir(ROOT/"incoming",stage.pw_uid,0o700)
    checked_dir(ROOT/"bin",0,0o755)
    checked_dir(ROOT/"baseline",0,0o755)
    for n,data in files.items(): protected_file(ROOT/"baseline"/n,data)
    record={"schema":1,"scope":"home-context","commit":BASE,"files":HASHES}
    protected_file(ROOT/"baseline/release.json",json.dumps(record,sort_keys=True,separators=(",",":")).encode())
    protected_file(ROOT/"bin/probe.py",probe,"f290c0e4ea1f179bd334c580b705af60b46c05dc4bbabd9b3d6b8c913f7f09c1")
    print("ECS_CARD_PREPARED")

if __name__=="__main__": prepare(base64.b64decode(sys.argv[1],validate=True))
