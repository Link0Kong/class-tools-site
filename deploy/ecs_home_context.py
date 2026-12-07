"""Install the workbench content service through the existing ECS Cloud Assistant channel."""

import argparse
import base64
import gzip
import hashlib
import json
import secrets
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import ecs_site
import service_limits  # cloud-17：home-context api unit 的资源上限（deploy/service_limits.py）
from home_context_app import ENGLISH_TYPOGRAPHY, json_bytes, validate_card_policy


DEPLOY = Path(__file__).resolve().parent
APP = DEPLOY / "home_context"
REGIONS = DEPLOY.parent.parent / "android-class-tools/app/src/main/assets/home_regions.tsv"
INSTALLED = APP / "install_on_ecs.py"
PART_SIZE = 10_000


def remote(script, label, timeout, compress=False):
    if compress:
        packed = base64.b64encode(gzip.compress(script.encode("utf-8"), mtime=0)).decode("ascii")
        script = f"#!/bin/bash\nset -o pipefail\nprintf '%s' '{packed}' | base64 -d | gzip -d | bash\n"
    status, code, output = ecs_site.run_script(script, timeout=timeout, wait=timeout + 45, label=label)
    if status != "Success" or str(code) != "0":
        raise RuntimeError(f"{label}: {status} ({code})\n{output or ''}")
    return output


def payload(regions, limits=None):
    paths = {
        "home_context_app.py": DEPLOY / "home_context_app.py",
        "home_context_editorial.py": DEPLOY / "home_context_editorial.py",
        "home_context_catalog.jsonl": DEPLOY / "home_context_catalog.jsonl",
        "task_ai_app.py": DEPLOY / "task_ai_app.py",
        "home_regions.tsv": regions,
        "card_channel.json": APP / "card_channel.json",
    }
    for name in ("api.service", "daily.service", "daily.timer"):
        unit = "class-tools-home-context-" + name
        paths[unit] = APP / unit
    blobs = {name: path.read_bytes() for name, path in paths.items()}
    # cloud-17：api unit 注入 MemoryMax/CPUQuota/TimeoutStopSec（默认值与静态文件一致，
    # 可用 --memory-max/--cpu-quota/--timeout-stop-sec 或 CLASS_LIMIT_* 覆盖）。
    unit_name = "class-tools-home-context-api.service"
    blobs[unit_name] = service_limits.inject_limits(
        blobs[unit_name].decode("utf-8"), "home-context", **(limits or {})).encode("utf-8")
    content = {name: base64.b64encode(raw).decode("ascii") for name, raw in blobs.items()}
    return gzip.compress(json.dumps(content, separators=(",", ":")).encode("ascii"), mtime=0)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--regions", type=Path, default=REGIONS)
    service_limits.add_unit_limit_args(parser)  # cloud-17：完整安装时覆盖 api unit 上限
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check-bundle", action="store_true")
    mode.add_argument("--english-typography", choices=ENGLISH_TYPOGRAPHY)
    mode.add_argument("--card-channel", type=Path)
    parser.add_argument("--content-only", action="store_true",
                        help="update code and the content generator without replacing the proxy, weather config or timer")
    args = parser.parse_args()
    if not (args.check_bundle or args.english_typography or args.card_channel):
        from release_gate import deny
        deny("ecs_home_context")
    if args.english_typography:
        installer = INSTALLED.read_text(encoding="utf-8")
        script = (f"python3 -B - --english-typography {args.english_typography} <<'HOME_CONTEXT_INSTALL'\n"
                  f"{installer}\nHOME_CONTEXT_INSTALL\n")
        print(remote(script, "home-context-presentation", 30) or "")
        return 0
    if args.card_channel:
        raw = json_bytes(validate_card_policy(json.loads(args.card_channel.read_text(encoding="utf-8"))))
        encoded = base64.b64encode(raw).decode("ascii")
        installer = INSTALLED.read_text(encoding="utf-8")
        script = (f"python3 -B - --card-channel '{encoded}' <<'HOME_CONTEXT_INSTALL'\n"
                  f"{installer}\nHOME_CONTEXT_INSTALL\n")
        print(remote(script, "home-context-card-channel", 30, compress=True) or "")
        return 0
    if args.content_only:
        names = ("home_context_app.py", "home_context_editorial.py", "home_context_catalog.jsonl")
        blobs = {name: (DEPLOY / name).read_bytes() for name in names}
        daily = "class-tools-home-context-daily.service"
        blobs[daily] = (APP / daily).read_bytes()
        archive = gzip.compress(json.dumps({name: base64.b64encode(raw).decode("ascii")
                                           for name, raw in blobs.items()}).encode("ascii"), mtime=0)
    else:
        archive = payload(args.regions, limits=service_limits.overrides_from_args(args))
    digest = hashlib.sha256(archive).hexdigest()
    encoded = base64.b64encode(archive).decode("ascii")
    parts = [encoded[i:i + PART_SIZE] for i in range(0, len(encoded), PART_SIZE)]
    if args.check_bundle:
        print(f"Bundle {digest}, {len(parts)} parts, {len(archive)} bytes")
        return 0
    stage = "/var/tmp/class-tools-home-context." + secrets.token_hex(8)

    def upload(item):
        index, part = item
        script = f"set -eu\ninstall -d -m 0700 {stage}\nprintf '%s' '{part}' > {stage}/{index:03d}.part\n"
        return remote(script, f"home-context-stage-{index}", 25)

    try:
        with ThreadPoolExecutor(max_workers=3) as pool:
            list(pool.map(upload, enumerate(parts)))
        python = INSTALLED.read_text(encoding="utf-8")
        script = (
            f"set -eu\n"
            f"python3 -B - '{stage}' '{digest}' {('--content-only' if args.content_only else '')} <<'HOME_CONTEXT_INSTALL'\n"
            f"{python}\nHOME_CONTEXT_INSTALL\n"
        )
        print(remote(script, "home-context-install", 230, compress=True) or "")
    finally:
        try:
            remote(f"set -eu\nif [ -d {stage} ]; then rm -f {stage}/*.part; rmdir {stage}; fi\n",
                   "home-context-stage-cleanup", 20)
        except RuntimeError as error:
            print(str(error), file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

