# -*- coding: utf-8 -*-
"""Android 版本发布：自动上传 APK + latest.json 到更新渠道（ECS 主 + OSS 备）。

2026-11-19 用户要求：安卓所有版本发布都要自动上传更新渠道。
2026-11-24 迁移：`apkUrl` 改为 **ECS 正式域名直链**（`.apk` 后缀，客户端 DownloadManager
可直接识别安装；香港 OSS 实测握手 1–5s、~49KB/s，6.1MB 包要 2 分钟，ECS 实测 0.8s/7.4MB/s）。
OSS 仍保留同字节 `.bin` 作为归档/兜底，但不再出现在 latest.json 里。
本脚本是唯一发布入口，供 android-class-tools 的 `assembleRelease` finalizer 调用：
  1) 计算 APK SHA-256 / 大小，生成 latest.json（版本号、更新说明、sha256、sizeBytes）；
  2) 上传 OSS `android/<file>.bin`（归档兜底，不对外引用）；
  3) 通过 ECS 云助手从 OSS 拉取并落到 `/var/www/tool/android/<file>.apk`（对外下载源）；
  4) 上传 `android/latest.json` 到 OSS 与 ECS（先 APK 后 JSON，避免客户端拿到 404 URL）；
  5) 验证 ECS JSON / ECS APK / OSS JSON 均 200 且 sha 一致；写回 web/android/latest.json。

用法（在 web 目录下）：
  python deploy\\android_release.py --apk <path> --version-name 1.0.0-beta8 --version-code 91
  python deploy\\android_release.py ... --dry-run
  python deploy\\android_release.py ... --force        # 同版本同 sha 也重传
凭据：复用 deploy/sync_tools.py::load_creds()（creds.env / 环境变量），不打印凭据。
"""
import argparse
import base64
import hashlib
import json
import os
import re
import struct
import sys
import time
import urllib.request
import zipfile
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(HERE)
sys.path.insert(0, HERE)

import sync_tools  # noqa: E402
import ecs_site  # noqa: E402

ANDROID_DIR = os.path.join(WEB, "android")
OSS_BASE = "https://tool-furina-fun.oss-cn-hongkong.aliyuncs.com"
ECS_PUBLIC = "https://tool.furina.fun"   # 正式域名（备案 + HTTPS 已就绪）
ECS_ANDROID = "/var/www/tool/android"


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def dex_class_names(dex):
    """Read defined class descriptors. A DEX may also reference classes it does not define."""
    string_ids = struct.unpack_from("<I", dex, 60)[0]
    type_ids = struct.unpack_from("<I", dex, 68)[0]
    class_count, class_defs = struct.unpack_from("<II", dex, 96)
    for index in range(class_count):
        type_index = struct.unpack_from("<I", dex, class_defs + index * 32)[0]
        string_index = struct.unpack_from("<I", dex, type_ids + type_index * 4)[0]
        offset = struct.unpack_from("<I", dex, string_ids + string_index * 4)[0]
        # Modified UTF-8 strings start with the UTF-16 length encoded as ULEB128.
        while dex[offset] & 0x80:
            offset += 1
        start = offset + 1
        yield dex[start:dex.index(b"\x00", start)]


def verify_app_entrypoints(apk):
    required = {b"Lcom/furina/classtools/ClassToolsApp;", b"Lcom/furina/classtools/MainActivity;"}
    try:
        with zipfile.ZipFile(apk) as archive:
            for name in archive.namelist():
                if re.fullmatch(r"classes(?:[0-9]+)?\.dex", name):
                    required.difference_update(dex_class_names(archive.read(name)))
    except (zipfile.BadZipFile, struct.error, IndexError, ValueError) as exc:
        raise SystemExit("无法解析 APK 中的 DEX：%s" % exc)
    if required:
        raise SystemExit("APK 缺少应用入口类，已中止发布：" + ", ".join(sorted(s.decode() for s in required)))


def safe_name(version_name):
    s = "".join(c if (c.isalnum() or c in "._-") else "-" for c in str(version_name))
    return s.strip("-") or "release"


def oss_bucket():
    import oss2
    ak, sk = sync_tools.load_creds()
    return oss2.Bucket(oss2.Auth(ak, sk), "https://oss-cn-hongkong.aliyuncs.com", "tool-furina-fun")


def http_code(url, method="GET", timeout=30):
    req = urllib.request.Request(url, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read() if method == "GET" else b""
    except Exception as e:  # noqa: BLE001
        return 0, str(e).encode("utf-8", "replace")


def main(argv=None):
    ap = argparse.ArgumentParser(description="发布 Android 版本到更新渠道（ECS + OSS）")
    ap.add_argument("--apk", required=True, help="release APK 路径")
    ap.add_argument("--version-name", required=True)
    ap.add_argument("--version-code", required=True, type=int)
    ap.add_argument("--notes", default="")
    ap.add_argument("--channel", default="beta")
    ap.add_argument("--force", action="store_true", help="同版本同 sha 也重传")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--skip-oss", action="store_true", help="只发 ECS（不推荐）")
    ap.add_argument("--skip-ecs", action="store_true", help="只发 OSS（不推荐）")
    args = ap.parse_args(argv)
    if not args.dry_run:
        from release_gate import deny
        deny("android_release")

    apk = os.path.abspath(args.apk)
    if not os.path.isfile(apk):
        raise SystemExit("APK 不存在：%s" % apk)
    verify_app_entrypoints(apk)
    digest = sha256(apk)
    size = os.path.getsize(apk)
    fname = "classtools-%s-vc%d.apk" % (safe_name(args.version_name), args.version_code)
    oss_name = fname + ".bin"
    notes = args.notes.strip() or ("%s（测试版本）" % args.version_name)
    payload = {
        "versionCode": int(args.version_code),
        "versionName": str(args.version_name),
        "apkUrl": "%s/android/%s" % (ECS_PUBLIC, fname),
        "notes": notes,
        "force": False,
        "channel": str(args.channel or "beta"),
        "sha256": digest,
        "sizeBytes": size,
    }
    raw = (json.dumps(payload, ensure_ascii=False, indent=2) + "\n").encode("utf-8")

    print("== Android 更新渠道发布 ==")
    print("  APK      : %s" % apk)
    print("  version  : %s / vc%s" % (args.version_name, args.version_code))
    print("  size/sha : %d B / %s" % (size, digest))
    print("  APK URL  : %s" % payload["apkUrl"])
    if args.dry_run:
        print("  [dry-run] 不上传")
        return 0

    # 幂等：同一 versionCode + sha 已经是渠道当前版本时不再重传（--force 可覆盖）。
    old = None
    try:
        with open(os.path.join(ANDROID_DIR, "latest.json"), encoding="utf-8") as f:
            old = json.load(f)
    except Exception:  # noqa: BLE001
        old = None
    if not args.force and old and int(old.get("versionCode") or 0) == int(args.version_code):
        if str(old.get("sha256") or "") == digest:
            print("  渠道已是该版本与该 sha，跳过上传（--force 可重传）")
        else:
            # 同 versionCode 但构建产物不同：不允许静默覆盖渠道；发新版本必须 bump versionCode。
            print("  渠道已有同 versionCode（%s）但 sha 不同；请 bump versionCode 后再发布（--force 可强制覆盖）"
                  % args.version_code)
        return 0

    os.makedirs(ANDROID_DIR, exist_ok=True)
    local_apk = os.path.join(ANDROID_DIR, fname)
    local_bin = os.path.join(ANDROID_DIR, oss_name)
    # 本地留档（同字节；发布脚本自身不依赖这两份文件）
    import shutil
    # Windows 上把文件 copy 到自身会 PermissionError（WinError 32）；发布已归档的 APK 时
    # `--apk` 往往就是 `android/<file>.apk` 本身，这里跳过自拷贝。
    if os.path.abspath(apk) != os.path.abspath(local_apk):
        shutil.copy2(apk, local_apk)
    if os.path.abspath(apk) != os.path.abspath(local_bin):
        shutil.copy2(apk, local_bin)
    # 1) 先暂存归档。两个清单均指向 ECS，必须等正式下载地址可用才能切换。
    if not args.skip_oss:
        b = oss_bucket()
        b.put_object_from_file("android/" + oss_name, apk, headers={
            "Content-Type": "application/octet-stream", "Cache-Control": "no-cache"})
        print("  OSS 归档上传完成：android/%s" % oss_name)

    # 2) ECS 在目标目录内校验并原子安装 APK，失败保留旧的可下载文件。
    if not args.skip_ecs:
        script = "\n".join([
            "set -euo pipefail",
            "mkdir -p %s" % ECS_ANDROID,
            'TMP=$(mktemp "%s/.apk.XXXXXX")' % ECS_ANDROID,
            'cleanup(){ rm -f "$TMP"; }',
            "trap cleanup EXIT",
            'curl -fsSL --retry 3 --retry-delay 2 --max-time 300 -o "$TMP" "%s/android/%s"' % (OSS_BASE, oss_name),
            'echo "%s  $TMP" | sha256sum -c -' % digest,
            'chmod 0644 "$TMP"',
            'mv -f "$TMP" "%s/%s"' % (ECS_ANDROID, fname),
        ]) + "\n"
        status, code, out = ecs_site.run_script(script, timeout=360, wait=480, label="android-release")
        print(out.strip()[-1200:])
        if status != "Success" or str(code) not in ("0", "None"):
            raise SystemExit("ECS 更新渠道发布失败：status=%s exit=%s" % (status, code))

    code, body = http_code(payload["apkUrl"], timeout=120)
    if code != 200 or len(body) != size or hashlib.sha256(body).hexdigest() != digest:
        raise SystemExit("ECS 公网 APK 校验失败，保留原渠道清单：HTTP %s" % code)
    if not args.skip_ecs:
        b64_json = base64.b64encode(raw).decode("ascii")
        script = "\n".join([
            "set -euo pipefail",
            'TMP=$(mktemp "%s/.latest.XXXXXX")' % ECS_ANDROID,
            '''trap 'rm -f "$TMP"' EXIT''',
            'echo "%s" | base64 -d > "$TMP"' % b64_json,
            'chmod 0644 "$TMP"',
            'mv -f "$TMP" "%s/latest.json"' % ECS_ANDROID,
            'echo "ECS_ANDROID_OK %s %s"' % (fname, digest),
        ]) + "\n"
        status, code, out = ecs_site.run_script(script, timeout=60, wait=120, label="android-manifest")
        print(out.strip()[-1200:])
        if status != "Success" or str(code) not in ("0", "None"):
            raise SystemExit("ECS 清单切换失败：status=%s exit=%s" % (status, code))
    if not args.skip_oss:
        b.put_object("android/latest.json", raw, headers={
            "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache"})
        print("  OSS 清单上传完成：android/latest.json")

    # 3) 公网验证（ECS 主 + OSS 归档）
    checks = [
        ("ECS latest.json", ECS_PUBLIC + "/android/latest.json", "GET"),
        ("ECS APK", ECS_PUBLIC + "/android/" + fname, "HEAD"),
        ("OSS latest.json", OSS_BASE + "/android/latest.json", "GET"),
        ("OSS APK.bin", OSS_BASE + "/android/" + oss_name, "HEAD"),
    ]
    for label, url, method in checks:
        code, body = http_code(url, method)
        print("  %-16s HTTP %s  %s" % (label, code, url))
        if code != 200:
            raise SystemExit("验证失败：%s HTTP %s" % (label, code))
        if method == "GET" and "latest.json" in url:
            remote = json.loads(body.decode("utf-8"))
            if remote != payload:
                raise SystemExit("验证失败：%s 内容与发布不一致" % label)

    # 只有公网双通道都验证通过后才写本地 latest.json（失败时下次不会被幂等跳过）
    with open(os.path.join(ANDROID_DIR, "latest.json"), "wb") as f:
        f.write(raw)

    print("== 发布完成：%s / vc%s / %s ==" % (args.version_name, args.version_code, digest))
    print("  客户端主入口：%s/android/latest.json" % ECS_PUBLIC)
    print("  客户端下载源：%s/android/%s" % (ECS_PUBLIC, fname))
    print("  OSS 归档    ：%s/android/%s.bin" % (OSS_BASE, fname))
    return 0


if __name__ == "__main__":
    sys.exit(main())
