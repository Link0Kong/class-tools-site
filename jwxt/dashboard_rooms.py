"""仅投影学生菜单明确提供的空闲查询。输入是日期和节次，不读课程表或借用记录。"""
from datetime import date
import re
from urllib.parse import urljoin, urlsplit

from dashboard import (MAX_ROWS, VisibleContent, VisibleTable, clean, discover_sections, first,
                       hidden_element, jwxt, page_data, read, record, status)


class RoomForm(VisibleContent):
    """只提交校方页面自己声明的只读日期、起止节次。无法确认表单时只看已有结果。"""
    labels = {"day": ("日期", "查询日期", "使用日期", "上课日期"),
              "first": ("开始节次", "起始节次", "起始节", "开始节"),
              "last": ("结束节次", "终止节次", "结束节", "终止节")}

    def __init__(self):
        super().__init__()
        self.forms = []
        self.form = None

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        visible = not self.hidden_tags and not hidden_element("control", attr)
        if tag == "form" and visible and (attr.get("method") or "get").lower() == "get":
            self.form = (attr.get("action") or "", {})
        if tag in ("input", "select") and self.form and visible and "disabled" not in attr:
            name = attr.get("name") or ""
            if re.fullmatch("[a-zA-Z][a-zA-Z0-9_]{0,31}", name) and (attr.get("type") or "text").lower() in ("text", "date", "number"):
                title = attr.get("aria-label") or attr.get("title") or attr.get("placeholder")
                for key, labels in self.labels.items():
                    if title in labels or name == {"day":"date","first":"startPeriod","last":"endPeriod"}[key]:
                        self.form[1][key] = name
        self.skip_start(tag, attr)

    def handle_endtag(self, tag):
        if tag == "form" and self.form:
            if len(set(self.form[1].values())) == 3:
                self.forms.append(self.form)
            self.form = None
        self.skip_end(tag)

    def params(self, path, scope):
        if len(self.forms) != 1:
            return None
        action, names = self.forms[0]
        base = jwxt.BASE_URL + "/jsxsd/"
        url = urlsplit(urljoin(base + path, action))
        if url.geturl() != base + path:
            return None
        return {field: scope[key] for key, field in names.items()}


def matches(fields, scope):
    day = first(fields, "日期", "使用日期", "查询日期", "上课日期", "date")
    if day.replace("/", "-") != scope["day"]:
        return False
    begin = first(fields, "起始节次", "开始节次", "开始节", "startPeriod")
    end = first(fields, "结束节次", "终止节次", "结束节", "endPeriod")
    span = first(fields, "节次", "空闲节次", "period")
    if span:
        m = re.fullmatch(r"第?\s*(\d{1,2})(?:\s*[-~—–至]\s*(\d{1,2}))?\s*节?", span)
        if not m:
            return False
        if (int(m[1]), int(m[2] or m[1])) != (scope["first"], scope["last"]):
            return False
        if not begin and not end:
            return True
    return (begin.lstrip("0"), end.lstrip("0")) == (str(scope["first"]), str(scope["last"]))


def read_rooms(session, part, scope, deadline):
    day, start, end = scope["day"], scope["first"], scope["last"]
    if date.fromisoformat(day).isoformat() != day or not 1 <= start <= end <= 24:
        raise ValueError("period")
    part["summary"] = f"{day} · 第 {start}–{end} 节"
    offered = discover_sections(session, deadline, rooms=True, strict=True)
    if not offered:
        part.update(reason="not_offered", note="学校菜单中未找到可核实的空闲教室查询，无法确认本时段空闲情况。")
        return
    path = offered[0][2]
    response = read(session, path, path, {}, deadline)
    if not response.text.lstrip().startswith("{"):
        form = RoomForm()
        form.feed(response.text)
        params = form.params(path, scope)
        if params:
            response = read(session, path, path, params, deadline)

    rows = []
    incomplete = empty = False
    if response.text.lstrip().startswith("{"):
        data = response.json()
        rows, total = page_data(data)
        echo = data.get("query")
        if echo is not None and (not isinstance(echo, dict) or not matches({k:clean(v) for k,v in echo.items()}, scope)):
            part.update(reason="unconfirmed", note="校方返回的查询条件与所选时段不符，无法确认空闲情况。")
            return
        if data.get("partial") or data.get("truncated") or data.get("hasMore"):
            total = None
        # 零间必须有完整的条件回显和明确的总数，空列表本身不能证明这一点。
        empty = not rows and total == 0 and isinstance(echo, dict) and matches(
            {k: clean(v) for k,v in echo.items()}, scope)
        incomplete = total is None or total != len(rows)
    else:
        parser = VisibleTable()
        parser.feed(response.text)
        incomplete = bool(parser.next_links or re.search(r"共\s*(?:[2-9]|\d{2,})\s*页", response.text))
        for table in parser.tables:
            labels = []
            for cells in table:
                if any(c in ("教室", "教室名称", "空闲教室", "教室号") for c in cells):
                    labels = cells
                elif labels:
                    rows.append(dict(zip(labels, cells)))

    candidates = {}
    rejected = set()
    for raw in rows:
        if not isinstance(raw, dict):
            incomplete = True
            continue
        fields = {k:clean(v) for k,v in raw.items()}
        name = first(fields, "空闲教室", "教室名称", "教室", "教室号", "roomName")
        campus = first(fields, "校区", "campus")
        building = first(fields, "教学楼", "楼栋", "building")
        key = (campus, building, name)
        states = [fields[k] for k in ("空闲状态", "教室状态", "使用状态", "状态", "status") if fields.get(k)]
        if not name or not matches(fields, scope):
            incomplete = True
            continue
        if ((not states and not fields.get("空闲教室"))
                or any(v not in ("空闲", "空闲可用", "空闲中") for v in states)
                or any(raw.get(k) not in (None, False, 0, "0", "否", "无", "") for k in ("占用", "占用状态", "occupied"))
                or raw.get("available") is False or raw.get("空闲") is False):
            incomplete = True
            rejected.add(key)
            continue
        if key not in candidates and len(candidates) < MAX_ROWS:
            candidates[key] = record([("教室",name),("日期",day),("节次",f"第 {start}–{end} 节"),
                                      ("校区",campus),("教学楼",building),("容量",first(fields,"容量","座位数","capacity")),
                                      ("状态","校方显示空闲")])
    part["items"] = [item for key, item in candidates.items() if key not in rejected]
    if part["items"]:
        status(part, "partial" if incomplete or len(rows)>MAX_ROWS else "ready")
        part["note"] = ("仅部分结果可确认。 " if part["state"] == "partial" else "") + "空闲状态以校方查询时间为准，开放及借用另以学校规定为准。"
    elif empty:
        status(part, "empty")
        part.update(total=0, note="校方确认该时段暂无空闲教室。")
    else:
        part.update(reason="unconfirmed", note="未能核实校方对所选日期和完整节次的空闲结果，请稍后重试。")
