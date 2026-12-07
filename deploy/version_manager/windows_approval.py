"""A local elevated administrator confirms one immutable request in a protected dialog."""
import json
import re
from pathlib import Path
from ledger import canonical, digest, now

INSTALL = Path(r"C:\Program Files\ClassTools Control\Release")
STATE = Path(r"C:\ProgramData\ClassTools Release")
REQUESTS = STATE / "approval-requests"
GRANTS = INSTALL / "approvals"
HELPER = INSTALL / "ClassTools.Approval.exe"

def enabled(life, project):
    return (life.state == STATE and Path(__file__).resolve().parent == INSTALL/"deploy"/"version_manager"
            and project in life.policy.get("windows_admin", {}).get("projects", []))

def scope(life, msg):
    policy = life.policy.get("windows_admin", {})
    whole=msg["action"] in ("release","resume_release")
    allowed=policy.get("actions",[])
    if (not enabled(life, msg["project"]) or (not whole and msg["action"] not in allowed)
            or (whole and (not {"review","build","publish","verify_channel"}.issubset(allowed) or set(msg["channels"])-set(policy.get("channels",[]))))
            or (msg["channel"] and msg["channel"] not in policy.get("channels", []))):
        raise PermissionError("此实例未开通该项目、操作或渠道的 Windows 确认")
    if not re.fullmatch(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", msg["nonce"]):
        raise PermissionError("无效的 Windows 确认请求")

def prepare(life, project, operation, channel):
    if not enabled(life, project):
        raise PermissionError("请先连接已安装的正式执行服务")
    target = life.target(project, operation, channel)
    msg = life.message(project, operation, channel, target)
    scope(life, msg)
    _, snap, _ = target
    operations={
        "android":"构建签名 APK、上传文件并回读更新清单",
        "harmony":"构建签名应用、交付并核验渠道回执",
        "mp":"构建小程序、上传微信平台并等待正式发布回执",
        "web":"构建静态资源、部署并回读线上文件",
        "showcase":"打包展示官网、备份部署并回读首页",
        "server":"构建服务组件、部署并核对运行回执",
        "collector":"部署采集组件并核验运行状态",
        "console":"构建控制端并核验交付文件",
        "windows":"构建 Windows 客户端并核验交付渠道",
    }
    if project in ("mp","harmony") and any(c.get("mode")=="manual" for c in
            life.policy.get("adapters",{}).get(project,{}).get("channels",{}).values()):
        operations[project]=("生成小程序候选并上传微信开发版，等待人工审核、发布和正式回执"
                             if project=="mp" else "生成平台候选文件，等待人工审核、发布和正式回执")
    with (REQUESTS/(msg["nonce"]+".json")).open("x", encoding="utf8", newline="") as f:
        from workspace import current
        f.write(canonical({"message":msg,"snapshot":snap,"current":current(life,project).get("version","未核实"),"name":life.projects[project]["name"],
                           "operation":operations.get(project,"构建并核验发布渠道")}))
    return msg

def envelope(life, msg, at=None):
    clock=now() if at is None else at
    scope(life, msg)
    if type(msg.get("expires")) is not int or not clock < msg["expires"] <= clock+600:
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
