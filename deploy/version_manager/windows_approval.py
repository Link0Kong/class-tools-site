"""A local elevated administrator confirms one immutable request in a protected dialog."""
import json
import re
from pathlib import Path
from ledger import canonical, digest, now

INSTALL = Path(r"C:\Program Files\ClassTools Release")
STATE = Path(r"C:\ProgramData\ClassTools Release")
REQUESTS = STATE / "approval-requests"
GRANTS = INSTALL / "approvals"
HELPER = INSTALL / "ClassTools.Approval.exe"

def enabled(life, project):
    return (life.state == STATE and Path(__file__).resolve().parent == INSTALL/"deploy"/"version_manager"
            and project in life.policy.get("windows_admin", {}).get("projects", []))

def scope(life, msg):
    policy = life.policy.get("windows_admin", {})
    if (not enabled(life, msg["project"]) or msg["action"] not in policy.get("actions", [])
            or (msg["channel"] and msg["channel"] not in policy.get("channels", []))):
        raise PermissionError("此实例未开通该项目、操作或渠道的 Windows 确认")
    if not re.fullmatch(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", msg["nonce"]):
        raise PermissionError("无效的 Windows 确认请求")

def prepare(life, project, operation, channel):
    if not enabled(life, project):
        raise PermissionError("请先连接已安装的正式执行服务")
    msg = life.challenge(project, operation, channel)
    scope(life, msg)
    ident, snap, _ = life.target(project, operation, channel)
    if ident != msg["snapshot"]:
        raise ValueError("准备确认时快照已变化，请重试")
    with (REQUESTS/(msg["nonce"]+".json")).open("x", encoding="utf8", newline="") as f:
        f.write(canonical({"message":msg,"snapshot":snap}))
    return msg

def envelope(life, msg):
    scope(life, msg)
    if type(msg.get("expires")) is not int or not now() < msg["expires"] <= now()+600:
        raise PermissionError("本次 Windows 确认已过期，请重新点击")
    path = GRANTS/(msg["nonce"]+".json")
    if not path.is_file():
        raise PermissionError("还没有收到这次操作的 Windows 管理员确认")
    grant = json.loads(path.read_text("utf-8-sig"))
    package = json.loads((REQUESTS/(msg["nonce"]+".json")).read_text("utf8"))
    if (package["message"] != msg or digest(package["snapshot"]) != msg["snapshot"]
            or grant["digest"] != digest(package) or not re.fullmatch(r"S-1-(?:\d+-)+\d+",grant["sid"])):
        raise PermissionError("Windows 管理员确认与当前请求不符")
    return {"message":msg,"signer":"windows:"+grant["sid"],"signature":grant["digest"]}
