"""Run installed SDKs on demand, outside the release service and its credential store."""
import csv
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import time
import uuid
from pathlib import Path

from build_worker import native, unpack
from managed_build import export_inputs, pinned

INSTALL = Path(r"C:\Program Files\ClassTools Control\Release")
SPOOL = Path(r"C:\ProgramData\ClassTools Release\native-build")
SYSTEM = Path(os.environ.get("SystemRoot", r"C:\Windows"))/"System32"
TASK = r"\ClassTools Native Build"
TOOL = {"android": "gradle", "harmony": "hvigorw", "windows": "dotnet", "console": "dotnet"}
VARS = {"JAVA_HOME", "ANDROID_HOME", "ANDROID_SDK_ROOT", "DEVECO_SDK_HOME", "GRADLE_RO_DEP_CACHE",
        "CT_NATIVE_NUGET_SOURCE", "CT_NATIVE_JDK17", "CT_NATIVE_NODE_HOME", "CT_NATIVE_OH_MODULES"}
STAGES = ("准备固定源码", "调用本机工具", "校验并传回候选")


def check_profile(project, profile):
    if project not in TOOL or profile.get("engine") != "native":
        raise ValueError("尚未接入本机 " + TOOL.get(project, project) + " 构建工具")
    pinned(profile["tool"])
    environment = profile.get("environment", {})
    if set(environment) - VARS or any(not Path(v).is_absolute() or not Path(v).is_dir() for v in environment.values()):
        raise ValueError("本机 SDK 或离线依赖目录不可用")
    if project in ("console", "windows") and not environment.get("CT_NATIVE_NUGET_SOURCE"):
        raise ValueError("缺少本机 NuGet 离线源")
    if not SPOOL.is_dir() or subprocess.run([str(SYSTEM/"schtasks.exe"), "/Query", "/TN", TASK],
                                            capture_output=True, timeout=10).returncode:
        raise ValueError("尚未安装按需工具入口，或发布服务无调用权限")


def read_result(path):
    with path.open("rb") as stream:
        data = stream.read(4097)
    if len(data) > 4096:
        raise ValueError("构建回执过长")
    try:
        return json.loads(data) if data else {}
    except (UnicodeError, json.JSONDecodeError):
        return {}  # The producer may still be writing the short receipt.


def compile_error(project, exc):
    output = (exc.stdout or b"") + b"\n" + (exc.stderr or b"")
    if project in ("console","windows"):
        code = re.search(rb"\b(?:NU|CS|NETSDK|MSB)\d{4,6}\b",output,re.I)
        if code:
            name = code[0].decode("ascii").upper()
            return ("NuGet 离线源缺少所需包或版本 " if name in ("NU1101","NU1102") else "Windows 编译错误 ") + name
    if project=="android":
        if b"Failed to create MD5 hash for file" in output:
            return "Gradle 无法读取依赖文件，请核对构建账户的缓存权限"
        if b"could not resolve plugin" in output.lower() or b"No cached version" in output:
            return "Gradle 离线依赖不可用，请核对缓存内容和构建账户的读取权限"
        task = re.search(rb"Execution failed for task ':app:([A-Za-z0-9]{1,65})'",output)
        if task:
            return "Gradle 任务失败 " + task[1].decode("ascii")
    return "本机编译失败，退出码 " + str(exc.returncode)


def run_job(project, profile, root, inputs, draft, destination):
    from adapters import file_hash
    with tempfile.TemporaryDirectory(prefix="job-", dir=SPOOL) as directory:
        job = Path(directory)
        subprocess.run([str(SYSTEM/"icacls.exe"),str(job),"/grant","*S-1-5-19:(OI)(CI)RX"],
                       check=True,capture_output=True,timeout=10)
        export_inputs(root, inputs, job)
        client_files = profile.get("client_files", {})
        if set(client_files) - {"oppo.properties", "honor.properties", "vivo.properties"} or (client_files and project != "android"):
            raise ValueError("无法识别的客户端配置")
        for name, ref in client_files.items():
            shutil.copyfile(pinned(ref), job/name)
            if file_hash(job/name) != ref["sha256"]:
                raise ValueError("构建输入复制不完整")
        spec = {"project": project, "repos": list(inputs), "draft": draft, "client_files": list(client_files),
                "tool": profile["tool"], "environment": profile.get("environment", {})}
        (job/"build.json").write_text(json.dumps(spec), "utf8")
        output, receipt, progress = (job/n for n in ("candidate", "result.json", "progress.json"))
        # The build account can write data to these three files only. It cannot replace them
        # or change the input, the current job pointer, the ledger or the release channel.
        for file in (output, receipt, progress):
            file.touch(exist_ok=False)
            subprocess.run([str(SYSTEM/"icacls.exe"), str(file), "/grant", "*S-1-5-19:(W)"],
                           check=True, capture_output=True, timeout=10)
        pointer = SPOOL/"current"
        tmp = SPOOL/(uuid.uuid4().hex+".tmp")
        tmp.write_text(job.name, "ascii")
        tmp.replace(pointer)
        try:
            # Hold the original handles before starting repository tools. Never open a pathname
            # supplied or replaced by the build account with the service identity.
            with output.open("rb") as candidate, receipt.open("rb") as reply:
                collect(job, progress, candidate, reply, destination)
        finally:
            pointer.unlink(missing_ok=True)


def collect(job, progress, candidate, reply, destination):
    from adapters import file_hash
    subprocess.run([str(SYSTEM/"schtasks.exe"), "/Run", "/TN", TASK],
                   check=True, capture_output=True, timeout=15)
    started = time.monotonic()
    while time.monotonic() - started < 2100:
        reply.seek(0)
        data = reply.read(4097)
        if len(data)>4096:
            raise ValueError("构建回执过长")
        if data:
            try:
                result = json.loads(data)
                break
            except (UnicodeError, json.JSONDecodeError):
                pass
        if time.monotonic()-started > 90 and not read_result(progress):
            raise ValueError("构建账户未接收任务，请检查 Windows 按需任务的运行结果")
        time.sleep(.5)
    else:
        raise ValueError("本机构建超时，更新说明已保留")
    if not isinstance(result, dict) or result.get("job") != job.name:
        raise ValueError("构建回执与任务不符")
    if not result.get("ok"):
        error = result.get("error", "")
        raise ValueError(error if re.fullmatch(r"[\w .，、：-]{1,140}", error) else "本机工具未完成构建")
    if not 0 < os.fstat(candidate.fileno()).st_size <= 2**31:
        raise ValueError("本机候选大小无效")
    with destination.open("xb") as dst:
        shutil.copyfileobj(candidate, dst)
    if file_hash(destination) != result.get("sha256"):
        raise ValueError("传回的候选摘要与构建回执不符")


def current_stage(project):
    try:
        name = (SPOOL/"current").read_text("ascii")
        if not re.fullmatch(r"job-[\w-]+", name):
            return ""
        if json.loads((SPOOL/name/"build.json").read_text("utf8"))["project"] == project:
            stage = read_result(SPOOL/name/"progress.json").get("stage")
            return stage if stage in STAGES else ""
    except (OSError, ValueError, KeyError):
        pass
    return ""


def compile_candidate(job, spec, work, progress):
    project = spec["project"]
    executable = Path(pinned(spec["tool"]))
    if executable.stem.lower() != TOOL[project] or set(spec["environment"]) - VARS:
        raise ValueError("构建工具与项目不匹配")
    progress(STAGES[0])
    for repo in spec["repos"]:
        if not re.fullmatch(r"[a-z0-9-]+", repo):
            raise ValueError("固定源码目录无效")
        unpack(job/(repo+".zip"), work/repo)
    for name in spec["client_files"]:
        shutil.copyfile(job/name, work/"android-class-tools/app"/name)
    # This process handles exactly one job. Keep cloud/signing variables out of repository tools.
    env = {k: os.environ[k] for k in ("SystemRoot", "WINDIR", "COMSPEC", "PATHEXT", "USERPROFILE",
                                      "ProgramData", "LOCALAPPDATA", "APPDATA", "ProgramFiles",
                                      "ProgramFiles(x86)", "ProgramW6432", "TEMP", "TMP") if k in os.environ}
    env.update(spec["environment"])
    paths = [executable.parent, SYSTEM, SYSTEM.parent]
    if env.get("CT_NATIVE_NODE_HOME"):
        paths.insert(1, Path(env["CT_NATIVE_NODE_HOME"]))
    if project == "harmony":
        java_dir = Path(r"C:\Program Files (x86)\Common Files\Oracle\Java\java8path")
        if (java_dir/"java.exe").is_file():
            paths.insert(0, java_dir)

    env.update(PATH=os.pathsep.join(map(str, paths)), DOTNET_CLI_TELEMETRY_OPTOUT="1",
               DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE="1", MSBUILDDISABLENODEREUSE="1",
               DOTNET_CLI_HOME=str(work), GRADLE_USER_HOME=str(work/".gradle"), CT_NATIVE_TOOL=str(executable))
    if env.get("CT_NATIVE_NUGET_SOURCE"):
        env["NUGET_PACKAGES"] = str(work/".packages")
    os.environ.clear()
    os.environ.update(env)
    if project == "harmony" and env.get("CT_NATIVE_OH_MODULES"):
        shutil.copytree(env["CT_NATIVE_OH_MODULES"], work/"harmony-class-tools/oh_modules")
    progress(STAGES[1])
    result = work/"candidate"
    native(project, work, result, spec["draft"])
    progress(STAGES[2])
    return result


def worker():
    identity = subprocess.check_output([str(SYSTEM/"whoami.exe"), "/user", "/fo", "csv", "/nh"])
    if next(csv.reader([identity.decode("mbcs").strip()]))[-1] != "S-1-5-19":
        raise PermissionError("原生工具只通过低权限 Windows 构建身份运行")
    name = (SPOOL/"current").read_text("ascii")
    if not re.fullmatch(r"job-[\w-]+", name):
        raise ValueError("构建请求无效")
    job = SPOOL/name

    def record(file, body):
        with (job/file).open("r+b") as out:
            out.write(json.dumps(body).encode())
            out.truncate()

    try:
        with tempfile.TemporaryDirectory(prefix="ct-build-", ignore_cleanup_errors=True) as tmp:
            spec = json.loads((job/"build.json").read_text("utf8"))
            output = compile_candidate(job, spec, Path(tmp),
                                       lambda stage: record("progress.json", {"stage": stage}))
            with output.open("rb") as src, (job/"candidate").open("r+b") as dest:
                shutil.copyfileobj(src, dest)
                dest.truncate()
            with output.open("rb") as src:
                digest = hashlib.file_digest(src, "sha256").hexdigest()
        record("result.json", {"job": name, "ok": True, "sha256": digest})
    except Exception as exc:
        try:
            import traceback
            with open(str(Path(r"C:\Windows\ServiceProfiles\LocalService\AppData\Local\Temp\ct-native-error.log")),"a",encoding="utf-8") as log:
                log.write(traceback.format_exc()+"\n")
                if isinstance(exc, subprocess.CalledProcessError):
                    log.write((exc.stdout or b"").decode("utf-8","replace")+"\n")
                    log.write((exc.stderr or b"").decode("utf-8","replace")+"\n")
        except Exception:
            pass
        message = str(exc) if isinstance(exc, ValueError) else type(exc).__name__
        if isinstance(exc, subprocess.CalledProcessError):
            message = compile_error(spec["project"], exc)
        record("result.json", {"job": name, "ok": False, "error": message[:140]})


if __name__ == "__main__":
    worker()
