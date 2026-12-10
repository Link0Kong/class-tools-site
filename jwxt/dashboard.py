"""本人教务查询。只访问学校已有的学生查询入口，输出可供五端直接绘制的文本记录。"""
from collections import Counter
from datetime import datetime, timezone
from html.parser import HTMLParser
import json
from hashlib import sha256
import math
import re
import time
from urllib.parse import parse_qsl, urljoin, urlsplit

import jwxt


PAGE_SIZE = 50
MAX_ROWS = 800
MAX_PAGES = 60
DAYS = ("周一", "周二", "周三", "周四", "周五", "周六", "周日")
# key、名称、查询路径、来源页、官方固定参数、展示字段（首项为行标题）
LISTS = (
    ("grades", "课程成绩", "kscj/cjcx_list", "kscj/cjcx_frm",
     {"kksj": "", "kcxz": "", "kcsx": "", "kcmc": "", "xsfs": "all", "sfxsbcxq": "1"},
     (("kc_mc", "课程"), ("zcjstr", "成绩"), ("xf", "学分"), ("jd", "绩点"), ("xnxqid", "学期"),
      ("kch", "课程编号"), ("ksdw", "开课单位"), ("zxs", "学时"), ("cjbs", "成绩标识"), ("bcxq", "补重学期"))),
    ("exams", "考试安排", "xsks/xsksap_list", "xsks/xsksap_query", {"xnxqid": "", "xqlb": ""},
     (("kskcmc", "课程"), ("kssj", "考试时间"), ("js_mc", "教室"), ("zwh", "座位"), ("ksccmc", "场次"),
      ("ksxq", "考试校区"), ("xqmc", "校区"), ("kch", "课程编号"), ("jsxm", "教师"),
      ("zkzh", "准考证号"), ("bzywmc", "备注"))),
    ("enroll", "选课轮次", "xsxk/xklc_list_data", "xsxk/xklc_list", {},
     (("xklc_mc", "轮次"), ("xqmc", "学期"), ("xksj", "选课时间"))),
    ("notices", "教务公告", "ggly/ysgg_query", "ggly/ysgg_query", {"type": "list"},
     (("title", "标题"), ("gglbname", "类别"), ("cjr", "发布人"), ("cjsj", "发布时间"),
      ("ggnr", "公告正文"), ("content", "正文"))),
)
TABLES = (
    ("plan", "培养方案", "pyfa/topyfamx", ("课程名称", "课程", "课程类别", "课程性质", "课程模块")),
    ("delayed", "缓考记录", "kscj/hksq_query", ("课程名称", "考试课程", "缓考课程", "课程")),
    ("social", "社会考试", "xsdjks/xsdjks_list", ("考试名称", "考试项目", "报名项目", "考试类型", "考试级别")),
)
# 仅保留教务目录字段。操作链接、表单与隐藏输入不进入快照。
EXTRA_COLUMNS = set("课程编号 课程代码 学分 学时 总学时 学期 开课学期 建议修读学期 课程性质 课程类别 课程属性 考核方式 考核类型 开课单位 开课部门 课程模块 课程类型 培养环节 修读要求 选修要求 方向 状态 审核状态 申请状态 报名状态 报名时间 报名开始时间 报名结束时间 开始时间 结束时间 考试时间 考试日期 考试地点 申请时间 考试等级 考试校区 学分要求 已获学分 必选学分 选修学分 是否必修 实验学时 理论学时 教学班 学分类型 完成状态 要求学分 已修学分 尚缺学分 成绩 考试成绩 考场 座位号 学年学期 开课学院 报名截止时间 审核结果 备注".split())
STATES = {
    "ready": "", "empty": "学校当前没有返回记录", "partial": "仅显示已读取的记录",
    "official": "此页需在学校系统中继续查看", "unavailable": "学校接口暂时不可用",
    "expired": "教务登录状态已失效",
}


def clean(value):
    if value is None or isinstance(value, (dict, list, bool)):
        return ""
    text = str(value)
    if re.search(r"</?[a-zA-Z][\w:-]*(?:\s|/?>)", text):
        text = jwxt._text_only(re.sub(r"<(script|style)\b[^>]*>.*?</\1\s*>", "", text, flags=re.I | re.S))
    text = " ".join(text.split())
    return text if len(text) <= 2000 else text[:1999] + "…"


def section(key, title):
    return {"id": key, "title": title, "state": "unavailable", "note": STATES["unavailable"],
            "items": [], "bars": [], "summary": "", "total": None}


def status(part, state):
    part.update(state=state, note=STATES[state])
    return part


def record(pairs):
    if not any(value for _, value in pairs):
        return None
    return {"title": pairs[0][1] or "未命名记录",
            "detail": "\n".join(f"{label}　{value}" for label, value in pairs[1:] if value)}


def read(session, path, referer, params, deadline):
    remaining = deadline - time.monotonic()
    if remaining < 1:
        raise TimeoutError
    base = jwxt.BASE_URL + "/jsxsd/"
    response = session.get(base + path, params=params, allow_redirects=False,
                           headers={"Referer": base + referer, "X-Requested-With": "XMLHttpRequest"},
                           timeout=min(8, remaining))
    if response.status_code in (301, 302, 303, 307, 308, 401):
        raise jwxt.LoginError("session")
    response.raise_for_status()
    if not response.encoding or response.encoding.lower() == "iso-8859-1":
        response.encoding = response.apparent_encoding or "utf-8"
    if jwxt._looks_like_any_login(response.text):
        raise jwxt.LoginError("session")
    return response


class VisibleTable(HTMLParser):
    """按单元格恢复可见的表格，布局表和内层数据表分别解析。"""
    def __init__(self):
        super().__init__()
        self.tables = []
        self.stack = []
        self.hidden = 0
        self.next_links = []
        self.anchor = None

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "select", "button", "textarea"):
            self.hidden += 1
        if self.hidden:
            return
        if tag == "a":
            attr = dict(attrs)
            disabled = attr.get("aria-disabled") == "true" or "disabled" in (attr.get("class") or "").lower()
            if not disabled:
                self.anchor = (attr.get("href") or "", [attr.get(k) or "" for k in ("rel", "aria-label", "title")])
        if tag == "table":
            self.stack.append({"rows": [], "row": None, "cell": None, "spans": {}})
        if not self.stack:
            return
        table = self.stack[-1]
        if tag == "tr":
            table["row"] = []
        elif tag in ("td", "th") and table["row"] is not None:
            table["cell"] = []
            attr = dict(attrs)
            for key in ("rowspan", "colspan"):
                raw = attr.get(key) or "1"
                table[key] = min(int(raw), 64) if re.fullmatch(r"[1-9]\d?", raw) else 1
        elif tag == "br" and table["cell"] is not None:
            table["cell"].append(" ")

    def handle_data(self, data):
        if self.anchor and not self.hidden:
            self.anchor[1].append(data)
        if self.stack and not self.hidden and self.stack[-1]["cell"] is not None:
            self.stack[-1]["cell"].append(data)

    def handle_endtag(self, tag):
        if tag in ("script", "style", "select", "button", "textarea"):
            self.hidden = max(0, self.hidden - 1)
            return
        if tag == "a" and self.anchor:
            href, labels = self.anchor
            if re.search(r"下一?页|\bnext\b", " ".join(labels), re.I):
                self.next_links.append(href)
            self.anchor = None
        if self.hidden or not self.stack:
            return
        table = self.stack[-1]
        if tag == "table":
            self.tables.append(self.stack.pop()["rows"])
        elif tag in ("td", "th") and table["cell"] is not None and table["row"] is not None:
            table["row"].append((clean("".join(table["cell"])), table["colspan"], table["rowspan"]))
            table["cell"] = None
        elif tag == "tr" and table["row"] is not None:
            index = len(table["rows"])
            spans = table["spans"]
            values = {col: value for col, (end, value) in spans.items() if end > index}
            cursor = 0
            for text, width, height in table["row"]:
                while cursor in values:
                    cursor += 1
                for offset in range(width):
                    value = "" if offset else text
                    values[cursor] = value
                    if height > 1:
                        spans[cursor] = (index + height, value)
                    cursor += 1
            table["rows"].append([values.get(i, "") for i in range(max(values, default=-1) + 1)])
            table["row"] = None


def table_rows(part, body, names, page_number=1):
    parser = VisibleTable()
    parser.feed(body)
    matched = explicit_empty = clipped = False
    for table in parser.tables:
        header = []
        for values in table:
            if any(name in values for name in names):
                header = values
                matched = True
                continue
            if not header:
                continue
            if any(re.fullmatch(r"(暂无|没有|无)(相关)?(记录|数据|结果)[！!。]?", v) for v in values):
                explicit_empty = True
                continue
            fields = dict(zip(header, values))
            primary = next((k for k in names if fields.get(k)), None)
            if primary is None:
                continue
            pairs = [(primary, fields[primary])] + [(k, v) for k, v in fields.items()
                                                     if k != primary and k in EXTRA_COLUMNS and v]
            if len(part["items"]) >= MAX_ROWS:
                clipped = True
                break
            part["items"].append(record(pairs))
    if part["items"]:
        pages = [int(n) for n in re.findall(r"共\s*(\d{1,5})\s*页", body)]
        more = parser.next_links or any(page_number < n for n in pages)
        status(part, "partial" if clipped or more else "ready")
    else:
        status(part, "empty" if matched and explicit_empty else "official")
    return parser.next_links


def follow_table_pages(session, part, links, path, names, deadline):
    base = jwxt.BASE_URL + "/jsxsd/" + path
    seen_pages = {1}
    fingerprints = {tuple((r["title"], r["detail"]) for r in part["items"])}
    for _ in range(1, MAX_PAGES):
        if not links or len(set(links)) != 1 or len(part["items"]) >= MAX_ROWS:
            break
        target = urlsplit(urljoin(base, links[0]))
        if target.scheme + "://" + target.netloc + target.path != base or target.fragment:
            break
        params = parse_qsl(target.query, keep_blank_values=True)
        if not params or any(k.lower() not in ("page", "pagenum", "pageno", "currentpage", "pagesize")
                             or not re.fullmatch(r"[1-9]\d{0,3}", v) for k, v in params):
            break
        numbers = [int(v) for k, v in params if k.lower() != "pagesize"]
        if len(numbers) != 1 or numbers[0] in seen_pages:
            break
        seen_pages.add(numbers[0])
        page = section(part["id"], part["title"])
        body = read(session, path, path, dict(params), deadline).text
        links = table_rows(page, body, names, numbers[0])
        fingerprint = tuple((r["title"], r["detail"]) for r in page["items"])
        if not fingerprint or fingerprint in fingerprints:
            break
        fingerprints.add(fingerprint)
        remaining = MAX_ROWS - len(part["items"])
        part["items"].extend(page["items"][:remaining])
        if len(page["items"]) > remaining:
            break
        status(part, page["state"])
        if part["state"] != "partial":
            break


def linked_table(body, path, names):
    """识别本页显式声明的查询表与可见列。只接受同栏目内的只读列表。"""
    base = jwxt.BASE_URL + "/jsxsd/"
    module = path.split("/", 1)[0]
    candidates = set()
    for raw in re.findall(r"""(?:\burl\s*:|\bdata-url\s*=)\s*["']([^"'{}+]+)["']""", body, re.I):
        url = urlsplit(urljoin(base + path, raw))
        if url.scheme + "://" + url.netloc != jwxt.BASE_URL or url.fragment:
            continue
        pattern = r"/jsxsd/" + re.escape(module) + r"/[a-z0-9_]*(?:_list(?:_data)?|_query_data)(?:\.do)?"
        if not re.fullmatch(pattern, url.path, re.I) or url.path == "/jsxsd/" + path:
            continue
        params = parse_qsl(url.query, keep_blank_values=True)
        if params and params != [("type", "list")]:
            continue
        candidates.add((url.path[len("/jsxsd/"):], tuple(params)))
    if len(candidates) != 1:
        return None
    columns = {}
    for obj in re.findall(r"\{[^{}]{1,600}\}", body):
        field = re.search(r"""["']?\bfield["']?\s*:\s*['"]([a-zA-Z0-9_]+)['"]""", obj)
        title = re.search(r"""["']?\btitle["']?\s*:\s*['"]([^'"]+)['"]""", obj)
        if field and title and title[1] in (*names, *EXTRA_COLUMNS):
            columns[title[1]] = field[1]
    primary = next((n for n in names if n in columns), None)
    if not primary:
        return None
    endpoint, params = candidates.pop()
    labels = [primary] + [label for label in columns if label != primary]
    return endpoint, path, dict(params), [(columns[label], label) for label in labels]


def list_rows(session, part, spec, deadline):
    key, _, path, referer, params, columns = spec
    scores = []
    groups = Counter()
    group_by = {"enroll": ("学期", "xqmc"), "notices": ("公告类别", "gglbname"), "exams": ("考试校区", "ksxq")}.get(key)
    slices = set()
    seen = 0
    skipped = False
    for page in range(1, MAX_PAGES + 1):
        response = read(session, path, referer, dict(params, pageNum=page, pageSize=PAGE_SIZE), deadline)
        data = response.json()
        if not isinstance(data, dict) or str(data.get("code", "0")) != "0" or "data" not in data:
            raise ValueError("envelope")
        rows = data["data"]
        if rows in (None, ""):
            rows = []
        if not isinstance(rows, list):
            raise ValueError("rows")
        raw_count = clean(data.get("count"))
        if re.fullmatch(r"\d{1,9}", raw_count):
            part["total"] = int(raw_count)
        signature = sha256(json.dumps(rows, sort_keys=True, ensure_ascii=False).encode("utf-8")).digest()
        if rows and signature in slices:
            return status(part, "partial")
        slices.add(signature)
        clipped = False
        for raw in rows:
            if len(part["items"]) >= MAX_ROWS:
                clipped = True
                break
            item = record([(label, clean(raw.get(k))) for k, label in columns]) if isinstance(raw, dict) else None
            if item is None:
                skipped = True
                continue
            part["items"].append(item)
            if group_by and clean(raw.get(group_by[1])):
                groups[clean(raw[group_by[1]])] += 1
            if key == "grades":
                score = clean(raw.get("zcjstr"))
                if re.fullmatch(r"\d{1,3}(?:\.\d+)?", score) and 0 <= float(score) <= 100:
                    scores.append(float(score))
        seen += len(rows)
        if scores:
            bands = Counter(0 if s < 60 else min(4, math.floor((s-60)/10)+1) for s in scores)
            part["bars"] = [{"label": label, "count": bands[i]}
                            for i, label in enumerate(("低于60", "60–69", "70–79", "80–89", "90–100"))]
            part["summary"] = f"数值成绩 {len(scores)} 门 · 算术均分 {sum(scores)/len(scores):.1f}"
        if groups:
            shown = groups.most_common(6)
            other = sum(groups.values()) - sum(n for _, n in shown)
            part["bars"] = [{"label": label, "count": n} for label, n in shown]
            if other:
                part["bars"].append({"label": "其他", "count": other})
            part["summary"] = "按" + group_by[0] + "统计已读记录"
        if clipped:
            return status(part, "partial")
        total = part["total"]
        if (total is not None and seen >= total) or not rows:
            if skipped or (total is not None and seen != total):
                return status(part, "partial")
            return status(part, "ready" if part["items"] else "empty")
    return status(part, "partial")


class TermChoices(HTMLParser):
    def __init__(self):
        super().__init__()
        self.active = False
        self.terms = []
        self.selected = ""

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "select":
            self.active = (attr.get("name") or attr.get("id") or "").lower() in ("xnxq01id", "xnxqid", "xnxq")
        if self.active and tag == "option":
            term = attr.get("value") or ""
            if re.fullmatch(r"\d{4}-\d{4}-[123]", term):
                if term not in self.terms:
                    self.terms.append(term)
                if "selected" in attr:
                    self.selected = term

    def handle_endtag(self, tag):
        if tag == "select":
            self.active = False


def timetable(session, part, term, term_start, deadline):
    path = "xskb/xskb_list.do"
    terms = [term]
    counts = Counter()
    seen_tables = set()
    empty_terms = loaded_terms = 0
    for i, semester in enumerate(terms):
        body = read(session, path, path, {"viweType": "0", "xnxq01id": semester}, deadline).text
        menu = TermChoices()
        menu.feed(body)
        if i == 0:
            terms.extend(t for t in menu.terms if t != term)
        if menu.selected and menu.selected != semester:
            continue
        if (re.search(r"(?:暂无|没有)(?:个人)?(?:课表数据|排课记录|课程安排)", body)
                or (jwxt._looks_like_timetable(body) and re.search(r">\s*(?:暂无|没有)数据\s*<", body))):
            empty_terms += 1
            continue
        if not jwxt._looks_like_timetable(body):
            continue
        try:
            courses = jwxt.parse_timetable(body, term_start)["c"]
        except jwxt.ParseError:
            continue
        fingerprint = sha256(json.dumps(courses, sort_keys=True).encode()).digest()
        if not menu.selected and fingerprint in seen_tables:
            continue
        seen_tables.add(fingerprint)
        loaded_terms += 1
        remaining = MAX_ROWS - len(part["items"])
        for course in courses[:remaining]:
            day = DAYS[course["day"]]
            counts[day] += 1
            pairs = (("课程", clean(course["name"])), ("学期", semester),
                     ("上课时间", f"{day} 第{course['start']}–{course['end']}节"),
                     ("周次", clean(course.get("weeks"))), ("教室", clean(course.get("room"))),
                     ("教师", clean(course.get("teacher"))))
            part["items"].append(record(pairs))
        part["summary"] = f"已读取 {loaded_terms} 个学期 · 按星期统计排课条目"
        part["bars"] = [{"label": day, "count": counts[day]} for day in DAYS]
        if len(courses) > remaining or (len(part["items"]) >= MAX_ROWS and i + 1 < len(terms)):
            return status(part, "partial")
    if part["items"]:
        return status(part, "ready" if loaded_terms + empty_terms == len(terms) else "partial")
    return status(part, "empty" if empty_terms == len(terms) else "official")


# 学生主页明确列出这些只读查询时再显示，可见栏目因账号而异。
MENU_QUERIES = (
    ("my_enrollment", ("个人选课结果", "我的选课结果", "选课结果查询"), ("课程名称", "课程", "教学班")),
    ("credit_progress", ("学分修读进度", "学分完成情况", "个人学分查询", "学分完成情况查询"), ("课程类别", "课程模块", "学分类型", "培养环节")),
    ("level_scores", ("等级考试成绩", "等级考试成绩查询", "社会考试成绩查询"), ("考试名称", "考试项目", "考试级别")),
    ("makeup_exams", ("个人补考安排", "补考安排查询", "我的补考安排"), ("课程名称", "考试课程", "课程")),
)


class StudentMenu(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.anchor = None

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            attr = dict(attrs)
            self.anchor = (attr.get("href") or "", attr.get("title") or "", [])

    def handle_data(self, data):
        if self.anchor:
            self.anchor[2].append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self.anchor:
            href, title, words = self.anchor
            self.links.append((href, clean("".join(words)) or clean(title)))
            self.anchor = None


def discover_sections(session, deadline):
    home = "framework/xsMainV.jsp"
    parser = StudentMenu()
    try:
        parser.feed(read(session, home, home, {}, min(deadline, time.monotonic() + 4)).text)
    except Exception:
        return []
    available = {}
    for href, label in parser.links:
        spec = next((s for s in MENU_QUERIES if label in s[1]), None)
        if not spec:
            continue
        url = urlsplit(urljoin(jwxt.MAIN_PAGE_URL, href))
        if url.scheme + "://" + url.netloc != jwxt.BASE_URL or url.query or url.fragment:
            continue
        if not re.fullmatch(r"/jsxsd/[a-z0-9_]+/[a-z0-9_]*(?:cx|query|list|_frm)(?:\.do)?", url.path, re.I):
            continue
        if re.search(r"save|submit|delete|insert|update|apply|export|import", url.path, re.I):
            continue
        available.setdefault(spec[0], (spec[0], label, url.path[len("/jsxsd/"):], spec[2]))
    return list(available.values())


def collect(session, term, term_start):
    deadline = time.monotonic() + 100
    parts = []
    sources = (*LISTS, ("timetable", "个人课表"), *TABLES, *discover_sections(session, deadline))
    for i, spec in enumerate(sources):
        section_deadline = deadline - (len(sources) - i - 1) * 4
        key, title = spec[:2]
        part = section(key, title)
        parts.append(part)
        try:
            if key == "timetable":
                timetable(session, part, term, term_start, section_deadline)
            elif len(spec) == 4:
                path, names = spec[2:]
                body = read(session, path, path, {}, section_deadline).text
                links = table_rows(part, body, names)
                if part["state"] in ("official", "partial"):
                    linked = linked_table(body, path, names)
                    if linked:
                        paged = section(key, title)
                        try:
                            list_rows(session, paged, (key, title, *linked), section_deadline)
                        finally:
                            if paged["items"] or (not part["items"] and paged["state"] == "empty"):
                                if paged["state"] == "unavailable":
                                    status(paged, "partial")
                                part.update(paged)
                    elif links and part["state"] == "partial":
                        follow_table_pages(session, part, links, path, names, section_deadline)
            else:
                list_rows(session, part, spec, section_deadline)
        except jwxt.LoginError:
            status(part, "partial" if part["items"] else "expired")
        except Exception:
            # 每一栏独立，异常可能含原始响应或请求上下文，均不写日志。
            status(part, "partial" if part["items"] else "unavailable")
    return {"version": 1, "fetchedAt": datetime.now(timezone.utc).isoformat(), "sections": parts}


def run_job(cloud, decrypt, term_config):
    code, job = cloud.admin("rpc/jw_query_claim", {}, "POST")
    if code != 200 or not isinstance(job, dict):
        return "idle" if code in (200, 204) else "unavailable"
    try:
        receipt, password = decrypt(job["cipher"]).split(":", 1)
        if not receipt or not password:
            return "unavailable"
    except Exception:
        return "unavailable"
    payload = None
    reason = "school"
    try:
        try:
            session = jwxt.sso_login_http(job["sid"], password, timeout=15, save_cookies=False)
        finally:
            del password
        with session:
            payload = collect(session, *term_config())
        reason = ""
    except jwxt.LoginError as exc:
        reason = "verification" if "验证码" in str(exc) else "login"
    except Exception:
        pass
    args = {"p_id": job["id"], "p_lease": receipt, "p_result": payload, "p_reason": reason}
    for _ in range(2):
        code, accepted = cloud.admin("rpc/jw_query_finish", args, "POST")
        if code == 200:
            return ("done" if payload else "failed") if accepted else "expired"
    return "unavailable"
