"""SDK-specific transport operations. Requests are built by the signed worker only."""
import json
import re
import subprocess
import tempfile
from pathlib import Path, PurePosixPath
from urllib.parse import quote, urlsplit

from adapters import file_hash
from build_worker import safe_relative, unpack
from channel_store import DirectoryStore, OssStore, checksum, public_digest
from managed_build import command, pinned


class StaticSite:
    """Immutable or already-identical assets first, then one HTML entry point per channel."""
    def __init__(self, channel, config, artifact):
        self.channel, self.config, self.artifact = channel, config, artifact
        self.urls = config["routes"]
        self.anchor = config["entry"]
        if self.anchor not in self.urls or len(set(self.urls.values())) != len(self.urls):
            raise ValueError("静态站入口缺失或目标重名")
        for src, name in self.urls.items():
            safe_relative(src)
            safe_relative(name)
        self.base = config["public_base"].rstrip("/")+"/"
        url = urlsplit(self.base)
        if url.scheme != "https" or not url.hostname or url.username or url.password or url.query or url.fragment:
            raise ValueError("静态站须配置实际公开 HTTPS 地址")
        self.readback = public_digest

    def store(self, name):
        folder = PurePosixPath(name).parent
        if self.channel == "ecs":
            return DirectoryStore(Path(self.config["directory"])/folder, limit=32 << 20)
        prefix = (PurePosixPath(self.config.get("prefix",""))/folder).as_posix().strip("/")
        return OssStore("" if prefix == "." else prefix, self.config["region"], self.config["bucket"], limit=32 << 20)

    def execute(self, baseline, write):
        with tempfile.TemporaryDirectory() as tmp:
            tree = Path(tmp)
            unpack(self.artifact, tree)
            if set(self.urls) != {p.relative_to(tree).as_posix() for p in tree.rglob("*") if p.is_file()}:
                raise ValueError("静态站路径映射未覆盖候选的全部文件")
            entry = self.urls[self.anchor]
            store = self.store(entry)
            name = PurePosixPath(entry).name
            old = store.read(name)
            marker = file_hash(tree/self.anchor)
            if marker == baseline:
                raise ValueError("静态入口与基线相同，无法区分本次发布")
            if write:
                from release_units import preserve
                preserve(self.artifact,self.channel,old,baseline)
                for src, route in self.urls.items():
                    if src != self.anchor:
                        self.store(route).put_artifact(PurePosixPath(route).name, tree/src)
                        self.verify_file(route, file_hash(tree/src))
                store.replace(name,old,(tree/self.anchor).read_bytes())
                old = store.read(name)
            self.verify_file(entry,checksum(old))
            # Identical HTML alone cannot distinguish an assets-only release. Always check all bytes.
            if checksum(old) == marker:
                for src, route in self.urls.items():
                    self.verify_file(route,file_hash(tree/src))
                return {"sha256":file_hash(self.artifact),"marker":marker,"url":self.base+quote(entry)}
            if checksum(old) == baseline:
                return {"status":"baseline_verified","marker":baseline}
            raise ValueError("静态站入口与候选及原基线均不符")

    def verify_file(self, route, expected):
        if self.readback(self.base+quote(route)) != expected:
            raise ValueError("静态资源公网回读失败")


def check_wechat_login(tool):
    cli = pinned(tool)
    try:
        state = json.loads(command([cli, "islogin"], timeout=45, wechat=True))
    except (OSError, ValueError, subprocess.TimeoutExpired) as exc:
        raise ValueError("无法查询微信开发者工具登录状态，请检查工具的服务端口和 CLI 授权") from exc
    if not isinstance(state, dict) or state.get("login") is not True:
        raise ValueError("请在微信开发者工具登录后重新核对")


def wechat_upload(config, request, artifact, *, size_receipt=False):
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        project = root/"project"
        unpack(artifact,project)
        app = json.loads((project/"project.config.json").read_text("utf8"))
        if app.get("appid") != config["appid"] or app.get("compileType") != "miniprogram":
            raise ValueError("微信上传项目与登记 AppID 不一致")
        # The digest in the upload description lets the read-only connector correlate a lost receipt.
        report=root/"upload-info.json"
        args=[pinned(config["cli"]), "upload", "--project", str(project), "--version", request["version"],
              "--desc", "CT-"+request["snapshot"][:16]+"-"+request["sha256"][:16]]
        if size_receipt:
            args.extend(["--info-output",str(report)])
        command(args, wechat=True)
        if not size_receipt:
            return {}
        total=json.loads(report.read_text("utf-8-sig"))["size"]["total"]
        if type(total) is not int or total<=0:
            raise ValueError("微信开发工具未返回有效的上传包回执")
        return {"upload_bytes":total}


def deploy_function(config, artifact):
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        unpack(artifact,root)
        name = config["function"]
        if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_-]{0,59}",name):
            raise ValueError("无效的云函数名称")
        folder = root/"mp-class-tools/cloudfunctions"/name
        if not folder.is_dir() or not (folder/"package.json").is_file():
            raise ValueError("候选未包含该云函数")
        command([pinned(config["cli"]),"fn","deploy",name,"--dir",str(folder),"-e",config["environment"],
                 "--force","--yes"],cwd=root)
        return {}
