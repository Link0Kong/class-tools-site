"""A portable copy of Gradle dependency artifacts and repository metadata for the build identity."""
import hashlib
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path, PurePosixPath
from zipfile import ZipFile, ZIP_STORED


def allowed(name):
    parts = PurePosixPath(name).parts
    return (bool(parts) and name == "/".join(parts) and
            all(re.fullmatch(r"[\w+@.,=-]+", p) and p not in (".","..") for p in parts) and
            (parts[0] == "files-2.1" or re.fullmatch(r"metadata-\d+\.\d+",parts[0])) and
            not name.endswith((".lock",".tmp")))


def assemble_cache(modules, archive):
    if not (modules/"files-2.1").is_dir():
        raise ValueError("找不到 Gradle 模块缓存")
    with tempfile.TemporaryDirectory(dir=archive.parent) as tmp:
        out = Path(tmp)/archive.name
        with ZipFile(out,"w",ZIP_STORED) as z:
            for folder in sorted(modules.iterdir()):
                if not allowed(folder.name) or not folder.is_dir():
                    continue
                for src in sorted(folder.rglob("*")):
                    name = src.relative_to(modules).as_posix()
                    if src.is_file() and allowed(name):
                        if src.resolve() != src.absolute():
                            raise ValueError("Gradle 依赖目录含重定向")
                        z.write(src,name)
        with out.open("rb") as stream:
            checksum = hashlib.file_digest(stream,"sha256").hexdigest()
        os.replace(out,archive)
        return checksum


def install_cache(tools, archive, expected):
    if not re.fullmatch(r"[0-9a-f]{64}",expected) or tools.resolve() != tools.absolute():
        raise ValueError("Gradle 缓存安装路径或摘要无效")
    target = tools/("gradle-"+expected)
    if target.exists():
        if target.resolve() != target or (target/".complete").read_text("ascii") != expected:
            raise ValueError("现有 Gradle 离线源不完整")
        return target
    with archive.open("rb") as stream:
        if hashlib.file_digest(stream,"sha256").hexdigest() != expected:
            raise ValueError("Gradle 离线依赖包摘要不符")
        stream.seek(0)
        with tempfile.TemporaryDirectory(dir=tools) as tmp, ZipFile(stream) as z:
            new = Path(tmp)/"cache"
            new.mkdir()
            if os.name == "nt":
                # mkdtemp is private on Python 3.13. The installed cache keeps the staged DACL
                # across rename. Grant read access before extracting so every artifact inherits it.
                acl = Path(os.environ["SystemRoot"])/"System32/icacls.exe"
                subprocess.run([str(acl),str(new),"/grant:r","*S-1-5-19:(OI)(CI)RX",
                                "*S-1-5-80-3673863064-3440841933-3797192532-3612331751-2154640038:(OI)(CI)RX"],
                               check=True,capture_output=True)
            for member in z.infolist():
                if not allowed(member.filename):
                    raise ValueError("Gradle 依赖包内存在无效路径")
                dest = new/"modules-2"/member.filename
                dest.parent.mkdir(parents=True,exist_ok=True)
                with z.open(member) as src, dest.open("xb") as out:
                    shutil.copyfileobj(src,out)
            if not (new/"modules-2/files-2.1").is_dir():
                raise ValueError("Gradle 离线包没有模块文件")
            (new/".complete").write_text(expected,"ascii")
            new.rename(target)
    return target
