"""Materialize only reviewed Git objects and run toolchains outside the executor identity."""
import json
import os
import posixpath
import re
import shutil
import subprocess
import tempfile
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from adapters import file_hash
from apk_entries import verify_app_entrypoints
from build_worker import safe_relative
from ledger import canonical
from sources import SHA, git

NATIVE = {
    "android": {"android-class-tools": ["."], "web": []},
    "harmony": {"harmony-class-tools": ["."]},
    "windows": {"windows-class-tools": [".", ":(exclude)service-console"]},
    "mp": {"mp-class-tools": [".", ":(exclude)cloudfunctions", ":(exclude)tests", ":(exclude)ai", ":(exclude)agent",
                               ":(exclude)docs", ":(exclude).github"]},
    "console": {"service-console": None, "windows-class-tools": None,
                "web": ["deploy/version_manager"]},
}


def pinned(config):
    path = Path(config["path"])
    if not path.is_absolute() or not re.fullmatch(r"[0-9a-f]{64}", config["sha256"]) or file_hash(path) != config["sha256"]:
        raise ValueError("受保护工具与登记摘要不一致")
    return str(path)


def command(args, *, data=None, timeout=1800, cwd=None, wechat=False):
    # No inherited cloud/signing environment or output from untrusted tool logs.
    env = {k: os.environ[k] for k in ("SystemRoot", "WINDIR", "TEMP", "TMP", "PATH", "USERPROFILE", "HOME",
                                        "ProgramData", "LOCALAPPDATA", "APPDATA", "DOCKER_CONFIG") if k in os.environ}
    if wechat:
        for key in ("COMSPEC", "PATHEXT", "WECHAT_DEVTOOLS_CLI_TOKEN"):
            if key in os.environ:
                env[key] = os.environ[key]
    proc = subprocess.run(args, input=data or b"", capture_output=True, env=env, cwd=cwd, timeout=timeout)
    if proc.returncode:
        raise ValueError("受保护工具执行失败，退出码 " + str(proc.returncode))
    return proc.stdout


def git_inputs(root, heads, selection):
    result = {}
    for repo, paths in selection.items():
        sha = heads[repo]
        if not SHA.fullmatch(sha) or git(root/repo, "rev-parse", sha+"^{commit}") != sha:
            raise ValueError("需要固定 Git 提交")
        if not paths:
            continue
        result[repo] = {"sha": sha, "paths": paths, "tree": git(root/repo, "rev-parse", sha+"^{tree}")}
    if not result:
        raise ValueError("未选择可复现构建输入")
    return result


def export_inputs(root, inputs, folder):
    for repo, src in inputs.items():
        safe_relative(repo)
        path = folder/(repo+".zip")
        git(root/repo, "archive", "--format=zip", "--output="+str(path.resolve()), src["sha"], "--", *src["paths"])
        with zipfile.ZipFile(path) as z:
            if not any(not i.is_dir() for i in z.infolist()):
                raise ValueError("配置的源码范围为空")


def check_offline_packages(repo, commit, entry, feed):
    pending, seen, missing = [entry], set(), set()
    while pending:
        path = pending.pop()
        if path in seen:
            continue
        seen.add(path)
        project = ET.fromstring(git(repo, "show", commit+":"+path, binary=True))
        for ref in project.iter("ProjectReference"):
            name = ref.get("Include", "").replace("\\", "/")
            if not name or "$" in name or "*" in name:
                continue
            rel = posixpath.normpath(posixpath.join(posixpath.dirname(path), name))
            safe_relative(rel)
            pending.append(rel)
        for ref in project.iter("PackageReference"):
            name, version = ref.get("Include", ""), ref.get("Version") or ref.findtext("Version", "")
            if not all(re.fullmatch(r"[\w.-]+", part) for part in (name, version)):
                continue
            file = f"{name}.{version}.nupkg".lower()
            if not (feed/file).is_file() and not (feed/name.lower()/version.lower()/file).is_file():
                missing.add(f"{name} {version}")
    if missing:
        raise ValueError("已配置的 NuGet 离线源缺少 " + "、".join(sorted(missing)))


class NativeBuild:
    """Export reviewed objects once. Only the ordinary build identity executes project code."""
    def __init__(self, project, config):
        self.project, self.config = project, config

    def check(self):
        if self.project != "mp":
            from native_build import check_profile
            check_profile(self.project, self.config)

    def build(self, root, snapshot, destination):
        from build_worker import native, unpack
        from native_build import run_job
        self.check()
        inputs = snapshot["tests"]["inputs"]
        draft = {k: snapshot["draft"][k] for k in ("version", "number")}
        if self.project == "mp":
            # The mini program candidate is a deterministic ZIP. This recipe executes no repository code.
            with tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
                work = Path(tmp)
                export_inputs(root, inputs, work)
                unpack(work/"mp-class-tools.zip", work/"mp-class-tools")
                native("mp", work, destination, draft)
            return
        run_job(self.project, self.config, root, inputs, draft, destination)


class ContainerBuild:
    """Compatibility for an explicitly pinned, already commissioned offline image."""
    def __init__(self, config):
        self.config = config

    def check(self):
        pinned(self.config["docker"])
        if not re.fullmatch(r"(?:[\w./:-]+@)?sha256:[a-f0-9]{64}", self.config["image"]):
            raise ValueError("需按摘要锁定离线 SDK 镜像")

    def build(self, root, snapshot, destination):
        self.check()
        with tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
            work = Path(tmp)
            source, output = work/"input", work/"out"
            source.mkdir()
            output.mkdir()
            inputs = snapshot["tests"]["inputs"]
            export_inputs(root, inputs, source)
            spec = {"project": snapshot["project"], "repos": list(inputs),
                    "draft": {k: snapshot["draft"][k] for k in ("version","number")}}
            if snapshot["project"] == "android":
                client_files = self.config.get("client_files", {})
                allowed = {"oppo.properties","honor.properties","vivo.properties"}
                if set(client_files) - allowed:
                    raise ValueError("未知的 Android 客户端 SDK 配置")
                spec["client_files"] = sorted(client_files)
                for name, ref in client_files.items():
                    shutil.copyfile(pinned(ref),source/name)
                    if file_hash(source/name)!=ref["sha256"]:
                        raise ValueError("复制期间客户端 SDK 配置发生变化")
            (source/"build.json").write_text(canonical(spec), encoding="utf8")
            shutil.copyfile(Path(__file__).with_name("build_worker.py"), source/"recipe.py")
            win = self.config.get("os") == "windows"
            prefix = "C:/" if win else "/"
            args = [pinned(self.config["docker"]), "run", "--rm", "--pull=never", "--network=none"]
            if not win:
                args += ["--cap-drop=ALL", "--security-opt=no-new-privileges"]
            args += ["--mount", f"type=bind,source={source},target={prefix}input,readonly",
                     "--mount", f"type=bind,source={output},target={prefix}out",
                     "--entrypoint", "python" if win else "python3", self.config["image"],
                     "-I", prefix+"input/recipe.py", prefix+"input", prefix+"out"]
            command(args)
            produced = output/"candidate"
            if not produced.is_file() or produced.is_symlink() or produced.resolve().parent != output.resolve() or not produced.stat().st_size:
                raise ValueError("隔离构建未产生有效候选")
            with produced.open("rb") as stream, destination.open("xb") as out:
                shutil.copyfileobj(stream, out)


class AndroidSigner:
    def __init__(self, config):
        self.config = config

    def check(self):
        for name in ("java","apksigner","aapt","zipalign"):
            pinned(self.config[name])
        if not re.fullmatch("[a-f0-9]{64}", self.config["certificate"]):
            raise ValueError("需要固定 Android 发行证书指纹")
        if "signing_properties" in self.config:
            for name in ("signing_properties","keystore"):
                path=Path(self.config[name])
                if not path.is_absolute() or not path.is_file():
                    raise ValueError("Android 原有签名配置不可用")

    def sign(self, unsigned, signed, draft):
        self.check()
        c = self.config
        verify_app_entrypoints(unsigned)
        with tempfile.TemporaryDirectory(dir=unsigned.parent) as tmp:
            aligned = Path(tmp)/"aligned.apk"
            candidate = Path(tmp)/"verified.apk"
            command([pinned(c["zipalign"]), "-P", "16", "-f", "4", str(unsigned), str(aligned)])
            signer = [pinned(c["java"]), "-jar", pinned(c["apksigner"])]
            output_args=["--v4-signing-enabled","false","--out",str(candidate),str(aligned)]
            if "signing_properties" in c:
                # The JDK reads the project's existing Properties directly. Passwords never enter
                # the process command line, an additional file, the build account or the ledger.
                launcher=Path(tmp)/"ClassToolsApkSigner.java"
                launcher.write_text("""import java.nio.file.*;
import java.io.*;
import java.util.*;
import com.android.apksigner.ApkSignerTool;
class ClassToolsApkSigner {
    public static void main(String[] args) throws Exception {
        Properties signing = new Properties();
        try (InputStream in = Files.newInputStream(Path.of(args[0]))) { signing.load(in); }
        List<String> options = new ArrayList<>(List.of("sign", "--ks", args[1], "--ks-key-alias",
            Objects.requireNonNull(signing.getProperty("keyAlias")), "--ks-pass",
            "pass:"+Objects.requireNonNull(signing.getProperty("storePassword")), "--key-pass",
            "pass:"+Objects.requireNonNull(signing.getProperty("keyPassword"))));
        options.addAll(Arrays.asList(args).subList(2,args.length));
        ApkSignerTool.main(options.toArray(new String[0]));
    }
}
""",encoding="utf8")
                command([pinned(c["java"]),"-cp",pinned(c["apksigner"]),str(launcher),
                         c["signing_properties"],c["keystore"],*output_args])
            else:
                key_args = []
                if c.get("key_password_file") and Path(c["key_password_file"]).resolve() != Path(c["store_password_file"]).resolve():
                    key_args = ["--key-pass", "file:"+c["key_password_file"]]
                command(signer + ["sign", "--ks", c["keystore"], "--ks-key-alias", c["alias"],
                                  "--ks-pass", "file:"+c["store_password_file"], *key_args,*output_args])
            evidence = command(signer + ["verify", "--verbose", "--print-certs", str(candidate)]).decode("utf8", "replace")
            certs = re.findall(r"^(?:Signer #\d+|V[\d.]+ Signer:) certificate SHA-256 digest: ([0-9a-fA-F]{64})\s*$", evidence, re.M)
            if (not re.search(r"(?m)^Number of signers: 1\s*$", evidence) or
                    {value.lower() for value in certs} != {c["certificate"]} or
                    not re.search(r"(?m)^Verified using v[23] scheme [^\n]*: true\s*$", evidence)):
                raise ValueError("APK 发行签名证书不匹配")
            badging = command([pinned(c["aapt"]), "dump", "badging", str(candidate)]).decode("utf8", "replace")
            package = re.search(r"^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'", badging, re.M)
            if not package or package.groups() != ("com.furina.classtools", str(draft["number"]), draft["version"]):
                raise ValueError("APK 包名、版本名或内部编号与审核不符")
            if "application-debuggable" in badging.splitlines():
                raise ValueError("APK 启用了调试")
            candidate.replace(signed)
            return {"certificate": self.config["certificate"], "package": package[1],
                    "version": package[3], "number": int(package[2])}


def endpoint(config, payload):
    """A hash-pinned platform connector. JSON on stdin, JSON receipt on stdout."""
    raw = command([pinned(config)], data=canonical(payload).encode())
    if len(raw) > 65536:
        raise ValueError("供应商回执过大")
    result = json.loads(raw)
    if not isinstance(result, dict):
        raise ValueError("供应商回执无效")
    return result
