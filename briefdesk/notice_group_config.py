"""Read the notice-group configuration and seed an absent row without replacing an editor's work."""

_TABLE = "site_config"
_ID = "notice_groups"


def _read(request):
    status, rows = request(f"{_TABLE}?select=value&id=eq.{_ID}")
    if status != 200 or not isinstance(rows, list) or len(rows) > 1:
        raise RuntimeError(f"无法读取通知群配置（HTTP {status}）")
    if not rows:
        return None
    value = rows[0].get("value") if isinstance(rows[0], dict) else None
    if not isinstance(value, dict) or not isinstance(value.get("groups"), list):
        raise ValueError("云端通知群配置缺少有效的 groups 列表")
    return value


def read_or_seed(request, build_seed, now, *, write=True):
    value = _read(request)
    if value is not None:
        return value
    seed = build_seed()
    if not write:
        return seed
    if not seed.get("groups"):
        raise ValueError("本机缺少可用于初始化的通知群，已保留现有配置")
    # The primary key arbitrates concurrent first writers. A conflict requires reading the winner.
    status, _ = request(_TABLE, [{"id": _ID, "value": seed, "updated_at": now()}], "POST")
    if status not in (200, 201, 204, 409):
        raise RuntimeError(f"通知群初始化未确认（HTTP {status}）")
    value = _read(request)
    if value is None:
        raise RuntimeError("尚未回读到云端通知群配置")
    return value
