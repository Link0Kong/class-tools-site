"""Target only the obsolete, identified console SDK import after a real native build."""
import json
import os
import shutil
import subprocess
from pathlib import Path

from adapters import file_hash
from native_build import INSTALL

TOOLS=INSTALL/"console-tools"
PIPE="npipe:////./pipe/ClassToolsConsoleBuild"
IMAGE="sha256:a4f3367b5eaa0db1d32cea539ea4167944bfce73e4c04676f09367d6bad81fae"
TAG="classtools-sdk-base:1.7.6"


def retire(report):
    policy=json.loads((INSTALL/"deploy/version_manager/policy.json").read_text("utf8"))
    if any(a.get("build",{}).get("image") for a in policy["adapters"].values()):
        raise ValueError("已配置项目仍引用镜像")
    if (TOOLS.resolve()!=TOOLS or file_hash(TOOLS/"daemon.json")!=
            "2c5a105aeac912b7dcdef64ddb3f1f9b06afcfbb728f413a4818823d511aa781"):
        raise ValueError("专用构建实例与原安装记录不同")
    config=json.loads((TOOLS/"daemon.json").read_text("utf-8-sig"))
    state=TOOLS/"state"
    if config["hosts"]!=[PIPE] or Path(config["data-root"]).resolve()!=state:
        raise ValueError("Docker 专用数据目录未核实")
    archive=TOOLS/"image-import/windows-sdk-10.0.404.tar"
    if archive.is_file() and archive.resolve()==archive and file_hash(archive)=="7344d56b8946137ebeec45db47eaa852aadc0ea0f998683217dc5598a106ec40":
        size=archive.stat().st_size
        archive.unlink()
        report["removed"]={str(archive):size}
    cli=TOOLS/"docker.exe"
    if file_hash(cli)!="30aa3cdd9264180d122950cedfd561554b972d23f2b8396106ecf9498e5eb7b8":
        raise ValueError("构建实例工具已变化")

    def docker(*args):
        return subprocess.check_output([str(cli),"--host",PIPE,*args],stderr=subprocess.DEVNULL,timeout=120).decode().strip()

    # Only operate the project's named engine; an inactive instance may contain other volumes.
    # Do not start an unknown container by bringing its engine online solely to reclaim space.
    if Path(docker("info","--format","{{.DockerRootDir}}")).resolve()!=state:
        raise ValueError("运行中的实例与专用数据目录不符")
    if docker("ps","-aq") or docker("volume","ls","-q"):
        raise ValueError("实例中有容器或卷，保留现状")
    found=json.loads(docker("image","inspect",TAG))[0]
    if found["Id"]==IMAGE and found["RepoTags"]==[TAG]:
        docker("image","rm",TAG)
        report["image_removed"]=IMAGE not in docker("image","ls","-aq","--no-trunc").splitlines()


if __name__=="__main__":
    stage=Path(__file__).resolve().parent
    if stage.parent!=INSTALL/"updates" or not (stage/"native-check.json").is_file():
        raise SystemExit("仅限完成本机构建验证后的更新目录")
    result={"volume_free_before":shutil.disk_usage(TOOLS).free}
    try:
        retire(result)
    except (OSError, ValueError, subprocess.SubprocessError, KeyError) as exc:
        result["retained_reason"]=str(exc)[:240]
    result["volume_free_after"]=shutil.disk_usage(TOOLS).free
    (stage/"retirement.json").write_text(json.dumps(result,ensure_ascii=False,indent=2),"utf8")
