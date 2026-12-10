"""Platform-specific candidate and publication contracts used by the signed lifecycle."""
import json
import re
import tempfile
from pathlib import Path
from adapters import Showcase, file_hash
from build_worker import pack, safe_relative
from channel_store import DirectoryStore, OssStore, checksum, public_digest
from ledger import canonical, digest
from managed_build import AndroidSigner, ContainerBuild, NativeBuild, NATIVE, check_offline_packages, endpoint, git_inputs, pinned
from platform_channels import StaticSite, deploy_function, wechat_upload
from service_channel import ServiceChannel

ECS = "https://tool.furina.fun/android/"
OSS = "https://tool-furina-fun.oss-cn-hongkong.aliyuncs.com/android/"

def hex_digest(value):
    if not isinstance(value, str) or not re.fullmatch(r"[a-f0-9]{64}", value):
        raise ValueError("缺少可信的 SHA-256 摘要或渠道清单基线")
    return value


def preserve(artifact, channel, old, expected):
    if checksum(old) != expected:
        raise ValueError("现有清单与审核基线不一致")
    path = artifact.with_name(artifact.name+"."+channel+".previous")
    if path.exists():
        if file_hash(path) == expected:
            return
        raise ValueError("恢复副本校验失败")
    # The lifecycle runs a single worker. Atomic replace leaves no partial backup after a crash.
    tmp = path.with_suffix(".tmp")
    tmp.write_bytes(old)
    tmp.replace(path)


class Unit:
    def __init__(self, key, config, registered):
        self.key, self.config, self.registered = key, config, registered
        self.id = key+"-managed-v1"
        profile = config.get("build", {})
        self.builder = ContainerBuild(profile) if profile.get("image") else NativeBuild(key, profile)

    def selection(self):
        selection = NATIVE[self.key].copy()
        for repo, paths in selection.items():
            if paths is None:
                selection[repo] = next((s["paths"] for s in self.registered["sources"] if s["repo"] == repo and "paths" in s), None)
                if not selection[repo]:
                    raise ValueError("该本机源目录尚未登记为可复现的 Git 镜像")
        return selection

    def check(self, root, heads):
        if not self.config:
            raise ValueError("尚未配置本单元的受保护构建与渠道环境")
        self.builder.check()
        if self.key in ("windows", "console") and self.config.get("build", {}).get("engine") == "native":
            repo, entry = (("service-console", "ServiceConsole.csproj") if self.key == "console" else
                           ("windows-class-tools", "src/ClassTools.App/ClassTools.App.csproj"))
            feed = Path(self.config["build"]["environment"]["CT_NATIVE_NUGET_SOURCE"])
            check_offline_packages(root/repo, heads[repo], entry, feed)
        return {"inputs": git_inputs(root, heads, self.selection()), "profile": digest(self.config)}

    def verify_source(self, root, snap):
        if self.check(root, snap["heads"]) != snap["tests"]:
            raise ValueError("固定构建输入或工具配置已改变")

    def result(self, path, **extra):
        if not path.stat().st_size:
            raise ValueError("候选产物为空")
        return {"adapter": self.id, "sha256": file_hash(path), "size": path.stat().st_size, **extra}


class Android(Unit):
    def __init__(self, key, config, registered):
        super().__init__(key, config, registered)
        self.signer = AndroidSigner(config.get("sign", {}))
        self.readback = public_digest

    def check(self, root, heads):
        checked = super().check(root, heads)
        self.signer.check()
        checked["package"] = "com.furina.classtools"
        checked["certificate"] = self.config.get("sign",{}).get("certificate","")
        return checked

    def check_draft(self, draft):
        if "ecs" in draft["channels"]:
            DirectoryStore(self.config["ecs_directory"])
        if draft.get("kind") and draft["kind"] not in ("alpha","beta","rc","stable"):
            raise ValueError("Android 更新类型无效")

    def build(self, root, snap, destination):
        self.verify_source(root, snap)
        with tempfile.TemporaryDirectory(dir=destination.parent) as work:
            unsigned = Path(work)/"unsigned.apk"
            self.builder.build(root, snap, unsigned)
            evidence = self.signer.sign(unsigned, destination, snap["draft"])
        return self.result(destination, **evidence)

    def store(self, channel):
        if channel == "ecs":
            return DirectoryStore(self.config["ecs_directory"])
        if channel == "oss":
            return OssStore("android", "oss-cn-hongkong", "tool-furina-fun")
        raise ValueError("未知 Android 渠道")

    def manifest(self, snap, path, channel):
        draft = snap["draft"]
        name = "classtools-{}-vc{}.apk".format(draft["version"], draft["number"])
        # Both historical update readers expect the ECS HTTPS APK, including the OSS mirror.
        data = {"versionName": draft["version"], "versionCode": draft["number"], "apkUrl": ECS+name,
                "notes": draft.get("channel_notes", {}).get(channel, draft["notes"]), "force": False,
                "channel": (draft.get("kind") or (draft["version"].split("-")[1].rstrip("0123456789")
                            if "-" in draft["version"] else "stable")), "sha256": file_hash(path),
                "sizeBytes": path.stat().st_size}
        return name, data, (canonical(data)+"\n").encode()

    def publish(self, root, snap, artifact, channel):
        store = self.store(channel)
        name, data, new = self.manifest(snap, artifact, channel)
        old = store.read("latest.json")
        expected = snap["channel_bases"][channel]
        preserve(artifact, channel, old, expected)
        if int(json.loads(old)["versionCode"]) >= data["versionCode"]:
            raise ValueError("线上内部编号已占用或超前")
        if channel == "oss" and self.readback(data["apkUrl"]) != data["sha256"]:
            raise ValueError("ECS 下载直链尚未提供同一 APK")
        object_name = name + (".bin" if channel == "oss" else "")
        store.put_artifact(object_name, artifact)
        base = OSS if channel == "oss" else ECS
        if self.readback(base+object_name) != data["sha256"]:
            raise ValueError("安装包公网回读不一致")
        store.replace("latest.json", old, new)
        return self.verify_channel(root, snap, artifact, channel, {})

    def verify_channel(self, root, snap, artifact, channel, previous):
        name, data, new = self.manifest(snap, artifact, channel)
        base = OSS if channel == "oss" else ECS
        raw = self.store(channel).read("latest.json")
        observed = checksum(raw)
        if self.readback(base+"latest.json") != observed:
            raise ValueError("渠道源站与公开清单不一致")
        if observed == snap["channel_bases"][channel]:
            old = json.loads(raw)
            url = old.get("apkUrl","")
            if not url.startswith(ECS) or not re.fullmatch(r"classtools-[A-Za-z0-9.-]+-vc[0-9]+\.apk",url[len(ECS):]):
                raise ValueError("旧清单下载地址无法核验")
            old_hash = hex_digest(old.get("sha256"))
            if self.readback(url) != old_hash or (channel=="oss" and self.readback(OSS+url[len(ECS):]+".bin")!=old_hash):
                raise ValueError("旧版安装包与渠道基线不符")
            return {"status":"baseline_verified", "marker":observed}
        if raw != new or self.readback(data["apkUrl"]) != data["sha256"]:
            raise ValueError("Android 渠道清单或 APK 未通过核验")
        if channel == "oss" and self.readback(OSS+name+".bin") != data["sha256"]:
            raise ValueError("OSS 备用文件摘要不匹配")
        return {"sha256":data["sha256"], "url":data["apkUrl"], "marker":observed, "manifest_url":base+"latest.json"}


class Platform(Unit):
    """Native delivery and configured, component-scoped service or platform transports."""
    def selection(self):
        if self.key in NATIVE:
            return super().selection()
        # Files are deliberately enumerated: deployment bundles cannot include new files by accident.
        selection = self.config["files"]
        allowed = {s["repo"] for s in self.registered["sources"]}
        if not selection or set(selection)-allowed:
            raise ValueError("服务组件缺少已登记源码范围")
        for paths in selection.values():
            if not isinstance(paths, list) or not paths:
                raise ValueError("需逐项指定服务或静态资源文件")
            for path in paths:
                safe_relative(path)
                if re.search(r"[*?\[\]]", path) or path.startswith(":"):
                    raise ValueError("组件清单必须使用固定文件名")
        return selection

    def check(self, root, heads):
        if self.key in NATIVE:
            result = super().check(root, heads)
        else:
            if not self.config:
                raise ValueError("尚未配置服务组件或静态文件清单")
            from sources import git
            selection = self.selection()
            for repo, paths in selection.items():
                for path in paths:
                    entry=git(root/repo,"ls-tree","-z",heads[repo],"--",path)
                    if not re.fullmatch(r"100(?:644|755) blob [a-f0-9]+\t"+re.escape(path)+"\x00",entry):
                        raise ValueError("组件清单只接受普通文件")
            result = {"inputs":git_inputs(root, heads, selection), "profile":digest(self.config)}
        if self.key == "harmony":
            for role in ("java", "hap_sign_tool"):
                pinned(self.config["sign"][role])
            for name in ("certificate","provision_sha256"):
                hex_digest(self.config["sign"][name])
        return result

    def check_draft(self, draft):
        routed=set()
        for channel in draft["channels"]:
            conf = self.config.get("channels",{}).get(channel)
            if not conf: raise ValueError(channel+" 渠道尚未配置，需先接入执行环境")
            if self.key == "web":
                site = StaticSite(channel,conf,None)
                files = {repo+"/"+path for repo, paths in self.selection().items() for path in paths}
                if set(site.urls) != files:
                    raise ValueError("静态站文件路由与构建范围不一致")
            elif channel == "delivery":
                DirectoryStore(conf["directory"])
            elif self.manual_platform(channel, conf):
                DirectoryStore(conf["directory"])
                if conf.get("observe"):
                    pinned(conf["observe"])
            elif channel in ("local","ecs") and self.key in ("server","collector"):
                routed.update(ServiceChannel(conf).routes)
            else:
                publisher = "cli" if channel in ("wechat","cloud-functions") else "publish"
                for role in (publisher, "observe"):
                    pinned(conf[role])
                if conf[publisher]["path"] == conf["observe"]["path"]:
                    raise ValueError("平台写入与只读观察须使用独立入口")
                if channel == "cloud-functions":
                    prefix="cloudfunctions/"+conf["function"]+"/"
                    routed.update("mp-class-tools/"+p for p in self.selection().get("mp-class-tools",[]) if p.startswith(prefix))
        if self.key in ("server","collector"):
            files={repo+"/"+path for repo,paths in self.selection().items() for path in paths}
            if routed!=files:
                raise ValueError("所选渠道未覆盖组件的全部交付文件")

    def check_scope(self, root, heads, bases):
        if self.key in NATIVE:
            return
        from sources import git
        files = self.selection()
        for src in self.registered["sources"]:
            repo = src["repo"]
            changed = set(filter(None, git(root/repo, "diff", "--no-renames", "--name-only", "-z",
                bases[repo], heads[repo], "--", *src["paths"]).split("\0")))
            classified = set(files.get(repo, [])) | set(self.config.get("source_only",{}).get(repo,[]))
            deployed = self.config.get("deployed_files",{}).get(repo,{})
            for path in (changed-classified) & deployed.keys():
                if checksum(git(root/repo,"show",heads[repo]+":"+path,binary=True))==deployed[path]:
                    classified.add(path)
            if changed - classified:
                raise ValueError("组件未覆盖此轮变更：" + ", ".join(sorted(changed-classified)[:4]))

    def build(self, root, snap, destination):
        self.verify_source(root, snap)
        with tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
            work = Path(tmp)
            if self.key == "harmony":
                from harmony_sign import sign_app, verify_app
                unsigned = work/"unsigned.app"
                self.builder.build(root, snap, unsigned)
                local_modules = "delivery" in snap["draft"]["channels"]
                sign_app(unsigned,destination,self.config["sign"],local_modules=local_modules)
                return self.result(destination,**verify_app(destination,snap["draft"],self.config["sign"],
                                                           local_modules=local_modules))
            elif self.key in NATIVE:
                self.builder.build(root, snap, destination)
            else:
                content = work/"content"
                content.mkdir()
                from sources import git
                for repo, src in snap["tests"]["inputs"].items():
                    for name in src["paths"]:
                        target = content/repo/safe_relative(name)
                        target.parent.mkdir(parents=True,exist_ok=True)
                        target.write_bytes(git(root/repo,"cat-file","blob",src["sha"]+":"+name,binary=True))
                pack(content, destination)
        return self.result(destination)

    def request(self, snap, artifact, channel):
        return {"project":self.key, "channel":channel, "snapshot":digest(snap), "sha256":file_hash(artifact),
                "version":snap["draft"]["version"], "number":snap["draft"]["number"],
                "baseline":snap["channel_bases"][channel]}

    def manual_platform(self, channel, conf):
        return conf.get("mode") == "manual" and (self.key, channel) in {
            ("mp", "wechat"), ("harmony", "appgallery")}

    def handoff(self, request, artifact, conf, *, write):
        store = DirectoryStore(conf["directory"])
        extension = "app" if self.key == "harmony" else "zip"
        filename = f"{self.key}-{request['version']}-{request['snapshot']}.{extension}"
        if write:
            store.put_artifact(filename, artifact)
        if file_hash(store.path(filename)) != request["sha256"]:
            raise ValueError("平台待提交文件与已确认的候选不一致")
        return {"status":"awaiting_operator", "snapshot":request["snapshot"],
                "sha256":request["sha256"], "file":filename}

    def delivery(self, snap, artifact, channel, write):
        conf = self.config["channels"][channel]
        store = DirectoryStore(conf["directory"])
        request = self.request(snap, artifact, channel)
        extension = "app" if self.key == "harmony" else "zip"
        name = "{}-{}-{}.{}".format(self.key, request["number"], request["sha256"], extension)
        marker = (canonical({k:request[k] for k in ("project","version","number","sha256","snapshot")}
                            | {"file":name})+"\n").encode()
        old = store.read("latest.json")
        if write:
            preserve(artifact, channel, old, request["baseline"])
            store.put_artifact(name, artifact)
            if file_hash(store.path(name)) != request["sha256"]:
                raise ValueError("交付包回读不一致")
            store.replace("latest.json", old, marker)
            old = store.read("latest.json")
        if checksum(old) == request["baseline"]:
            return {"status":"baseline_verified","marker":checksum(old)}
        if old != marker or file_hash(store.path(name)) != request["sha256"]:
            raise ValueError("交付渠道清单与产物不一致")
        return {"sha256":request["sha256"], "marker":checksum(old), "file":name, "url":""}

    def publish(self, root, snap, artifact, channel):
        if self.key == "web":
            return StaticSite(channel,self.config["channels"][channel],artifact).execute(snap["channel_bases"][channel],True)
        if channel == "delivery":
            return self.delivery(snap, artifact, channel, True)
        conf = self.config["channels"][channel]
        request = self.request(snap, artifact, channel)
        if self.manual_platform(channel, conf):
            return self.handoff(request, artifact, conf, write=True)
        if channel in ("local","ecs") and self.key in ("server","collector"):
            return ServiceChannel(conf).publish(request,artifact)
        baseline = self.verify_channel(root,snap,artifact,channel,{})
        if baseline.get("status") != "baseline_verified":
            raise ValueError("现场已有候选、待审或其他版本，请核验渠道")
        if channel == "wechat":
            response = wechat_upload(conf,request,artifact)
        elif channel == "cloud-functions":
            response = deploy_function(conf,artifact)
        else:
            response = endpoint(conf["publish"], {**request,"action":"publish","artifact":str(artifact)})
        if channel=="wechat":
            response={**response,"status":"uploaded","submission_id":request["snapshot"],"sha256":request["sha256"]}
        return self.verify_channel(root, snap, artifact, channel, {"result":response})

    def verify_channel(self, root, snap, artifact, channel, previous):
        if self.key == "web":
            return StaticSite(channel,self.config["channels"][channel],artifact).execute(snap["channel_bases"][channel],False)
        if channel == "delivery":
            return self.delivery(snap, artifact, channel, False)
        conf = self.config["channels"][channel]
        request = self.request(snap, artifact, channel)
        if self.manual_platform(channel, conf):
            handoff = self.handoff(request, artifact, conf, write=False)
            if not conf.get("observe"):
                if conf.get("confirmations"):
                    record = Path(conf["confirmations"])/(request["snapshot"]+".json")
                    if record.is_file():
                        data = json.loads(record.read_text("utf8"))
                        if (any(data.get(k)!=request[k] for k in ("project","channel","snapshot","version","number","sha256")) or
                                data.get("status")!="published" or
                                not re.fullmatch(r"[A-Za-z0-9_.-]{1,120}", str(data.get("platform_record","")))):
                            raise ValueError("平台人工核对回执与本次候选不符")
                        return {"status":"published","sha256":request["sha256"],"marker":digest(data),
                                "evidence":"管理员已从平台正式版本记录核对："+data["platform_record"]}
                return handoff
        if channel in ("local","ecs") and self.key in ("server","collector"):
            return ServiceChannel(conf).readback(request)
        observed = endpoint(conf["observe"], {**request, "action":"observe",
                            "submission_id":previous.get("result",{}).get("submission_id","")})
        if any(observed.get(k) != v for k,v in request.items() if k != "baseline"):
            raise ValueError("平台观察回执与申请的项目、渠道、快照或候选不一致")
        status = observed.get("status")
        if status in ("uploaded","waiting_review","approved") and channel in ("wechat","appgallery","platform") and observed.get("submission_id"):
            return {"status":status,"submission_id":observed["submission_id"],"sha256":request["sha256"]}
        if (status == "baseline_verified" and observed.get("marker") == request["baseline"]
                and observed.get("pending") is False and observed.get("evidence")):
            if self.manual_platform(channel, conf):
                return handoff
            prior=previous.get("result",{})
            if channel=="wechat" and prior.get("status")=="uploaded":
                return {"status":"uploaded","submission_id":prior["submission_id"],"sha256":request["sha256"]}
            return {"status":status,"marker":request["baseline"]}
        if status != "published" or not observed.get("evidence") or observed.get("marker")==request["baseline"]:
            raise ValueError("尚未取得可用版本的平台回执")
        return {"status":status,"sha256":request["sha256"],"marker":hex_digest(observed["marker"]),
                "evidence":observed["evidence"],"url":observed.get("url","")}


def registry(projects, policy):
    enabled = {"showcase":Showcase()}
    for key, project in projects.items():
        if project.get("adapter") == key and key in {*NATIVE, "web","server","collector"}:
            if key=="web" and policy.get("adapters",{}).get(key,{}).get("homepage") is True:
                from web_home_delivery import Homepage
                enabled[key]=Homepage(project,policy["adapters"][key].get("deployed_files"))
                continue
            cls = Android if key == "android" else Platform
            enabled[key] = cls(key, policy.get("adapters",{}).get(key,{}), project)
    from desktop_cloud import DesktopCloud, SUPPORTED
    for key, directory in policy.get("desktop_cloud",{}).items():
        if key in SUPPORTED and key in enabled:
            enabled[key]=DesktopCloud(enabled[key],key,directory)
    return enabled
