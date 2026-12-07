# -*- coding: utf-8 -*-
"""8 个 ECS Python 服务的 systemd 资源上限（perf-audit cloud-17，2026-11-30）。

背景：8 个服务（127.0.0.1:8090-8097）都是 ThreadingHTTPServer / uvicorn，每请求一线程，
systemd unit 原先没有 MemoryMax / CPUQuota / TimeoutStopSec 等上限；慢客户端或大文件并发
可以把 4GiB 内存/2 vCPU 拉满，连带影响 Caddy 与 PostgREST（cloud-17）。

设计：
  * 本模块是 8 个服务资源上限的**唯一来源**：各部署脚本生成 unit 时调用
    `inject_limits()` 注入一段带标记的托管块（`# >>> cloud-17 resource limits`）；
  * 默认值保守（256–512MiB、25–100% CPU、TimeoutStopSec 10–15s），可逐服务覆盖：
      环境变量  CLASS_LIMIT_<SERVICE>_MEMORY_MAX / _CPU_QUOTA / _TIMEOUT_STOP_SEC
                CLASS_LIMIT_<SERVICE>_TASKS_MAX（可选，默认不写 TasksMax）
    或命令行  --memory-max / --cpu-quota / --timeout-stop-sec / --tasks-max
      另有全局兜底 CLASS_LIMIT_MEMORY_MAX / _CPU_QUOTA / _TIMEOUT_STOP_SEC；
  * 脚本生成侧（ecs_*.py deploy / ecs_home_context.py）读取环境变量；本文件的 render
    子命令用于**纯离线 dry-run** 预览 env/CLI 覆盖后的 unit 片段，不连接 ECS；
  * board(8090) 的 unit 不在本仓库（briefdesk/cloud/briefdesk-board.service，
    由 briefdesk/scripts/deploy_ecs.py 安装），因此对 board 生成的是 systemd drop-in
    （`/etc/systemd/system/briefdesk-board.service.d/99-cloud-17-limits.conf`），
    安装属生产变更，命令写入 ECS_DEPLOY.md §17.4；
  * 回滚：用 `render --reset` 生成同路径 drop-in，把三项恢复默认
    （MemoryMax=infinity / CPUQuota= 空 / TimeoutStopSec=90s），daemon-reload 即生效；
    不需要改回旧 unit 文件。

用法（web 目录，系统 python；全部离线，不连 ECS）：
    python deploy\\service_limits.py plan                 # 默认值/覆盖方式/风险/验收/回滚
    python deploy\\service_limits.py render --service all # 打印 8 个 unit 片段
    python deploy\\service_limits.py render --service drop --memory-max 768M
    python deploy\\service_limits.py render --service board --format dropin
    python deploy\\service_limits.py render --reset --format dropin   # 回滚片段
"""
import argparse
import os
import re
import sys

# ---------------------------------------------------------------------------
# 8 个服务的默认上限（保守值；2 vCPU / 3.6GiB 可用内存的 ECS）
#   id / unit / MemoryMax / CPUQuota / TimeoutStopSec
#   * CPUQuota=100% 表示 1 核（2 vCPU 机器的一半），不是整机；
#   * TimeoutStopSec 只影响 systemd 停服务时的等待，不改变请求处理超时；
#   * MemoryMax 是硬上限：超过即 OOM kill（各 unit Restart=always/on-failure 会自愈）。
# ---------------------------------------------------------------------------
SERVICE_LIMITS = (
    ("board", "briefdesk-board", "512M", "80%", 15),
    ("att", "class-tools-att", "256M", "50%", 10),
    ("pptfiles", "class-tools-pptfiles", "384M", "80%", 15),
    ("drop", "class-tools-drop", "512M", "80%", 15),
    ("account", "class-tools-account", "256M", "50%", 10),
    ("map", "class-tools-map", "128M", "25%", 10),
    ("task-ai", "class-tools-task-ai", "512M", "100%", 15),
    ("home-context", "class-tools-home-context-api", "512M", "100%", 15),
)

SERVICE_IDS = tuple(item[0] for item in SERVICE_LIMITS)
UNIT_BY_ID = {item[0]: item[1] for item in SERVICE_LIMITS}
DEFAULT_TASKS_MAX = None  # 默认不写 TasksMax（cloud-17 只要求三项；线程数上限需压测）

# 托管块标记：重新生成时先整块删除再插入，保证可重复执行、不重复堆积
MARK_START = "# >>> cloud-17 resource limits (deploy/service_limits.py 生成，重新部署会覆盖)"
MARK_END = "# <<< cloud-17 resource limits"
_BLOCK_RE = re.compile(r"(?ms)^# >>> cloud-17 resource limits.*?^# <<< cloud-17 resource limits\n?")

_MEMORY_RE = re.compile(r"^(?:infinity|\d+(?:\.\d+)?[KMGTPEkmgtpe]|\d{1,3}%)$")
_CPU_RE = re.compile(r"^\d+(?:\.\d+)?%$")

DROPIN_DIR = "/etc/systemd/system/%s.service.d"
DROPIN_NAME = "99-cloud-17-limits.conf"


def _env(service_id, suffix):
    """按 服务级 → 全局 的顺序读取环境变量覆盖（空值忽略）。"""
    token = service_id.upper().replace("-", "_")
    for name in ("CLASS_LIMIT_%s_%s" % (token, suffix), "CLASS_LIMIT_%s" % suffix):
        value = (os.environ.get(name) or "").strip()
        if value:
            return value
    return None


def normalize_memory(value):
    """校验 MemoryMax：systemd 支持 512M / 1G / infinity / 50% 等写法。"""
    text = str(value).strip()
    if not _MEMORY_RE.match(text):
        raise ValueError("MemoryMax 取值不合法：%r（示例：256M、1G、infinity、50%%）" % value)
    if text.endswith("%"):
        pct = float(text[:-1])
        if not 1 <= pct <= 100:
            raise ValueError("MemoryMax 百分比应在 1–100：%r" % value)
        return text
    if text.lower() == "infinity":
        return "infinity"
    # 大小写归一：systemd 同时接受小写后缀，统一成大写便于评审/断言
    return text[:-1] + text[-1].upper()


def normalize_cpu_quota(value):
    """校验 CPUQuota：必须是百分比字符串（100% = 1 核）。"""
    text = str(value).strip()
    if not _CPU_RE.match(text):
        raise ValueError("CPUQuota 取值不合法：%r（示例：50%%、100%%；100%%=1 核）" % value)
    quota = float(text[:-1])
    if not 1 <= quota <= 800:
        raise ValueError("CPUQuota 应在 1–800%%：%r" % value)
    return text


def normalize_timeout_stop(value):
    try:
        seconds = int(str(value).strip())
    except (TypeError, ValueError):
        raise ValueError("TimeoutStopSec 取值不合法：%r（整数秒）" % value)
    if not 1 <= seconds <= 600:
        raise ValueError("TimeoutStopSec 应在 1–600 秒：%r" % value)
    return seconds


def normalize_tasks_max(value):
    text = str(value).strip()
    if text.lower() == "infinity":
        return "infinity"
    try:
        tasks = int(text)
    except (TypeError, ValueError):
        raise ValueError("TasksMax 取值不合法：%r（整数或 infinity）" % value)
    if not 1 <= tasks <= 65535:
        raise ValueError("TasksMax 应在 1–65535：%r" % value)
    return tasks


def resolve_limits(service_id, memory_max=None, cpu_quota=None,
                   timeout_stop_sec=None, tasks_max=None):
    """返回某服务最终生效的上限 dict（显式参数 > 服务级 env > 全局 env > 默认值）。"""
    if service_id not in UNIT_BY_ID:
        raise ValueError("未知服务：%r（可选：%s）" % (service_id, ", ".join(SERVICE_IDS)))
    default_memory, default_cpu, default_timeout = next(
        (mem, cpu, timeout) for sid, _unit, mem, cpu, timeout in SERVICE_LIMITS
        if sid == service_id)
    memory = memory_max if memory_max is not None else (_env(service_id, "MEMORY_MAX") or default_memory)
    cpu = cpu_quota if cpu_quota is not None else (_env(service_id, "CPU_QUOTA") or default_cpu)
    timeout = timeout_stop_sec if timeout_stop_sec is not None else _env(service_id, "TIMEOUT_STOP_SEC")
    timeout = default_timeout if timeout is None else timeout
    tasks = tasks_max if tasks_max is not None else _env(service_id, "TASKS_MAX")
    tasks = DEFAULT_TASKS_MAX if tasks is None else tasks
    if isinstance(tasks, str):
        tasks = normalize_tasks_max(tasks)
    return {
        "memory_max": normalize_memory(memory),
        "cpu_quota": normalize_cpu_quota(cpu),
        "timeout_stop_sec": normalize_timeout_stop(timeout),
        "tasks_max": tasks,
    }


def limits_lines(service_id, **overrides):
    """返回托管块的行（不含标记注释）。"""
    limits = resolve_limits(service_id, **overrides)
    lines = ["MemoryMax=%s" % limits["memory_max"],
             "CPUQuota=%s" % limits["cpu_quota"],
             "TimeoutStopSec=%ds" % limits["timeout_stop_sec"]]
    if limits["tasks_max"] is not None:
        lines.append("TasksMax=%s" % limits["tasks_max"])
    return lines


def render_block(service_id, **overrides):
    """带起止标记的托管块文本（行尾无换行），供各部署脚本拼进 unit。"""
    return "\n".join([MARK_START] + limits_lines(service_id, **overrides) + [MARK_END])


def reset_lines():
    """回滚用的三项默认值（drop-in 覆盖 unit 内托管块或旧 unit）。"""
    return ["MemoryMax=infinity", "CPUQuota=", "TimeoutStopSec=90s"]


def render_reset_block():
    return "\n".join([MARK_START] + reset_lines() + [MARK_END])


def inject_limits(unit_text, service_id, **overrides):
    """把托管块插入 unit 的 [Service] 段，可重复调用（先删除旧块再插入）。

    * 兼容 CRLF/LF；* 找不到 [Service] 段时抛 ValueError（配置错误应快速失败）；
    * 默认值/覆盖值都来自 resolve_limits，部署脚本因此不需要各自维护上限。
    """
    block = render_block(service_id, **overrides)
    newline = "\r\n" if "\r\n" in unit_text else "\n"
    block = newline.join(block.split("\n")) + newline
    text = _BLOCK_RE.sub("", unit_text)
    match = re.search(r"(?m)^\[Service\][ \t]*\r?$", text)
    if not match:
        raise ValueError("unit 缺少 [Service] 段：%s（%s）" % (UNIT_BY_ID[service_id], service_id))
    end = match.end()
    if text[end:end + 2] == "\r\n":
        insert_at = end + 2
    elif text[end:end + 1] == "\n":
        insert_at = end + 1
    else:  # [Service] 是文件最后一行（无换行）
        block = newline + block
        insert_at = end
    return text[:insert_at] + block + text[insert_at:]


def dropin_text(service_id, reset=False, **overrides):
    """board 等「unit 不在本仓库」的服务用 drop-in 方式覆盖（文件内容，不含路径）。"""
    if reset:
        body = render_reset_block()
    else:
        body = render_block(service_id, **overrides)
    # drop-in 里 [Service] 段必须在，systemd 才会应用这些指令
    body = [line for line in body.split("\n") if not line.startswith("# >>>")
            and not line.startswith("# <<<")]
    return "[Service]\n" + "\n".join(body) + "\n"


def dropin_path(service_id):
    return "%s/%s" % (DROPIN_DIR % UNIT_BY_ID[service_id], DROPIN_NAME)


# ---------------------------------------------------------------------------
# 文档化输出：plan / render
# ---------------------------------------------------------------------------
DEPLOY_ENTRY = {
    "board": "briefdesk 仓（不在本仓库）：按 plan 输出的 drop-in 手工安装",
    "att": "python deploy\\ecs_attachments.py deploy",
    "pptfiles": "python deploy\\ecs_pptfiles.py deploy",
    "drop": "python deploy\\ecs_drop.py deploy",
    "account": "python deploy\\ecs_account.py deploy",
    "map": "python deploy\\ecs_map.py deploy",
    "task-ai": "python deploy\\ecs_task_ai.py deploy",
    "home-context": "python deploy\\ecs_home_context.py",
}


def format_plan():
    lines = []
    lines.append("== 8 个 ECS Python 服务 systemd 资源上限计划（perf-audit cloud-17，只打印不执行）==")
    lines.append("")
    lines.append("问题：8 个服务（8090-8097）均为每请求一线程的 ThreadingHTTPServer/uvicorn，")
    lines.append("      原 unit 无 MemoryMax/CPUQuota/TimeoutStopSec；2 vCPU/4GB ECS 上慢客户端或")
    lines.append("      大文件并发可拉满内存与 CPU，连带影响 Caddy/PostgREST（审计 cloud-17）。")
    lines.append("")
    lines.append("%-13s %-28s %-9s %-8s %-14s %s" % (
        "服务", "unit", "MemoryMax", "CPUQuota", "TimeoutStopSec", "部署入口"))
    for sid, unit, memory, cpu, timeout in SERVICE_LIMITS:
        lines.append("%-13s %-28s %-9s %-8s %-14s %s" % (
            sid, unit, memory, cpu, "%ds" % timeout, DEPLOY_ENTRY[sid]))
    lines.append("")
    lines.append("可配置（部署脚本生成 unit 时读取；本命令只预览，不连 ECS）：")
    lines.append("  环境变量（服务级覆盖全局）：")
    lines.append("    CLASS_LIMIT_<SERVICE>_MEMORY_MAX / _CPU_QUOTA / _TIMEOUT_STOP_SEC / _TASKS_MAX")
    lines.append("    例（task-ai 放宽到 768M）：set CLASS_LIMIT_TASK_AI_MEMORY_MAX=768M")
    lines.append("    CLASS_LIMIT_MEMORY_MAX / _CPU_QUOTA / _TIMEOUT_STOP_SEC 为全局兜底；")
    lines.append("  CLI（仅用于本命令预览）：")
    lines.append("    python deploy\\service_limits.py render --service drop --memory-max 768M --cpu-quota 100%")
    lines.append("  TasksMax 默认不写（需先压测班级 70 人并发）；要写可传 --tasks-max / 同名 env。")
    lines.append("")
    lines.append("生成/查看 unit 片段（dry-run，离线）：")
    lines.append("  python deploy\\service_limits.py render --service all")
    lines.append("  python deploy\\service_limits.py render --service board --format dropin")
    lines.append("")
    lines.append("验收（deploy 之后在 ECS 执行）：")
    lines.append("  systemctl show -p MemoryMax -p CPUQuotaPerSecUSec -p TimeoutStopUSec <unit>")
    lines.append("  systemd-cgtop -m --iterations=1 | grep class-tools   # 实际内存/CPU 占用")
    lines.append("  curl -m 5 http://127.0.0.1:<port>/__health        # 服务仍健康")
    lines.append("  压测 20–50 并发后确认未被 MemoryMax OOM kill：journalctl -u <unit> -n 50")
    lines.append("")
    lines.append("风险：")
    lines.append("  * MemoryMax 是硬上限，过低会被 OOM kill（Restart=always 会自愈但会中断请求）；")
    lines.append("  * CPUQuota=100%% 只给 1 核，突发大文件/批量生成时会被限流；")
    lines.append("  * TimeoutStopSec 过短会让重启时正在处理的请求被强杀（默认 10–15s 已留余量）；")
    lines.append("  * 首次上线后观察 24h 再收紧；不合预期用 render --reset 生成的 drop-in 回滚。")
    lines.append("")
    lines.append("回滚（不改旧 unit，不改 git）：")
    lines.append("  python deploy\\service_limits.py render --reset --format dropin")
    lines.append("  # 将输出写入对应 unit 的 drop-in 路径后：systemctl daemon-reload（无需 restart）")
    lines.append("  # 例：/etc/systemd/system/class-tools-drop.service.d/99-cloud-17-limits.conf")
    lines.append("  # board: /etc/systemd/system/briefdesk-board.service.d/99-cloud-17-limits.conf")
    lines.append("")
    lines.append("生产变更说明：本仓库只改「生成逻辑 + dry-run」；线上 unit 需各自 deploy 命令，")
    lines.append("board 需手工装 drop-in，均已登记为待确认生产操作（见 ECS_DEPLOY.md §17.4）。")
    return "\n".join(lines)


def format_render(service, fmt="unit", reset=False, **overrides):
    ids = SERVICE_IDS if service == "all" else (service,)
    chunks = []
    for sid in ids:
        unit = UNIT_BY_ID[sid]
        if fmt == "dropin":
            path = dropin_path(sid)
            chunks.append("### %s（%s）\n# 目标文件：%s" % (sid, unit, path))
            body = dropin_text(sid, reset=reset, **overrides)
        else:
            if reset:
                body = render_reset_block()
            else:
                body = render_block(sid, **overrides)
            chunks.append("### %s（%s）\n# 以下片段由部署脚本拼进 unit 的 [Service] 段"
                          % (sid, unit))
        chunks.append(body)
    return "\n\n".join(chunks)


def main(argv=None):
    ap = argparse.ArgumentParser(
        description="8 个 ECS Python 服务的 systemd 资源上限（cloud-17；默认只打印，不连 ECS）")
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("plan", help="打印默认值/覆盖方式/风险/验收/回滚（离线）")

    render = sub.add_parser("render", help="打印 unit 片段或 drop-in（离线 dry-run）")
    render.add_argument("--service", default="all", choices=list(SERVICE_IDS) + ["all"],
                        help="服务 id（默认 all）")
    render.add_argument("--format", default="unit", choices=["unit", "dropin"],
                        help="unit=注入 unit 的片段（默认）；dropin=board 等外部 unit 的 drop-in")
    render.add_argument("--reset", action="store_true", help="输出回滚片段（恢复 systemd 默认值）")
    render.add_argument("--memory-max", default=None, help="MemoryMax 覆盖（如 512M、1G、infinity）")
    render.add_argument("--cpu-quota", default=None, help="CPUQuota 覆盖（如 50%%、100%%）")
    render.add_argument("--timeout-stop-sec", type=int, default=None, help="TimeoutStopSec 覆盖（秒）")
    render.add_argument("--tasks-max", default=None, help="TasksMax 覆盖（默认不写）")

    args = ap.parse_args(argv)
    if args.cmd == "plan":
        print(format_plan())
        return 0
    overrides = {
        "memory_max": args.memory_max,
        "cpu_quota": args.cpu_quota,
        "timeout_stop_sec": args.timeout_stop_sec,
        "tasks_max": args.tasks_max,
    }
    try:
        print(format_render(args.service, args.format, args.reset, **overrides))
    except ValueError as exc:
        print("[x] %s" % exc)
        return 2
    return 0


# 供各部署脚本复用：把 --memory-max 等参数挂到子命令/主 parser 上
def add_unit_limit_args(parser):
    parser.add_argument("--memory-max", default=None,
                        help="MemoryMax（默认保守值，如 256M；env CLASS_LIMIT_<SVC>_MEMORY_MAX 优先于默认）")
    parser.add_argument("--cpu-quota", default=None,
                        help="CPUQuota（如 50%%；100%%=1 核；env CLASS_LIMIT_<SVC>_CPU_QUOTA）")
    parser.add_argument("--timeout-stop-sec", type=int, default=None,
                        help="TimeoutStopSec 秒（默认 10–15；env CLASS_LIMIT_<SVC>_TIMEOUT_STOP_SEC）")
    parser.add_argument("--tasks-max", default=None,
                        help="可选 TasksMax（默认不写；env CLASS_LIMIT_<SVC>_TASKS_MAX）")


def overrides_from_args(ns):
    return {
        "memory_max": getattr(ns, "memory_max", None),
        "cpu_quota": getattr(ns, "cpu_quota", None),
        "timeout_stop_sec": getattr(ns, "timeout_stop_sec", None),
        "tasks_max": getattr(ns, "tasks_max", None),
    }


if __name__ == "__main__":
    sys.exit(main())
