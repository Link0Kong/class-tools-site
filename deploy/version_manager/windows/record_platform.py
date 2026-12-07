"""Record the official version a Windows administrator has actually observed in the store."""
import argparse
import ctypes
import json
import os
import re
import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path


def record(project, snapshot, version, ticket):
    if not ctypes.windll.shell32.IsUserAnAdmin():
        raise PermissionError("请用管理员身份核对平台正式版本记录。")
    if project not in ("mp","harmony") or not re.fullmatch("[a-f0-9]{64}", snapshot) or not re.fullmatch(r"[A-Za-z0-9_.-]{1,120}",ticket):
        raise ValueError("项目、快照编号或平台记录编号无效")
    state = Path(os.environ["ProgramData"])/"ClassTools Release"
    root = Path(os.environ["ProgramFiles"])/"ClassTools Control"/"Release"
    inbox = root/"platform-confirmations"
    channel = {"mp":"wechat","harmony":"appgallery"}[project]
    with closing(sqlite3.connect((state/"versions.sqlite3").as_uri()+"?mode=ro",uri=True)) as db:
        row = db.execute("""SELECT j.details,s.body FROM snapshots s JOIN jobs j ON j.snapshot=s.id
            WHERE s.project=? AND s.id=? AND s.version=? AND s.state='awaiting_operator'
            AND j.channel=? AND j.action='publish' AND j.state='awaiting_operator'""",
            (project,snapshot,version,channel)).fetchone()
    if not row:
        raise ValueError("没有对应版本的待平台确认候选")
    result = json.loads(row[0])["result"]
    if result["snapshot"]!=snapshot:
        raise ValueError("交付回执与快照不符")
    body = {"project":project,"channel":channel,"version":version,"number":json.loads(row[1])["draft"]["number"],
            "sha256":result["sha256"],"snapshot":snapshot,"status":"published","platform_record":ticket}
    prompt = f"请在平台后台核对正式版本 {version} 和记录号 {ticket}。\n\n交付文件 {result['file']}\nSHA-256 {result['sha256']}\n\n确认此候选已对正式用户开放？"
    if ctypes.windll.user32.MessageBoxW(None,prompt,"核对平台正式发布回执",0x124)!=6:
        return False
    target = inbox/(snapshot+".json")
    raw = json.dumps(body, sort_keys=True).encode()
    if target.exists():
        if target.read_bytes()!=raw:
            raise ValueError("同一快照已有其他平台回执")
        return True
    with tempfile.NamedTemporaryFile(dir=inbox,delete=False) as stream:
        temporary=Path(stream.name)
        stream.write(raw)
    try:
        temporary.rename(target)
    finally:
        temporary.unlink(missing_ok=True)
    return True


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    for arg in ("project","snapshot","version","platform_record"):
        parser.add_argument(arg)
    args=parser.parse_args()
    raise SystemExit(0 if record(args.project,args.snapshot,args.version,args.platform_record) else 1)
