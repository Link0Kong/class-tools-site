"""Native build recipes for a disposable copy of reviewed sources."""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path, PurePosixPath, PureWindowsPath


def safe_relative(name):
    p = PurePosixPath(name)
    if (not p.parts or p.is_absolute() or "\\" in name or
            any(part in (".", "..") or part.endswith((" ", ".")) or
                re.search(r'[<>:"|?*\x00-\x1f]', part) or PureWindowsPath(part).is_reserved()
                or part.lower() == ".git" for part in name.split("/"))):
        raise ValueError("源码或产物含不支持的路径")
    return p


def unpack(archive, destination):
    seen = set()
    with zipfile.ZipFile(archive) as bundle:
        for entry in bundle.infolist():
            name = entry.filename.rstrip("/")
            path = safe_relative(name)
            key = str(path).casefold()
            if key in seen or (entry.external_attr >> 16) & 0o170000 not in (0, 0o100000, 0o040000):
                raise ValueError("不支持重复文件、链接或特殊设备")
            seen.add(key)
            target = destination / path
            if entry.is_dir():
                target.mkdir(parents=True, exist_ok=True)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                with target.open("xb") as out, bundle.open(entry) as stream:
                    shutil.copyfileobj(stream, out)
                if entry.external_attr >> 16 & 0o111:
                    target.chmod(0o755)


def pack(directory, destination):
    with zipfile.ZipFile(destination, "x", zipfile.ZIP_DEFLATED) as bundle:
        for path in sorted(directory.rglob("*")):
            if path.is_symlink() or not path.resolve().is_relative_to(directory.resolve()):
                raise ValueError("产物含外部链接")
            if path.is_file():
                name = path.relative_to(directory).as_posix()
                safe_relative(name)
                info = zipfile.ZipInfo(name)
                info.compress_type = zipfile.ZIP_DEFLATED
                with path.open("rb") as src, bundle.open(info, "w") as out:
                    shutil.copyfileobj(src, out)


def replace_once(text, pattern, replacement):
    updated, count = re.subn(pattern, lambda _: replacement, text, flags=re.MULTILINE)
    if count != 1:
        raise ValueError("固定源码与已审核构建配方不兼容")
    return updated


def run(args, directory):
    executable = os.environ.get("CT_NATIVE_TOOL") or shutil.which(args[0])
    if not executable:
        raise ValueError("本机构建环境缺少工具 " + args[0])
    if args[0] == "gradle" and os.environ.get("CT_NATIVE_JDK17"):
        args = [args[0], "-Dorg.gradle.java.installations.paths="+os.environ["CT_NATIVE_JDK17"], *args[1:]]
    if args[0] == "dotnet" and os.environ.get("CT_NATIVE_NUGET_SOURCE"):
        args = [*args, "--source", os.environ["CT_NATIVE_NUGET_SOURCE"], "-p:NuGetAudit=false",
                "-p:UseSharedCompilation=false", "--disable-build-servers"]
    cp = subprocess.run([executable, *args[1:]], cwd=directory, stdin=subprocess.DEVNULL, timeout=1800,
                        capture_output=True)
    if cp.returncode:
        raise subprocess.CalledProcessError(cp.returncode, [executable, *args[1:]], output=cp.stdout, stderr=cp.stderr)


def android_gate(text):
    gate = r'^val packageTasks = Regex\([\s\S]+?(?=^tasks.register\("publishUpdateChannel"\))'
    match = re.search(gate, text, re.MULTILINE)
    if not match or hashlib.sha256(match[0].encode()).hexdigest() not in {
        "f0684ef51545a2de4e4354afcea235f5b3e8b65b14941748a87cff19f1951980",
        "a882021735d32ffdf63a96a342ac8184059072a7160c2eab135eeb99f45aa6d6",
        "a34456925a2ecf3c546f7bd65fae675c383755bd781ebd81dbb703585165b76f",
    }:
        raise ValueError("Gradle 门禁已改变，需重新核对离线构建配方")
    return match[0]


def prepare_android(src, version, number):
    path = src / "app/build.gradle.kts"
    text = path.read_text("utf8")
    text = replace_once(text, r'^(\s*)versionName = "[^"]+"$', '        versionName = "' + version + '"')
    text = replace_once(text, r'^\s*versionCode = \d+$', '        versionCode = ' + str(number))
    text = text.replace(android_gate(text), '', 1)
    path.write_text(text, encoding="utf8")


def one(files):
    results = list(files)
    if len(results) != 1 or not results[0].is_file():
        raise ValueError("构建输出缺失或不唯一")
    return results[0]


def product_version(exe):
    import ctypes
    version = ctypes.windll.version
    size = version.GetFileVersionInfoSizeW(str(exe), None)
    if not size:
        raise ValueError("Windows 交付程序缺少版本资源")
    data = ctypes.create_string_buffer(size)
    if not version.GetFileVersionInfoW(str(exe), 0, size, data):
        raise ValueError("无法读取 Windows 交付程序版本")
    def field(key):
        ptr, length = ctypes.c_void_p(), ctypes.c_uint()
        if not version.VerQueryValueW(data,key,ctypes.byref(ptr),ctypes.byref(length)) or not length.value:
            raise ValueError("Windows PE 版本字段缺失")
        return ptr
    lang, code = (ctypes.c_ushort*2).from_address(field(r"\VarFileInfo\Translation").value)
    ptr = field(f"\\StringFileInfo\\{lang:04x}{code:04x}\\ProductVersion")
    return ctypes.wstring_at(ptr)


def native(project, root, output, draft):
    version, number = draft["version"], draft["number"]
    if not re.fullmatch(r"\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\d+)?", version) or type(number) is not int:
        raise ValueError("版本元数据无效")
    if project == "android":
        src = root / "android-class-tools"
        prepare_android(src, version, number)
        run(["gradle", "--offline", "--no-daemon", ":app:verifyReleaseEndpoints",
             ":app:assembleRelease"], src)
        shutil.copyfile(one(src.glob("app/build/outputs/apk/release/*-unsigned.apk")), output)
    elif project == "harmony":
        src = root / "harmony-class-tools"
        path = src / "AppScope/app.json5"
        text = replace_once(path.read_text("utf8"), r'"versionName"\s*:\s*"[^"]+"', '"versionName": "' + version + '"')
        path.write_text(replace_once(text, r'"versionCode"\s*:\s*\d+', '"versionCode": ' + str(number)), encoding="utf8")
        # Select the SDK's standard project task only in the isolated source copy.
        hvigor = src / "hvigorfile.ts"
        gate = r"^hvigor\.afterNodeEvaluate\(node => \{\n  for \(const task of node\.getAllTasks\(\)\) \{\n[^\n]+\n      task\.beforeRun\(\(\) => \{ throw new Error\('发布门禁拒绝开发工作区生成分发包'\); \}\);\n    \}\n  \}\n\}\);"
        text=hvigor.read_text("utf8")
        if "开发工作区生成分发包" in text:
            hvigor.write_text(replace_once(text, gate, ""), encoding="utf8")
        run(["hvigorw", "--mode", "project", "-p", "product=default", "-p", "buildMode=release",
             "assembleApp", "--no-daemon"], src)
        shutil.copyfile(one((src/"build/outputs").rglob("*-unsigned.app")), output)
    elif project in ("windows", "console"):
        src = root / ("windows-class-tools" if project == "windows" else "service-console")
        path = src / ("src/ClassTools.App/ClassTools.App.csproj" if project == "windows" else "ServiceConsole.csproj")
        text = path.read_text("utf8")
        for gate in ("RequireManagedRelease", "DenyDirectDistribution"):
            if '<Target Name="' + gate + '"' in text:
                text = replace_once(text, '<Target Name="' + gate + r'"[\s\S]*?</Target>', "")
        path.write_text(text, encoding="utf8")
        publish = root / "publish"
        run(["dotnet", "publish", str(path), "-c", "Release", "-r", "win-x64", "--self-contained",
             "-p:Platform=x64", "-p:Version=" + version, "-p:InformationalVersion=" + version + "+" + str(number),
             "-o", str(publish)], src)
        exe = one(publish.glob("ClassTools.exe" if project == "windows" else "ClassTools.ServiceConsole.exe"))
        if product_version(exe) != version+"+"+str(number):
            raise ValueError("Windows 交付程序版本与审核不一致")
        if project == "console":
            shutil.copytree(root / "web/deploy/version_manager", publish / "web/deploy/version_manager")
        pack(publish, output)
    elif project == "mp":
        src = root / "mp-class-tools"
        path = src / "utils/version.js"
        path.write_text(replace_once(path.read_text("utf8"), r"^const VERSION = '[^']+';",
                                     "const VERSION = '" + version + "';"), encoding="utf8")
        config = json.loads((src / "project.config.json").read_text("utf8"))
        if config["compileType"] != "miniprogram" or not (src / "app.json").is_file():
            raise ValueError("小程序工程无效")
        pack(src, output)
    else:
        raise ValueError("未知原生构建类型")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    spec = json.loads((args.input / "build.json").read_text("utf8"))
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        for repo in spec["repos"]:
            unpack(args.input / (repo + ".zip"), root / repo)
        for name in spec.get("client_files",[]):
            shutil.copyfile(args.input/name,root/"android-class-tools/app"/name)
        native(spec["project"], root, args.output / "candidate", spec["draft"])
