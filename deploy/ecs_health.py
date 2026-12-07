# -*- coding: utf-8 -*-
"""ECS 本地/远程健康探测与磁盘归因（perf-audit cloud-16/18/19，2026-11-30）。

覆盖 8 个 ECS Python 服务（127.0.0.1:8090-8097）+ Caddy + 磁盘水位/目录归因的**只读**检查：
    board(8090) / att(8091) / pptfiles(8092) / drop(8093) /
    account(8094) / map(8095) / task-ai(8096) / home-context(8097)

三种运行方式：
    python deploy\\ecs_health.py local [--json]           # 在本机直接跑（部署到 ECS 后即可在 ECS 本地跑）
    python deploy\\ecs_health.py probe [--dry-run] [--json]  # 经云助手在 ECS 执行同一份只读检查
    python deploy\\ecs_health.py disk [--dry-run] [--json]   # 只做磁盘水位 + du -x 目录归因

约束：
    * 只读：只 GET 本机/回环健康端点、df/du/systemctl is-active，不写任何状态、不读凭据；
    * `probe/disk --dry-run` 只打印远端 bash 脚本，不连接 ECS（本机可无凭据运行）；
    * pg-monitor timer（ecs_pg.py monitor --install-timer）已内置同类服务探测与磁盘明细，
      本脚本用于随时人工定位 / 首次部署前检查，不单独安装常驻任务。

用法（web 目录）：
    python deploy\\ecs_health.py local --json
    python deploy\\ecs_health.py probe --dry-run
    python deploy\\ecs_health.py disk --dry-run
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import ecs_site  # noqa: E402  （云助手通道；本脚本不打印任何凭据）

# 8 个 ECS 服务：id / systemd unit / 端口 / 健康端点（均为 127.0.0.1 只读 GET）
SERVICE_PROBES = (
    ("board", "briefdesk-board", 8090, "/api/status"),
    ("att", "class-tools-att", 8091, "/healthz"),  # attachments/server.py 的健康端点
    ("pptfiles", "class-tools-pptfiles", 8092, "/__health"),
    ("drop", "class-tools-drop", 8093, "/__health"),
    ("account", "class-tools-account", 8094, "/__health"),
    ("map", "class-tools-map", 8095, "/__health"),
    ("task-ai", "class-tools-task-ai", 8096, "/__health"),
    ("home-context", "class-tools-home-context-api", 8097, "/home-context/content/v1"),
)

# 磁盘归因目录（cloud-19）：单层 du -x，避免扫 /proc 与跨文件系统
MONITOR_DISK_DIRS = (
    "/var/www/tool",
    "/opt/class-tools",
    "/opt/briefdesk",
    "/var/lib/postgresql",
    "/var/lib/class-tools",
    "/var/log",
    "/var/cache/apt",
)

DISK_WARN_PCT = 75
DISK_FAIL_PCT = 85
HEALTH_TIMEOUT = 3


def classify_status(code):
    """HTTP 状态码 → ok / warn / down（503=服务在但降级，其余非 2xx=down）。"""
    if code is None:
        return "down"
    if 200 <= int(code) < 300:
        return "ok"
    if int(code) == 503:
        return "warn"
    return "down"


# ------------------------------------------------------------------ 本机检查
def _http_code(port, path, timeout=HEALTH_TIMEOUT):
    url = "http://127.0.0.1:%d%s" % (int(port), path)
    t0 = time.time()
    try:
        with urllib.request.urlopen(url, timeout=timeout) as resp:
            resp.read(256)
            return int(resp.status), int((time.time() - t0) * 1000)
    except urllib.error.HTTPError as exc:
        return int(exc.code), int((time.time() - t0) * 1000)
    except Exception:  # noqa: BLE001
        return None, int((time.time() - t0) * 1000)


def _systemctl_active(unit):
    if not shutil.which("systemctl"):
        return None
    try:
        out = subprocess.run(["systemctl", "is-active", unit], capture_output=True,
                             text=True, timeout=10)
        return (out.stdout or "").strip() or "unknown"
    except Exception:  # noqa: BLE001
        return None


def _dir_size_mb(path):
    total = 0
    try:
        for root, _dirs, names in os.walk(path):
            for name in names:
                fp = os.path.join(root, name)
                try:
                    if os.path.isfile(fp) and not os.path.islink(fp):
                        total += os.path.getsize(fp)
                except OSError:
                    continue
    except OSError:
        return None
    return round(total / 1048576.0, 1)


def local_checks(include_disk=True):
    """在运行本脚本的机器上做只读检查（ECS 本机执行时即为 ECS 视角）。"""
    result = {"ok": True, "warn": [], "ts": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
              "host": os.uname().nodename if hasattr(os, "uname") else os.environ.get("COMPUTERNAME", "?"),
              "services": [], "caddy": None, "disk": None, "journal_disk_mb": None}
    down = 0
    for sid, unit, port, path in SERVICE_PROBES:
        code, ms = _http_code(port, path)
        state = classify_status(code)
        active = _systemctl_active(unit)
        result["services"].append({"id": sid, "unit": unit, "port": port, "path": path,
                                   "http": code, "status": state, "latency_ms": ms,
                                   "unit_active": active})
        if state == "down":
            down += 1
        elif state == "warn":
            result["warn"].append("%s HTTP 503（服务在但降级）" % sid)
    result["caddy"] = {"active": _systemctl_active("caddy")}
    if result["caddy"]["active"] not in ("active", None):
        result["warn"].append("caddy=%s" % result["caddy"]["active"])
    if include_disk:
        try:
            usage = shutil.disk_usage("/")
            pct = int(round(usage.used * 100.0 / usage.total))
            result["disk"] = {
                "use_pct": pct,
                "used_gb": round(usage.used / 1073741824.0, 2),
                "free_gb": round(usage.free / 1073741824.0, 2),
                "dirs_mb": {d: _dir_size_mb(d) for d in MONITOR_DISK_DIRS if os.path.isdir(d)},
            }
            if pct >= DISK_FAIL_PCT:
                result["warn"].append("disk_use_pct=%d（≥%d%%）" % (pct, DISK_FAIL_PCT))
            elif pct >= DISK_WARN_PCT:
                result["warn"].append("disk_use_pct=%d（≥%d%% 预警）" % (pct, DISK_WARN_PCT))
        except OSError:
            result["disk"] = None
    result["down_services"] = down
    result["ok"] = down == 0 and not any("disk_use_pct" in w and "≥%d%%）" % DISK_FAIL_PCT in w
                                       for w in result["warn"])
    return result


# ------------------------------------------------------------------ 远端只读检查
def build_probe_script(include_disk=True, include_services=True):
    """生成 ECS 上执行的只读 bash 检查脚本（不写状态、只 GET 回环端点）。"""
    lines = [
        "#!/bin/bash",
        "set +e",
        "export LC_ALL=C",
        'echo "###UNITS"',
    ]
    if include_services:
        for sid, unit, _port, _path in SERVICE_PROBES:
            lines.append('printf "UNIT|%s|"; systemctl is-active %s 2>/dev/null || echo unknown'
                         % (sid, unit))
        lines.append('echo "###SERVICES"')
        for sid, _unit, port, path in SERVICE_PROBES:
            lines.append('CODE=$(curl -s -o /dev/null -w \'%%{http_code}\' -m %d '
                         '"http://127.0.0.1:%d%s" 2>/dev/null || echo 000)'
                         % (HEALTH_TIMEOUT, port, path))
            lines.append('echo "SVC|%s|$CODE"' % sid)
    lines.append('echo "###CADDY"')
    lines.append('printf "CADDY|"; systemctl is-active caddy 2>/dev/null || echo unknown')
    if include_disk:
        lines += [
            'echo "###DISK"',
            "df -P -B1 / | awk 'NR==2{print \"DISK|\"$3\"|\"$2\"|\"$5}'",
            'echo "###DIRS"',
        ]
        for directory in MONITOR_DISK_DIRS:
            lines.append('MB=$(du -sxm %s 2>/dev/null | cut -f1); [ -n "$MB" ] && echo "DIR|%s|$MB"'
                         % (directory, directory))
        lines.append('echo "###JOURNAL"')
        lines.append('printf "JOURNAL|"; journalctl --disk-usage 2>/dev/null | tr -d "\\n" || true; echo')
    lines.append('echo "###DONE"')
    return "\n".join(lines) + "\n"


def parse_probe_output(text):
    """把远端 bash 输出解析成 dict（供 --json / 人类可读共用）。"""
    data = {"units": {}, "services": {}, "caddy": None, "disk": None,
            "dirs_mb": {}, "journal_disk": None}
    section = ""
    for raw in (text or "").splitlines():
        line = raw.strip()
        if line.startswith("###"):
            section = line[3:]
            continue
        if not line:
            continue
        if section == "UNITS" and line.startswith("UNIT|"):
            _, sid, state = (line.split("|") + ["", ""])[:3]
            data["units"][sid] = state
        elif section == "CADDY" and line.startswith("CADDY|"):
            data["caddy"] = line.split("|", 1)[1]
        elif section == "SERVICES" and line.startswith("SVC|"):
            _, sid, code = (line.split("|") + ["", ""])[:3]
            try:
                code = int(code)
            except ValueError:
                code = None
            data["services"][sid] = {"http": code, "status": classify_status(code)}
        elif section == "DISK" and line.startswith("DISK|"):
            _, used, total, pct = (line.split("|") + ["", "", "", ""])[:4]
            used, total = int(used or 0), int(total or 0)
            data["disk"] = {"used_bytes": used, "total_bytes": total,
                            "use_pct": int(str(pct or "0").strip().rstrip("%") or 0),
                            "used_gb": round(used / 1073741824.0, 2),
                            "free_gb": round((total - used) / 1073741824.0, 2)}
        elif section == "DIRS" and line.startswith("DIR|"):
            _, directory, mb = (line.split("|") + ["", "", ""])[:3]
            try:
                data["dirs_mb"][directory] = int(mb)
            except ValueError:
                pass
        elif section == "JOURNAL" and line.startswith("JOURNAL|"):
            data["journal_disk"] = line.split("|", 1)[1].strip() or None
    down = [sid for sid, item in data["services"].items() if item["status"] == "down"]
    warns = []
    if data["disk"] and data["disk"]["use_pct"] >= DISK_FAIL_PCT:
        warns.append("disk_use_pct=%d（≥%d%%）" % (data["disk"]["use_pct"], DISK_FAIL_PCT))
    elif data["disk"] and data["disk"]["use_pct"] >= DISK_WARN_PCT:
        warns.append("disk_use_pct=%d（≥%d%% 预警）" % (data["disk"]["use_pct"], DISK_WARN_PCT))
    for sid, item in data["services"].items():
        if item["status"] == "warn":
            warns.append("%s HTTP %s（服务在但降级）" % (sid, item["http"]))
    data["down"] = down
    data["warn"] = warns
    data["ok"] = not down and not any("≥%d%%）" % DISK_FAIL_PCT in w for w in warns)
    data["ts"] = time.strftime("%Y-%m-%dT%H:%M:%S%z")
    return data


# ------------------------------------------------------------------ 输出
def print_human(result, include_disk=True):
    print("== ECS 健康检查（只读） %s ==" % result.get("ts", ""))
    if result.get("host"):
        print("host: %s" % result["host"])
    if "services" in result and isinstance(result["services"], list):
        print("\n-- 8 个服务 --")
        for item in result["services"]:
            print("  %-13s :%-5s HTTP %-5s %-5s %4sms unit=%s"
                  % (item["id"], item["port"], item.get("http"), item.get("status"),
                     item.get("latency_ms"), item.get("unit_active")))
    elif "services" in result and isinstance(result["services"], dict):
        print("\n-- 8 个服务 --")
        for sid, item in result["services"].items():
            print("  %-13s HTTP %-5s %s unit=%s"
                  % (sid, item.get("http"), item.get("status"), result.get("units", {}).get(sid)))
    print("  caddy       %s" % (result.get("caddy") or "unknown"))
    if include_disk and result.get("disk"):
        disk = result["disk"]
        print("\n-- 磁盘 --")
        print("  使用 %s%%（已用 %s GiB / 可用 %s GiB）"
              % (disk.get("use_pct"), disk.get("used_gb"), disk.get("free_gb")))
        for directory, mb in (result.get("dirs_mb") or {}).items():
            print("  %-24s %8s MB" % (directory, mb))
        if result.get("journal_disk"):
            print("  journald: %s" % result["journal_disk"])
    if result.get("down"):
        print("\nDOWN: %s" % ", ".join(result["down"]))
    for warn in result.get("warn") or []:
        print("WARN: %s" % warn)
    print("\n%s" % ("HEALTH_OK" if result.get("ok") else "HEALTH_FAIL"))


# ------------------------------------------------------------------ 命令
def cmd_local(ns):
    result = local_checks(include_disk=not ns.no_disk)
    if ns.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print_human(result, include_disk=not ns.no_disk)
    return 0 if result.get("ok") else 1


def _run_remote(script, label):
    status, code, out = ecs_site.run_script(script, label=label, timeout=180, wait=300)
    print(out)
    print("[%s] status=%s exit=%s" % (label, status, code))
    return out if str(code) in ("0", "None") and status == "Success" else ""


def cmd_probe(ns):
    script = build_probe_script(include_disk=not ns.no_disk)
    if ns.dry_run:
        print(script)
        print("[dry-run] 未连接 ECS（去掉 --dry-run 经云助手执行只读检查）")
        return 0
    out = _run_remote(script, "health-probe")
    if not out:
        return 1
    result = parse_probe_output(out)
    if ns.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print_human(result)
    return 0 if result["ok"] else 1


def cmd_disk(ns):
    script = build_probe_script(include_disk=True, include_services=False)
    if ns.dry_run:
        print(script)
        print("[dry-run] 未连接 ECS（磁盘归因脚本；去掉 --dry-run 执行只读 df/du）")
        return 0
    out = _run_remote(script, "health-disk")
    if not out:
        return 1
    result = parse_probe_output(out)
    if ns.json:
        print(json.dumps({"disk": result["disk"], "dirs_mb": result["dirs_mb"],
                          "journal_disk": result["journal_disk"], "ok": result["ok"]},
                         ensure_ascii=False, indent=2))
    else:
        print_human(result)
    return 0 if result["ok"] else 1


def main(argv=None):
    try:
        if sys.stdout is not None and not sys.stdout.isatty():
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[attr-defined]
    except Exception:  # noqa: BLE001
        pass
    ap = argparse.ArgumentParser(prog="ecs_health.py",
                                 description="ECS 8 服务健康探测 + 磁盘归因（只读；dry-run 不连 ECS）")
    sub = ap.add_subparsers(dest="cmd")

    p = sub.add_parser("local", help="在运行本脚本的机器上直接检查（部署到 ECS 后即为 ECS 本地视角）")
    p.add_argument("--json", action="store_true")
    p.add_argument("--no-disk", action="store_true", help="跳过磁盘/目录归因")
    p.set_defaults(func=cmd_local)

    for name, func, desc in (("probe", cmd_probe, "经云助手只读探测 8 服务 + 磁盘"),
                             ("disk", cmd_disk, "经云助手只读 df/du 磁盘归因")):
        p = sub.add_parser(name, help=desc)
        p.add_argument("--dry-run", action="store_true", help="只打印远端脚本，不连 ECS")
        p.add_argument("--json", action="store_true")
        p.add_argument("--no-disk", action="store_true")
        p.set_defaults(func=func)

    ns = ap.parse_args(argv)
    if not getattr(ns, "func", None):
        ap.print_help()
        return 0
    return ns.func(ns)


if __name__ == "__main__":
    sys.exit(main())
