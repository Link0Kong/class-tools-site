"""Activate an allowlisted service tree on a managed volume and verify the running service."""
import json
import os
import re
import tempfile
from pathlib import Path
from adapters import file_hash
from build_worker import safe_relative, unpack
from channel_store import checksum
from ledger import canonical, uid
from managed_build import endpoint, pinned


class ServiceChannel:
    def __init__(self, config):
        self.config = config
        self.root = Path(config["directory"])
        if not self.root.is_absolute() or not self.root.is_dir():
            raise ValueError("本机或 ECS 服务发布卷未配置")
        self.versions = self.root/"versions"
        self.file_pointer = config.get("pointer_mode") == "file"
        self.pointer = self.root/("current.id" if self.file_pointer else "current")
        self.routes = config["routes"]
        if not self.routes or len(set(self.routes.values())) != len(self.routes):
            raise ValueError("服务组件路径不完整或冲突")
        for name, target in self.routes.items():
            safe_relative(name)
            safe_relative(target)
            if target.casefold() == "release.json":
                raise ValueError("服务组件占用了版本回执路径")
        for role in ("reload","observe"):
            pinned(config[role])

    def current(self):
        if self.file_pointer:
            ident = self.pointer.read_text("ascii").strip()
            if not re.fullmatch(r"[A-Za-z0-9_-]{1,80}",ident):
                raise ValueError("服务版本指针无效")
            live = (self.versions/ident).resolve(strict=True)
        else:
            if not self.pointer.is_symlink():
                raise ValueError("服务未采用已配置的原子版本目录")
            live = self.pointer.resolve(strict=True)
        if live.parent != self.versions.resolve():
            raise ValueError("当前服务指向未知目录")
        raw = (live/"release.json").read_bytes()
        return live, raw

    def readback(self, request):
        live, raw = self.current()
        marker = checksum(raw)
        record = json.loads(raw)
        if {p.relative_to(live).as_posix() for p in live.rglob("*") if p.is_file()} != set(record["files"])|{"release.json"}:
            raise ValueError("服务目录与已登记文件清单不一致")
        for target, expected in record["files"].items():
            path = live/safe_relative(target)
            if not path.resolve().is_relative_to(live) or file_hash(path) != expected:
                raise ValueError("已激活目录中的组件与回执不符")
        # The independently provisioned health reader inspects the running service.
        # It must measure the loaded build (or its process directory) and a functional health probe.
        observed = endpoint(self.config["observe"], {**request,"action":"health"})
        if (observed.get("healthy") is not True or observed.get("marker") != marker or
                not observed.get("evidence") or observed.get("channel") != request["channel"] or
                observed.get("project") != request["project"]):
            raise ValueError("运行中的服务尚未确认该版本")
        if marker == request["baseline"]:
            return {"status":"baseline_verified","marker":marker}
        if any(record.get(k)!=request[k] for k in ("project","channel","sha256","snapshot","number","version")):
            raise ValueError("运行版本与候选不匹配")
        return {"sha256":request["sha256"],"marker":marker,"url":"","evidence":observed["evidence"]}

    def publish(self, request, artifact):
        from release_units import preserve
        if self.readback(request).get("status") != "baseline_verified":
            raise ValueError("服务已离开审核基线")
        previous, raw = self.current()
        preserve(artifact,request["channel"],raw,request["baseline"])
        fixed = self.versions/request["snapshot"]
        with tempfile.TemporaryDirectory(dir=self.versions) as tmp:
            stage = Path(tmp)
            unpack(artifact,stage/"inputs")
            release = stage/"release"
            release.mkdir()
            files = {}
            for source, target in self.routes.items():
                path = release/target
                path.parent.mkdir(parents=True,exist_ok=True)
                (stage/"inputs"/source).replace(path)
                files[target] = file_hash(path)
            receipt = canonical({**{k:request[k] for k in ("project","channel","sha256","snapshot","number","version")},
                                 "previous":previous.name,"files":files}).encode()
            (release/"release.json").write_bytes(receipt)
            if fixed.exists():
                if (fixed/"release.json").read_bytes()!=receipt or any(file_hash(fixed/f)!=h for f,h in files.items()):
                    raise ValueError("已有同名服务版本内容冲突")
            else:
                release.rename(fixed)
        if self.current() != (previous, raw):
            raise ValueError("服务目录在切换前已变化")
        staged_link = self.root/(".current-"+uid())
        try:
            if self.file_pointer:
                staged_link.write_text(fixed.name,encoding="ascii")
            else:
                staged_link.symlink_to(Path("versions")/fixed.name,target_is_directory=True)
            os.replace(staged_link,self.pointer)
        finally:
            staged_link.unlink(missing_ok=True)
        endpoint(self.config["reload"],{**request,"action":"reload"})
        return self.readback(request)
