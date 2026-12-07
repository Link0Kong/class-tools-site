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
  5) 验证 ECS JSON / ECS APK / OSS JSON 均 200 且 sha 一致；写回 web/android/latest.json；
  6) ECS APK 保留策略（2026-11-30 perf-audit cloud-20/23）：保留 latest.json 当前版本 +
     最近 N 个回滚版本（`--keep-apk`，默认 3），只列出将删除清单（dry-run）；
     显式 `--prune-apply` 才真正删除，删除前在 ECS 保存删除清单。

本机不再写 `web/android/*.apk.bin`（OSS 归档直接由 APK 上传；避免本机 637MB 双份，见 cloud-23）。

用法（在 web 目录下）：
  python deploy\\android_release.py --apk <path> --version-name 1.0.0-beta8 --version-code 91
  python deploy\\android_release.py ... --dry-run
  python deploy\\android_release.py ... --force        # 同版本同 sha 也重传
  python deploy\\android_release.py ... --prune-apply  # 发布成功后真正删除旧 APK（默认只列清单）
  python deploy\\android_release.py prune --keep 3 [--apply]   # 单独执行 ECS APK prune（默认 dry-run 列清单）
  python deploy\\android_release.py prune --print-script       # 只打印远端脚本，不连 ECS
  python deploy\\android_release.py lifecycle --days 90        # 打印 OSS lifecycle 建议（不执行）
凭据：复用 deploy/sync_tools.py::load_creds()（creds.env / 环境变量），不打印凭据。
"""
import argparse
import base64
import hashlib
import json
import os
import re
import sys
import time
import urllib.request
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
DEFAULT_KEEP_APK = 3                     # latest 之外保留的回滚版本数（perf-audit cloud-20）
APK_BACKUP_ROOT = "/var/www/tool_backup"  # prune 前把删除清单（非 APK 本体）落盘

# 2026-11-30 perf-audit cloud-20/23：ECS /android 只保留当前版本 + N 个回滚版本。
# 脚本在 ECS 上执行（只读列清单 / apply 才删除）；默认 dry-run，删除前保存清单便于审计。
PRUNE_SCRIPT = r"""#!/bin/bash
set -uo pipefail
export LC_ALL=C
DIR="__DIR__"
KEEP="__KEEP__"
CURRENT="__CURRENT__"
APPLY="__APPLY__"
BK="__BK__"
mkdir -p "$BK" 2>/dev/null || true
df -h / | tail -2
du -sh "$DIR" 2>/dev/null || true
python3 - "$DIR" "$KEEP" "$CURRENT" "$APPLY" "$BK" <<'PRUNE_PY'
import os
import sys

directory, keep, current, apply_flag, backup_root = sys.argv[1:6]
keep = max(1, int(keep))
files = []
for name in os.listdir(directory):
    path = os.path.join(directory, name)
    if name.endswith(".apk") and os.path.isfile(path):
        files.append(path)
files.sort(key=lambda p: os.path.getmtime(p), reverse=True)
keep_set = set(files[:keep])
if current:
    current_path = os.path.join(directory, current)
    if os.path.isfile(current_path):
        keep_set.add(current_path)
    else:
        print("WARN 当前版本文件缺失：%s" % current)
print("apk_total=%d keep=%d delete=%d keep_versions=%s"
      % (len(files), len(keep_set), len(files) - len(keep_set),
         ",".join(os.path.basename(p) for p in files if p in keep_set)))
total = sum(os.path.getsize(p) for p in files)
free_bytes = sum(os.path.getsize(p) for p in files if p not in keep_set)
for path in files:
    if path not in keep_set:
        print("DELETE_APK %s %d" % (os.path.basename(path), os.path.getsize(path)))
print("apk_bytes_total=%d apk_bytes_delete=%d" % (total, free_bytes))
if apply_flag != "1":
    print("PRUNE_DRY_RUN 未删除（确认后加 --apply / --prune-apply）")
    sys.exit(0)
if not files:
    print("PRUNE_NOOP")
    sys.exit(0)
deleted = [p for p in files if p not in keep_set]
os.makedirs(backup_root, exist_ok=True)
manifest = os.path.join(backup_root, "deleted-apks.txt")
with open(manifest, "a", encoding="utf-8") as handle:
    for path in deleted:
        handle.write("%s %d\n" % (os.path.basename(path), os.path.getsize(path)))
for path in deleted:
    os.unlink(path)
print("PRUNE_DELETED=%d freed_bytes=%d manifest=%s" % (len(deleted), free_bytes, manifest))
print("PRUNE_APPLIED")
PRUNE_PY
echo "=== 剩余 APK ==="
ls -lath "$DIR"/*.apk 2>/dev/null | head -8 || true
echo "=== latest.json ==="
cat "$DIR/latest.json" 2>/dev/null | head -c 400; echo
echo PRUNE_DONE
"""


def build_prune_script(keep=DEFAULT_KEEP_APK, current="", apply=False, backup_root=APK_BACKUP_ROOT):
    """生成 ECS APK prune 脚本（纯字符串，不连网；apply=False 时只列清单）。"""
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    return (PRUNE_SCRIPT.replace("__DIR__", ECS_ANDROID)
            .replace("__KEEP__", str(max(1, int(keep))))
            .replace("__CURRENT__", current or "")
            .replace("__APPLY__", "1" if apply else "0")
            .replace("__BK__", backup_root + "/apk-prune-" + stamp))


def prune_apks(keep=DEFAULT_KEEP_APK, current="", apply=False, print_script=False):
    """执行 ECS APK prune。默认只读列清单（dry-run）；apply=True 才删除。"""
    script = build_prune_script(keep, current, apply)
    if print_script:
        print(script)
        return 0
    status, code, out = ecs_site.run_script(script, timeout=180, wait=300, label="android-prune")
    print(out.strip()[-4000:])
    if status != "Success" or str(code) not in ("0", "None"):
        print("[prune] 远端执行失败：status=%s exit=%s" % (status, code))
        return 1
    if apply:
        print("[prune] 已删除旧 APK；回滚方式：OSS `android/*.bin` 归档重新下发到 ECS"
              "（python deploy\\android_release.py --apk <已归档 APK> ... 会重传当前版本）。")
    else:
        print("[prune] 以上为 dry-run 清单，未删除；确认后加 --prune-apply（发布）或 --apply（prune 子命令）。")
    return 0


def lifecycle_plan(days=90):
    """打印 OSS `android/` 前缀的 lifecycle 建议（只打印，不调用 OSS 写接口）。"""
    days = max(1, int(days))
    rule = """<LifecycleConfiguration>
  <Rule>
    <ID>class-tools-android-archive-{days}d</ID>
    <Prefix>android/</Prefix>
    <Status>Enabled</Status>
    <Expiration>
      <Days>{days}</Days>
    </Expiration>
  </Rule>
</LifecycleConfiguration>
""".format(days=days)
    print("== OSS 归档 lifecycle 建议（perf-audit cloud-23，不自动执行）==")
    print("桶：tool-furina-fun（公开桶）；前缀：android/（.bin 归档 + latest.json）")
    print("建议：只对 `android/*.bin` 生效、保留 90 天；latest.json 不要被 lifecycle 删除。")
    print("注意：OSS lifecycle 是前缀级规则，``android/`` 会同时命中 latest.json；")
    print("      若要保护 latest.json，建议改为约定前缀（如 android/archive/）或保留本规则前")
    print("      在控制台确认 latest.json 的 tag/前缀可排除，或维护最近几版不依赖 OSS 归档。")
    print()
    print(rule)
    print("方式 A（控制台，推荐）：OSS 控制台 → tool-furina-fun → 数据管理 → 生命周期 → 创建规则。")
    print("方式 B（ossutil，先 dry-run 核对清单）：")
    print("  ossutil lifecycle --method put oss://tool-furina-fun/ lifecycle.xml")
    print("  ossutil ls oss://tool-furina-fun/android/ --limited-num 1000  # 先核对对象与大小")
    print("回滚：ossutil lifecycle --method delete oss://tool-furina-fun/ 或控制台删除规则；")
    print("      已过期删除的对象不可恢复（首次启用前先导出对象清单）。")
    return 0



def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_app_entrypoints(apk):
    from version_manager.apk_entries import verify_app_entrypoints as verify
    try:
        verify(apk)
    except ValueError as exc:
        raise SystemExit(str(exc)) from exc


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


def _subcommand(argv):
    """prune / lifecycle 子命令；其余参数走旧版发布解析（保持向后兼容）。"""
    if argv and argv[0] == "prune":
        p = argparse.ArgumentParser(prog="android_release.py prune",
                                    description="ECS /var/www/tool/android 保留策略（默认 dry-run 只列清单）")
        p.add_argument("--keep", type=int, default=DEFAULT_KEEP_APK,
                       help="latest 之外保留的回滚版本数（默认 %d）" % DEFAULT_KEEP_APK)
        p.add_argument("--apply", action="store_true", help="真正删除旧 APK（默认 dry-run）")
        p.add_argument("--print-script", action="store_true", help="只打印远端脚本，不连 ECS")
        ns = p.parse_args(argv[1:])
        if ns.keep < 1:
            p.error("--keep 至少为 1")
        if ns.apply and not ns.print_script:
            from release_gate import deny
            deny("android.prune")
        return prune_apks(keep=ns.keep, apply=ns.apply, print_script=ns.print_script)
    if argv and argv[0] == "lifecycle":
        p = argparse.ArgumentParser(prog="android_release.py lifecycle",
                                    description="打印 OSS android/ 归档 lifecycle 建议（不执行）")
        p.add_argument("--days", type=int, default=90)
        ns = p.parse_args(argv[1:])
        return lifecycle_plan(ns.days)
    return None


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    handled = _subcommand(argv)
    if handled is not None:
        return handled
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
    ap.add_argument("--keep-apk", type=int, default=DEFAULT_KEEP_APK,
                    help="ECS 保留的回滚版本数（默认 %d；latest 始终保留）" % DEFAULT_KEEP_APK)
    ap.add_argument("--no-prune", action="store_true", help="发布成功后不检查/清理旧 APK")
    ap.add_argument("--prune-apply", action="store_true",
                    help="发布成功后真正删除旧 APK（默认只列出将删除清单）")
    args = ap.parse_args(argv)
    if not args.dry_run:
        from release_gate import deny
        deny("android_release")
    if args.keep_apk < 1:
        ap.error("--keep-apk 至少为 1")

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
    # 本地留档只保留 .apk（发布脚本自身不依赖它）。
    # 2026-11-30 perf-audit cloud-23：不再写同字节 .apk.bin（OSS 归档直接由 apk 上传），
    # 避免本机 web/android 出现 637MB 双份；历史 .bin 的清理见 cloud-29（本机清理，另行确认）。
    import shutil
    # Windows 上把文件 copy 到自身会 PermissionError（WinError 32）；发布已归档的 APK 时
    # `--apk` 往往就是 `android/<file>.apk` 本身，这里跳过自拷贝。
    if os.path.abspath(apk) != os.path.abspath(local_apk):
        shutil.copy2(apk, local_apk)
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

    # 4) ECS APK 保留策略（cloud-20）：默认只列将删除清单（dry-run），--prune-apply 才删除。
    if not args.no_prune and not args.skip_ecs:
        print("\n== ECS APK 保留策略（latest + %d 个回滚版本）==" % args.keep_apk)
        try:
            prune_apks(keep=args.keep_apk, current=fname, apply=args.prune_apply)
        except Exception as exc:  # noqa: BLE001  清理失败不影响已发布版本
            print("  WARN prune 失败（已发布版本不受影响）：%s" % exc.__class__.__name__)
    print("  OSS 归档 lifecycle 建议：python deploy\\android_release.py lifecycle --days 90")
    return 0


if __name__ == "__main__":
    sys.exit(main())
