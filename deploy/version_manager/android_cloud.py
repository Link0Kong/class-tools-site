"""Use the existing OSS binary mirror and ECS Cloud Assistant from the desktop session."""
import base64
import re
import urllib.request

from adapters import file_hash
from channel_store import OssStore, checksum, public_digest, safe_name
from release_units import Android, ECS, OSS
from web_home_delivery import transports


class RemoteAndroid:
    def __init__(self, ecs, mirror):
        self.ecs, self.mirror = ecs, mirror

    def read(self, name):
        if name!="latest.json":
            raise ValueError("只允许读取 Android 发布清单")
        with urllib.request.urlopen(urllib.request.Request(ECS+name,headers={"Cache-Control":"no-cache"}),timeout=30) as reply:
            raw=reply.read(65537)
        if len(raw)>65536:
            raise ValueError("Android 在线更新清单过大")
        return raw

    def run(self, commands):
        script="#!/bin/bash\nset -euo pipefail\ncd /var/www/tool/android\nexec 9>/var/lock/classtools-android-release.lock\nflock -w 60 9\n"+commands
        status,code,_=self.ecs.run_script(script,timeout=390,wait=450,label="android-confirmed-channel")
        if status!="Success" or str(code)!="0":
            raise ValueError("Android ECS 写入最终状态待回读")

    def put_artifact(self,name,artifact):
        if not re.fullmatch(r"classtools-[a-zA-Z0-9.-]+-vc[0-9]+\.apk",safe_name(name)):
            raise ValueError("无效的 Android 版本化安装包名称")
        self.mirror.put_artifact(name+".bin",artifact)
        sha=file_hash(artifact)
        if public_digest(OSS+name+".bin")!=sha:
            raise ValueError("OSS 中转安装包摘要不符")
        self.run(f"""if test -f '{name}'; then echo '{sha}  {name}' | sha256sum -c --status; exit 0; fi
tmp=$(mktemp .android-apk.XXXXXXXX)
trap 'rm -f -- "$tmp"' EXIT
curl -fsSL --max-time 300 --retry 2 '{OSS}{name}.bin' -o "$tmp"
echo '{sha}  '"$tmp" | sha256sum -c --status
chmod 0644 "$tmp"
mv -T -- "$tmp" '{name}'
""")

    def replace(self,name,old,new):
        if name!="latest.json" or len(new)>65536:
            raise ValueError("Android 清单范围或长度无效")
        expected=checksum(old)
        payload=base64.b64encode(new).decode("ascii")
        self.run(f"""echo '{expected}  latest.json' | sha256sum -c --status
backup=$(mktemp -d /var/www/tool_backup/android.XXXXXXXX)
cp -p latest.json "$backup/latest.json"
tmp=$(mktemp .android-manifest.XXXXXXXX)
trap 'rm -f -- "$tmp"' EXIT
printf '%s' '{payload}' | base64 -d > "$tmp"
echo '{checksum(new)}  '"$tmp" | sha256sum -c --status
chmod 0644 "$tmp"
mv -T -- "$tmp" latest.json
""")


def execute(root,snap,artifact,channel,write):
    with transports(root/"web") as (sync,ecs):
        mirror=OssStore("android",sync.REGION,sync.BUCKET,identity=sync.load_creds())
        local=RemoteAndroid(ecs,mirror)
        unit=Android("android",{}, {})
        unit.store=lambda selected: {"ecs":local,"oss":mirror}[selected]
        return (unit.publish(root,snap,artifact,channel) if write else
                unit.verify_channel(root,snap,artifact,channel,{}))


def publish(root,snap,artifact,channel):
    return execute(root,snap,artifact,channel,True)


def verify_channel(root,snap,artifact,channel,previous):
    return execute(root,snap,artifact,channel,False)
