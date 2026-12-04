"""Install verified channel baselines alongside the existing operator and ledger."""
import base64
import copy
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile


def checksum(path, algorithm="sha256"):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, algorithm).hexdigest()


def checked_input(ref):
    path = Path(ref["path"])
    if not path.is_absolute() or checksum(path) != ref["sha256"]:
        raise ValueError("接入材料已变更，请重新核对后安装")
    return path


def get_git():
    return str(Path(os.environ["ProgramFiles"])/"Git/cmd/git.exe")


def git(folder, *args, **kwargs):
    return subprocess.run([get_git(), "-c", "core.hooksPath=NUL", "-c", "core.autocrlf=false",
                           "-C", str(folder), *args], check=True, stderr=subprocess.PIPE, **kwargs)


def seed_sources(state, project, sources):
    dest = state/"registered-inputs"/project
    dest.parent.mkdir(exist_ok=True)
    allowed = {"windows":{"windows-class-tools"}, "mp":{"mp-class-tools"},
               "harmony":{"harmony-class-tools"}, "showcase":{"class-tools-showcase","web"},
               "web":{"web"}, "android":{"android-class-tools","web"},"server":{"web","mp-class-tools"},
               "collector":{"briefdesk"}}
    if set(sources) != allowed[project]:
        raise ValueError("源码清单与发布项目不符")
    if dest.exists():
        if not (dest/".ready").is_file():
            raise ValueError(project+" 已有其他源码目录，请先核对")
        for name, spec in sources.items():
            git(dest/name,"cat-file","-e",spec["head"]+"^{commit}")
        return
    with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
        folder = Path(tmp)/"sources"
        folder.mkdir()
        for name, spec in sources.items():
            head = spec["head"]
            if not re.fullmatch("[a-f0-9]{40}", head):
                raise ValueError("源码提交无效")
            repo = folder/name
            repo.mkdir()
            git(repo,"init","--quiet","--template=")
            if "alternate" in spec:
                if name != "web":
                    raise ValueError("只允许复用已安装的网页对象")
                original = state/"console-inputs/web/.git/objects"
                if not original.is_dir():
                    original = state/"sources/console/web/.git/objects"
                (repo/".git/objects/info/alternates").write_bytes((original.as_posix()+"\n").encode())
                shallow = original.parent/"shallow"
                if shallow.exists():
                    shutil.copyfile(shallow, repo/".git/shallow")
            if spec.get("pack"):
                with checked_input(spec["pack"]).open("rb") as stream:
                    git(repo,"index-pack","--stdin","--strict",stdin=stream,stdout=subprocess.DEVNULL)
            git(repo,"sparse-checkout","set","--no-cone","/.classtools-release-sparse")
            git(repo,"checkout","--quiet","--detach",head)
        (folder/".ready").touch()
        folder.rename(dest)


def delivery_directory(root, name, operator_only=False):
    directory = root/name
    directory.mkdir(exist_ok=True)
    if directory.resolve() != directory or os.path.isjunction(directory):
        raise ValueError("交付目录不可重定向")
    acl = Path(os.environ["SystemRoot"])/"System32/icacls.exe"
    rules=["/grant","NT SERVICE\\ClassToolsRelease:(OI)(CI)M"]
    if operator_only:
        sid=(root/"deploy/version_manager/operator.sid").read_text("ascii").strip()
        if not re.fullmatch(r"S-1-5-21-(?:\d+-){3}\d+",sid):
            raise ValueError("本机桌面账号绑定无效")
        rules=["/inheritance:r","/grant:r","*S-1-5-18:(OI)(CI)F","*S-1-5-32-544:(OI)(CI)F",
               "NT SERVICE\\ClassToolsRelease:(OI)(CI)M","*"+sid+":(OI)(CI)RX"]
    subprocess.run([str(acl),str(directory),*rules],
                   capture_output=True,check=True)
    return directory


def copy_checked(source, target, expected, algorithm="sha256"):
    if target.exists():
        if target.is_symlink() or checksum(target, algorithm) != expected:
            raise ValueError("现有交付文件与已核验的旧包不符")
        return
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as stream:
        tmp = Path(stream.name)
    try:
        shutil.copyfile(source,tmp)
        if checksum(tmp,algorithm) != expected:
            raise ValueError("交付文件或离线依赖复制期间发生了变化")
        tmp.rename(target)
    finally:
        tmp.unlink(missing_ok=True)


def source_access(state, project):
    directory=state/"registered-inputs"/project
    if directory.resolve()!=directory or not (directory/".ready").is_file():
        raise ValueError("项目的受保护源码目录无效")
    acl=Path(os.environ["SystemRoot"])/"System32/icacls.exe"
    subprocess.run([str(acl),str(directory),"/grant","NT SERVICE\\ClassToolsRelease:(OI)(CI)M"],
                   check=True,capture_output=True)


def android_cache(root, policy, spec):
    modules=Path(spec["tools"]["build"]["environment"]["GRADLE_RO_DEP_CACHE"])/"modules-2"
    if (modules.resolve()!=modules or modules.parts[-3:]!=(".gradle","caches","modules-2") or
            not (modules/"files-2.1").is_dir()):
        raise ValueError("找不到现用的 Gradle 模块缓存")
    parent=root/"console-tools/gradle-readonly"
    parent.mkdir(exist_ok=True)
    link=parent/"modules-2"
    if not link.exists():
        ps=Path(os.environ["SystemRoot"])/"System32/WindowsPowerShell/v1.0/powershell.exe"
        subprocess.run([str(ps),"-NoProfile","-NonInteractive","-Command",
            "$ErrorActionPreference='Stop'; New-Item -ItemType Junction -Path $env:CT_CACHE_LINK -Target $env:CT_MODULE_CACHE | Out-Null"],
            env={**os.environ,"CT_CACHE_LINK":str(link),"CT_MODULE_CACHE":str(modules)},check=True,capture_output=True)
    if link.resolve()!=modules:
        raise ValueError("只读 Gradle 模块缓存目标不一致")
    # Only dependencies are shared with the existing build identity. User settings stay private.
    subprocess.run([str(Path(os.environ["SystemRoot"])/"System32/icacls.exe"),str(modules),
                    "/grant:r","*S-1-5-19:(OI)(CI)RX"],check=True,capture_output=True)
    policy["adapters"]["android"]["build"]["environment"]["GRADLE_RO_DEP_CACHE"]=str(parent)


def windows_delivery(root, policy, spec):
    source = checked_input(spec["artifact"])
    head = spec["sources"]["windows-class-tools"]["head"]
    with ZipFile(source) as package:
        if (package.testzip() or not {"ClassTools.exe","ClassTools.dll","ClassTools.Core.dll"} <= set(package.namelist())
                or (spec["version"]+"+"+head).encode() not in package.read("ClassTools.dll")):
            raise ValueError("原 Windows 交付包的嵌入版本与源码不一致")
    directory = delivery_directory(root,"windows-delivery")
    target = directory/source.name
    copy_checked(source,target,spec["artifact"]["sha256"])
    marker = {"project":"windows","version":spec["version"],"source":head,
              "file":source.name,"sha256":spec["artifact"]["sha256"]}
    raw = (json.dumps(marker,sort_keys=True,separators=(",",":"))+"\n").encode()
    latest = directory/"latest.json"
    if not latest.exists():
        with latest.open("xb") as stream:
            stream.write(raw)
    if latest.read_bytes() != raw:
        raise ValueError("Windows 交付目录已经前移，不能覆盖")
    # The existing console feed already has the .NET runtime packs. Only missing client packs are added.
    build = policy["adapters"]["console"]["build"]
    feed = Path(build["environment"]["CT_NATIVE_NUGET_SOURCE"])
    for item in spec["packages"]:
        path = Path(item["path"])
        if not path.is_absolute() or not re.fullmatch(r"[a-z0-9.\-]+\.nupkg",path.name,re.I):
            raise ValueError("离线包路径无效")
        expected = base64.b64decode(item["sha512"],validate=True).hex()
        if len(expected)!=128:
            raise ValueError("NuGet 包缺少 SHA-512")
        copy_checked(path,feed/path.name,expected,"sha512")
    policy["adapters"]["windows"] = {"build":build, "channels":{"delivery":{"directory":str(directory)}}}
    policy["baselines"]["windows"] = {"version":spec["version"],"number":0,
        "heads":{"windows-class-tools":head},"channel_markers":{"delivery":hashlib.sha256(raw).hexdigest()},
        "evidence":"原交付 ZIP、程序内嵌源码提交和版本一致，已校验 SHA-256。"}


def configure(root, state, policy, plan):
    # A baseline observation never changes a running component or creates publication history.
    observed = plan.get("components",{})
    for project, proofs in plan.get("uncommitted_inputs",{}).items():
        if project not in ("harmony","windows"):
            raise ValueError("未识别的本地变更范围")
        for item in proofs.values():
            if (not re.fullmatch(r"[a-f0-9]{64}",item["entry_digest"]) or
                    not re.fullmatch(r"[\w/-]+\.[\w]+",item["missing_file"])):
                raise ValueError("本地变更的固定文件或记录摘要无效")
        policy.setdefault("uncommitted_inputs",{})[project]=proofs
    for project, components in observed.items():
        if project not in ("server","web","android","showcase","collector"):
            raise ValueError("不支持的基线项目")
        for name, record in components.items():
            if not re.fullmatch(r"[a-z0-9-]+",name) or not re.fullmatch(r"[0-9a-f]{64}",record["marker"]):
                raise ValueError("组件基线摘要无效")
            if not record.get("evidence") or not record.get("channel"):
                raise ValueError("组件缺少渠道核验材料")
            policy.setdefault("component_baselines",{}).setdefault(project,{})[name]=record
    for key, entries in plan.get("verified_changes",{}).items():
        for ident, proof in entries.items():
            knowledge = policy["component_baselines"]["server"]["knowledge"]
            if (not re.fullmatch("[a-f0-9]{64}",proof["entry_digest"]) or proof["service_marker"]!=knowledge["marker"]
                    or key not in ("web","mp","server","android") or not proof["evidence"]):
                raise ValueError("跨端核验材料与运行组件不符")
            policy.setdefault("verified_changes",{}).setdefault(key,{})[ident]=proof
    for project, spec in plan.get("projects",{}).items():
        if project not in ("windows","mp","harmony","web","showcase","server","android","collector"):
            raise ValueError("没有此项目的接入配方")
        existing = policy.get("adapters",{}).get(project)
        if existing and project in policy.get("registered_source_projects",[]):
            source_access(state,project)
            if project=="mp":
                existing["development_upload"]=spec["development_upload"]
                policy.setdefault("desktop_cloud",{})[project]=existing["channels"]["wechat"]["directory"]
            if project=="android":
                android_cache(root,policy,spec)
            if project=="server" and spec.get("reviewed_files"):
                existing["source_only"]["web"]=sorted(set(existing["source_only"]["web"])-set(spec["reviewed_files"]))
                existing["deployed_files"]["web"].update(spec["reviewed_files"])
            continue
        if existing and not (project=="server" and existing.get("card_evidence") and not existing.get("channels")):
            raise ValueError(project+" 已有发布配置，请核对后接入")
        seed_sources(state,project,spec["sources"])
        source_access(state,project)
        if project=="windows":
            windows_delivery(root,policy,spec)
            channel="delivery"
        elif project in ("web","showcase","server","android","collector"):
            channel = "ecs"
            channels = {"web":["oss","ecs"],"android":["ecs","oss"],"collector":["local","ecs"]}.get(project,["ecs"])
            policy.setdefault("desktop_cloud",{})[project]=str(delivery_directory(root,project+"-transfer",True))
            if project=="server":
                existing["deployed_files"]={"web":{**spec["deployed_files"],**spec["reviewed_files"]}}
            elif project=="android":
                policy["adapters"][project]=copy.deepcopy(spec["tools"])
                android_cache(root,policy,spec)
            elif project=="collector":
                policy.setdefault("mirror_starts",{})["briefdesk"]=spec["sources"]["briefdesk"]["head"]
                policy["adapters"][project]={"files":{"briefdesk":["scripts/push_tick_all.py","scripts/notice_push_routes.py","cloud/server.py"]}}
            else:
                policy["adapters"][project] = ({"homepage":True,"deployed_files":spec["deployed_files"]}
                                                if project=="web" else {"desktop":True})
            policy["baselines"][project] = {"heads":{name:v["head"] for name,v in spec["sources"].items()},
                "channel_markers":spec["channel_markers"],"evidence":spec["evidence"],"imported_inputs":True}
            if project=="android":
                policy["baselines"][project].update(version=spec["version"],number=spec["number"])
        else:
            channel = "wechat" if project=="mp" else "appgallery"
            directory = delivery_directory(root,project+"-platform")
            confirmations = root/"platform-confirmations"
            confirmations.mkdir(exist_ok=True)
            conf = {"mode":"manual","directory":str(directory),"confirmations":str(confirmations)}
            policy["adapters"][project] = {**spec.get("tools",{}),"channels":{channel:conf}}
            if project=="mp":
                policy["adapters"][project]["development_upload"]=spec["development_upload"]
                policy.setdefault("desktop_cloud",{})[project]=str(directory)
            floor = spec["candidate_floor"]
            policy.setdefault("handoff_baselines",{})[project] = {
                "heads":{name:v["head"] for name,v in spec["sources"].items()},
                "channel_markers":{channel:floor["marker"]},"evidence":floor["evidence"],
                "number":floor.get("number",0)}
        target_channels=channels if project in ("web","showcase","server","android","collector") else [channel]
        policy.setdefault("release_channels",{})[project]=target_channels
        for items, value in ((policy.setdefault("registered_source_projects",[]),project),
                             (policy.setdefault("admin_mirrors",[]),project),
                             (policy["windows_admin"]["projects"],project),(policy["windows_admin"]["channels"],channel)):
            if value not in items:
                items.append(value)
        for name in target_channels:
            if name not in policy["windows_admin"]["channels"]:
                policy["windows_admin"]["channels"].append(name)
