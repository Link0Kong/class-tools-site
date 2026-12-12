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
from dashboard_views import DAYS, TERM_FIELDS, enrich, first, grade_charts


PAGE_SIZE = 50
MAX_ROWS = 800
MAX_PAGES = 60
# key、名称、查询路径、来源页、官方固定参数、展示字段（首项为行标题）
LISTS = (
    ("grades", "课程成绩", "kscj/cjcx_list", "kscj/cjcx_frm",
     {"kksj": "", "kcxz": "", "kcsx": "", "kcmc": "", "xsfs": "all", "sfxsbcxq": "1"},
     (("kc_mc", "课程"), ("zcjstr", "成绩"), ("xf", "学分"), ("jd", "绩点"), ("xnxqid", "学期"),
      ("kch", "课程编号"), ("ksdw", "开课单位"), ("zxs", "学时"), ("cjbs", "成绩标识"), ("bcxq", "补重学期"))),
    ("exams", "考试安排", "xsks/xsksap_list", "xsks/xsksap_query", {"xnxqid": "", "xqlb": ""},
     (("kskcmc", "课程"), ("kssj", "考试时间"), ("js_mc", "教室"), ("zwh", "座位"), ("ksccmc", "场次"),
      ("ksxq", "考试校区"), ("xqmc", "校区"), ("kch", "课程编号"), ("jsxm", "教师"),
      ("zkzh", "准考证号"), ("bzywmc", "备注"), ("考试状态","考试状态"), ("状态","状态"))),
    ("enroll", "选课轮次", "xsxk/xklc_list_data", "xsxk/xklc_list", {},
     (("xklc_mc", "轮次"), ("xqmc", "学期"), ("xksj", "选课时间"), ("选课状态", "选课状态"), ("状态","状态"))),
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
EXTRA_COLUMNS.update("课程名称 课程 平时成绩 期中成绩 期末成绩 实验成绩 总评成绩 卷面成绩 补考成绩 重修成绩 绩点 选课状态 修读状态 修读学期 课程英文名称 任课教师 教师 教室 校区 上课时间 上课地点 周次 节次 应修学分 获得学分 考试名称 考试类型 考试级别 报名项目 毕业要求 审核项目 教材名称 出版社 作者 ISBN 领取状态 选订状态 考勤日期 考勤状态 考勤类型 实践项目 实践类型 实践单位 异动类型 学籍异动类别 生效学期 生效日期".split())
PROFILE_FIELDS = set("院系 学院 专业 专业方向 年级 行政班 班级 学制 学历 培养层次 培养方式 学籍状态 在校状态 入学日期 入学时间 预计毕业日期 毕业时间 校区".split())
EXTRA_COLUMNS.update("考试状态 轮次状态 考试场地 发证单位 证书类别 证书级别 课程组 课程归属 课程属性 考试性质 考试方式 成绩性质 成绩标记 是否通过 考试周 考试场次 座位 发布日期 考试成绩 取得学分 课程目标 课程简介 教学周 起止周 教学地点 课程学分 已获学时 已修学时 要求学时 实习单位 实习项目 学时类型 活动名称 活动类型 项目名称 项目类别 学分认定类型 认定学分 获奖等级 竞赛名称 证书名称 取得日期 评教状态 评教时间 学分认定结果 课程大类 选课轮次 选课时间".split())
STATES = {
    "ready": "", "empty": "学校当前没有返回记录", "partial": "仅显示已读取的记录",
    "official": "暂时无法识别学校返回的内容，请稍后重试", "unavailable": "学校接口暂时不可用",
    "expired": "教务登录状态已失效",
}


def clean(value):
    if value is None or isinstance(value, (dict, list, bool)):
        return ""
    text = str(value)
    if re.search(r"</?[a-zA-Z][\w:-]*(?:\s|/?>)", text):
        parser = PlainText()
        parser.feed(text)
        text = "".join(parser.words)
    text = " ".join(text.split())
    return text if len(text) <= 2000 else text[:1999] + "…"


def section(key, title):
    return {"id": key, "title": title, "state": "unavailable", "note": STATES["unavailable"],
            "items": [], "bars": [], "summary": "", "total": None}


def status(part, state):
    part.update(state=state, note=STATES[state])
    return part


def record(pairs):
    fields = {}
    for label, value in pairs:
        if value and not fields.get(label):
            fields[label] = value
    if not fields:
        return None
    primary = pairs[0][0]
    return {"title": fields.get(primary, "未命名记录"), "_fields": fields,
            "detail": "\n".join(f"{label}　{value}" for label, value in fields.items() if label != primary)}


def profile_rows(part, tables):
    fields = {}
    for table in tables:
        for cells in table:
            for i in range(0, len(cells) - 1, 2):
                label = cells[i].strip().rstrip("：:").strip()
                value = cells[i+1]
                if label in PROFILE_FIELDS and value and value.rstrip("：:") not in PROFILE_FIELDS:
                    fields[label] = value
    if fields:
        part["items"].append(record([("档案", "在校学籍")] + list(fields.items())))
        status(part, "ready")
    return bool(fields)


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


VOID_TAGS = set("area base br col embed hr img input link meta param source track wbr".split())


def hidden_element(tag, attr):
    return (tag in ("script", "style", "template", "select", "button", "textarea") or "hidden" in attr
            or (attr.get("aria-hidden") or "").lower() == "true"
            or re.search(r"(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b", attr.get("style") or "", re.I))


class VisibleContent(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hidden_tags = []

    def skip_start(self, tag, attr):
        if self.hidden_tags or hidden_element(tag, attr):
            if tag not in VOID_TAGS:
                self.hidden_tags.append(tag)
            return True
        return False

    def skip_end(self, tag):
        if not self.hidden_tags:
            return False
        if tag in self.hidden_tags:
            while self.hidden_tags.pop() != tag:
                pass
        return True


class PlainText(VisibleContent):
    def __init__(self):
        super().__init__()
        self.words = []

    def handle_starttag(self, tag, attrs):
        if not self.skip_start(tag, dict(attrs)) and tag in ("br", "p", "div", "li", "tr"):
            self.words.append(" ")

    def handle_endtag(self, tag):
        if not self.skip_end(tag) and tag in ("p", "div", "li", "tr"):
            self.words.append(" ")

    def handle_data(self, text):
        if not self.hidden_tags:
            self.words.append(text)


class VisibleTable(VisibleContent):
    """按单元格恢复可见的表格，布局表和内层数据表分别解析。"""
    def __init__(self):
        super().__init__()
        self.tables = []
        self.stack = []
        self.next_links = []
        self.anchor = None

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        was_hidden = bool(self.hidden_tags)
        if self.skip_start(tag, attr):
            if not was_hidden and tag in ("td", "th") and self.stack and self.stack[-1]["row"] is not None:
                self.stack[-1]["row"].append(("", self.span(attr, "colspan"), self.span(attr, "rowspan")))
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
                table[key] = self.span(attr, key)
        elif tag == "br" and table["cell"] is not None:
            table["cell"].append(" ")

    @staticmethod
    def span(attr, key):
        raw = attr.get(key) or "1"
        return min(int(raw), 64) if re.fullmatch(r"[1-9]\d?", raw) else 1

    def handle_data(self, data):
        if self.anchor and not self.hidden_tags:
            self.anchor[1].append(data)
        if self.stack and not self.hidden_tags and self.stack[-1]["cell"] is not None:
            self.stack[-1]["cell"].append(data)

    def handle_endtag(self, tag):
        if self.skip_end(tag):
            return
        if tag == "a" and self.anchor:
            href, labels = self.anchor
            if re.search(r"下一?页|\bnext\b", " ".join(labels), re.I):
                self.next_links.append(href)
            self.anchor = None
        if not self.stack:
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


def notice_target(row):
    """只跟随本条已收公告明确给出的校内阅读链接。"""
    menu = StudentMenu()
    menu.feed(str(row.get("title") or ""))
    hrefs = [href for href, _ in menu.links] + [row.get(k) for k in ("detailUrl", "detail_url", "href", "url")]
    base = jwxt.BASE_URL + "/jsxsd/ggly/ysgg_query"
    for href in hrefs:
        if not isinstance(href, str) or not href.strip():
            continue
        try:
            url = urlsplit(urljoin(base, href))
        except ValueError:
            continue
        if (url.scheme + "://" + url.netloc != jwxt.BASE_URL or url.fragment or
                not re.fullmatch(r"/jsxsd/ggly/(?:ysgg|gg)_(?:view|detail|ck|mx)(?:\.do)?", url.path)):
            continue
        query = parse_qsl(url.query, keep_blank_values=True)
        if (len(query) == 1 and query[0][0].lower() in ("id", "ggid", "gg01id")
                and re.fullmatch(r"[A-Za-z0-9_-]{1,64}", query[0][1])):
            return url.path[len("/jsxsd/"):], dict(query)
    return None


class NoticeBody(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.text = []

    def handle_starttag(self, tag, attrs):
        if tag == "br" and self.stack and self.stack[-1][1]:
            self.text.append(" ")
        if tag in VOID_TAGS:
            return
        attr = dict(attrs)
        labels = ((attr.get("id") or "") + " " + (attr.get("class") or "")).lower().split()
        hidden = (self.stack and self.stack[-1][2]) or tag == "form" or hidden_element(tag, attr)
        visible = (self.stack and self.stack[-1][1]) or tag == "article" or any(
            label in ("ggnr", "article-content", "notice-content", "notice-body") for label in labels)
        self.stack.append((tag, bool(visible and not hidden), bool(hidden)))

    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, -1, -1):
            if self.stack[i][0] == tag:
                if self.stack[i][1] and tag in ("p", "div", "li"):
                    self.text.append(" ")
                del self.stack[i:]
                break

    def handle_data(self, text):
        if self.stack and self.stack[-1][1]:
            self.text.append(text)


def hydrate_notices(session, part, deadline):
    for row in part["items"]:
        target = row.pop("_notice", None)
        if not target:
            continue
        try:
            path, params = target
            body = read(session, path, "ggly/ysgg_query", params, deadline).text
            article = NoticeBody()
            article.feed(body)
            content = clean("".join(article.text))
            if not content:
                table = VisibleTable()
                table.feed(body)
                content = next((cells[i+1] for rows in table.tables for cells in rows for i in range(len(cells)-1)
                                if cells[i].rstrip("：:") in ("公告正文", "公告内容", "正文") and cells[i+1]), "")
            if not content:
                status(part, "partial")
                continue
            row["_fields"]["公告正文"] = content
            row["detail"] = (row["detail"] + "\n公告正文　" + content).lstrip("\n")
        except Exception:
            status(part, "partial")


def table_rows(part, body, names, page_number=1):
    parser = VisibleTable()
    parser.feed(body)
    if part["id"] == "profile" and profile_rows(part, parser.tables):
        return []
    matched = explicit_empty = clipped = False
    for table in parser.tables:
        if any(set(row).intersection({"学号", "学生姓名", "学生学号", "学生名单", "身份证号"}) for row in table):
            continue
        header = []
        for values in table:
            labels = [v.strip().rstrip("：:").strip() for v in values]
            if any(name in labels for name in names):
                header = labels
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
            allowed = PROFILE_FIELDS if part["id"] == "profile" else EXTRA_COLUMNS
            pairs = [(primary, fields[primary])] + [(k, v) for k, v in fields.items()
                                                     if k != primary and k in allowed and v]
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


def declared_columns(body, allowed):
    columns = {}
    for obj in re.findall(r"\{[^{}]{1,900}\}", body):
        field = re.search(r"""["']?\bfield["']?\s*:\s*['"]([a-zA-Z0-9_]+)['"]""", obj)
        title = re.search(r"""["']?\btitle["']?\s*:\s*['"]([^'"]+)['"]""", obj)
        if field and title and title[1].strip() in allowed and not re.search(
                r"""["']?\b(?:hide|hidden)["']?\s*:\s*true\b""", obj, re.I):
            columns[title[1].strip()] = field[1]
    return columns


def linked_table(body, path, names, allowed=EXTRA_COLUMNS):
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
    columns = declared_columns(body, allowed.union(names))
    primary = next((n for n in names if n in columns), None)
    if not primary:
        return None
    endpoint, params = candidates.pop()
    labels = [primary] + [label for label in columns if label != primary]
    return endpoint, path, dict(params), [(columns[label], label) for label in labels]


def page_data(data):
    if not isinstance(data, dict) or str(data.get("code", "0")) not in ("0", "200") or data.get("success") is False:
        raise ValueError("envelope")
    payload = data["data"] if isinstance(data.get("data"), dict) else data
    key = next((k for k in ("rows", "data", "aaData", "records") if k in payload), None)
    if key is None:
        raise ValueError("envelope")
    rows = payload[key]
    if not isinstance(rows, list):
        raise ValueError("rows")
    total = next((clean(payload[k]) for k in ("count", "total", "recordsFiltered", "iTotalDisplayRecords",
                                              "recordsTotal", "iTotalRecords") if k in payload), "")
    return rows, int(total) if re.fullmatch(r"\d{1,9}", total) else None


def list_rows(session, part, spec, deadline, page_budget=None, first_response=None):
    key, _, path, referer, params, columns = spec
    scores = []
    groups = Counter()
    group_by = {"enroll": ("学期", "xqmc"), "notices": ("公告类别", "gglbname"), "exams": ("考试校区", "ksxq")}.get(key)
    slices = set()
    seen = 0
    skipped = False
    size = PAGE_SIZE
    paging = "page"
    for page in range(1, MAX_PAGES + 1):
        if page_budget is not None:
            if page_budget[0] <= 0:
                return status(part, "partial")
            page_budget[0] -= 1
        if paging == "offset":
            query = dict(params, start=seen, length=size, draw=page)
        elif paging == "legacy_offset":
            query = dict(params, iDisplayStart=seen, iDisplayLength=size, sEcho=page)
        else:
            query = dict(params, pageNum=page, pageSize=size)
        response = first_response if page == 1 and first_response is not None else read(session, path, referer, query, deadline)
        data = response.json()
        rows, total = page_data(data)
        if key not in FIXED_IDS and any(isinstance(row, dict) and
                {"学号","学生姓名","学生学号","学生名单","身份证号","studentName","studentId","xh","xsxm"}.intersection(row)
                for row in rows):
            part["items"].clear()
            part["total"] = None
            return status(part, "official")
        if total is not None:
            part["total"] = total
        if page == 1:
            if "iTotalRecords" in data or "iTotalDisplayRecords" in data:
                paging = "legacy_offset"
            elif "recordsTotal" in data or "recordsFiltered" in data:
                paging = "offset"
            if first_response is not None and rows:
                size = len(rows)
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
            if key == "notices" and not first(item["_fields"], "公告正文", "正文"):
                target = notice_target(raw)
                if target:
                    item["_notice"] = target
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


def direct_table(session, part, response, path, names, deadline):
    """菜单本身直接返回分页数据时，仅投影可识别的教务列。保留学校首页的实际页宽。"""
    if not response.text.lstrip().startswith("{"):
        return False
    try:
        rows, _ = page_data(response.json())
    except ValueError:
        return False
    allowed = PROFILE_FIELDS if part["id"] == "profile" else EXTRA_COLUMNS
    aliases = {"kcmc":"课程名称", "kc_mc":"课程名称", "kch":"课程编号", "xf":"学分", "jd":"绩点",
               "zcjstr":"成绩", "xnxqid":"学期", "zxs":"学时", "kssj":"考试时间", "js_mc":"教室",
               "kskcmc":"考试课程", "zwh":"座位", "ksccmc":"考试场次", "ksxq":"考试校区", "jsxm":"教师"}
    by_label = {label: [label] for label in (*names, *sorted(allowed))}
    for key, label in aliases.items():
        if label in by_label:
            by_label[label].append(key)
    columns = [(key, label) for label, source_keys in by_label.items() for key in source_keys]
    keys = {k for row in rows if isinstance(row, dict) for k in row}
    primary = next((column for column in columns if column[1] in names and column[0] in keys), None)
    if rows and primary is None:
        return False
    head = primary or (names[0], names[0])
    columns = [head] + [column for column in columns if column != head]
    list_rows(session, part, (part["id"], part["title"], path, path, {}, columns), deadline, first_response=response)
    return True


class TermChoices(HTMLParser):
    def __init__(self, names=("xnxq01id", "xnxqid", "xnxq")):
        super().__init__()
        self.active = False
        self.terms = []
        self.selected = ""
        self.names = names
        self.all_option = False
        self.blank_option = False

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "select":
            self.active = (attr.get("name") or attr.get("id") or "").lower() in self.names
        if self.active and tag == "option":
            term = attr.get("value") or ""
            self.blank_option = not term
            if re.fullmatch(r"\d{4}-\d{4}-[123]", term):
                if term not in self.terms:
                    self.terms.append(term)
                if "selected" in attr:
                    self.selected = term

    def handle_data(self, data):
        if self.active and self.blank_option and ("全部" in data or "所有" in data):
            self.all_option = True

    def handle_endtag(self, tag):
        if tag in ("select", "option"):
            self.blank_option = False
        if tag == "select":
            self.active = False


def read_list_source(session, part, spec, deadline):
    key, title, path, referer, params, columns = spec
    term_key = {"grades": "kksj", "exams": "xnxqid"}.get(key)
    choices = TermChoices((term_key,))
    if path != referer:
        try:
            form = read(session, referer, referer, {}, min(deadline - 2, time.monotonic() + 3)).text
            choices.feed(form)
            grid = linked_table(form, referer, ("课程名称", "考试课程", "课程", "轮次"))
            if grid and grid[0] == path:
                known = {name for name, _ in columns}
                columns = (*columns, *((name, label) for name, label in grid[3] if name not in known))
        except jwxt.LoginError:
            raise
        except Exception:
            pass
    budget = [MAX_PAGES]
    spec = (key, title, path, referer, params, columns)
    try:
        list_rows(session, part, spec, deadline, budget)
    except jwxt.LoginError:
        raise
    except Exception:
        if choices.all_option or not choices.terms:
            raise
        # 必选学期的学校可能拒绝空参数，随后按表单的所有有效选项读取。
        if part["items"]:
            status(part, "partial")
    if not choices.terms or choices.all_option:
        return

    # 有些学校的空参数表示当前学期。合并来源页提供的学期，保留一页内真实重复的行。
    # 同一无学期记录出现在多次不同学期查询中时，无从判断归属。
    records, claims = {}, {}
    incomplete = part["state"] == "partial"

    def merge(rows, semester):
        nonlocal incomplete
        occurrences = Counter()
        for row in rows:
            signature = (row["title"], row["detail"])
            occurrences[signature] += 1
            identity = (*signature, occurrences[signature])
            if identity not in records and len(records) >= MAX_ROWS:
                incomplete = True
                break
            records.setdefault(identity, row)
            if semester:
                claims.setdefault(identity, set()).add(semester)

    merge(part["items"], "")
    for semester in choices.terms:
        if budget[0] <= 0 or time.monotonic() + 1 >= deadline or len(records) >= MAX_ROWS:
            incomplete = True
            break
        scoped = section(key, title)
        try:
            list_rows(session, scoped, (*spec[:4], {**params, term_key: semester}, columns), deadline, budget)
        except jwxt.LoginError:
            if not records and not scoped["items"]:
                return status(part, "expired")
            incomplete = True
            merge(scoped["items"], semester)
            break
        except Exception:
            incomplete = True
        merge(scoped["items"], semester)
        incomplete |= scoped["state"] not in ("empty", "ready")
    for identity, semesters in claims.items():
        row = records[identity]
        term = first(row["_fields"], *TERM_FIELDS)
        if len(semesters) > 1 or (term in choices.terms and term not in semesters):
            incomplete = True
        elif not term:
            assigned = next(iter(semesters))
            row["_fields"]["学期"] = assigned
            row["detail"] = (row["detail"] + "\n学期　" + assigned).lstrip("\n")
    part["items"] = list(records.values())
    part["total"] = None
    # 老客户端仍读取全栏的 bars/summary。
    if key == "grades" and records:
        metrics, charts = grade_charts(part["items"], False)
        if charts:
            part["bars"] = [{"label": point["label"], "count": int(point["value"])} for point in charts[0]["points"]]
            part["summary"] = "数值成绩 " + metrics[0]["value"] + " · 算术均分 " + metrics[1]["value"]
    elif key == "exams":
        groups = Counter(first(row["_fields"], "考试校区", "校区") for row in records.values())
        groups.pop("", None)
        part["bars"] = [{"label": group, "count": n} for group, n in groups.most_common()]
        part["summary"] = "按考试校区统计已读记录" if groups else ""
    return status(part, "partial" if incomplete else ("ready" if records else "empty"))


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
        for course in sorted(courses[:remaining], key=lambda c: (c["day"], c["start"], c["end"])):
            day = DAYS[course["day"]]
            counts[day] += 1
            pairs = (("课程", clean(course["name"])), ("学期", semester),
                     ("上课时间", f"{day} 第{course['start']}–{course['end']}节"),
                     ("周次", clean(course.get("weeks"))), ("教室", clean(course.get("room"))),
                     ("教师", clean(course.get("teacher"))))
            row = record(pairs)
            if pairs[3][1]:
                row["weeks"] = sorted(jwxt._weeks_from_text(jwxt._num_norm(pairs[3][1])))
            part["items"].append(row)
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
    ("profile", ("学籍信息查询", "个人学籍信息", "我的学籍信息", "学籍卡片"), ("专业", "学院", "年级")),
    ("graduation", ("毕业审核查询", "个人毕业审核", "毕业资格审核结果", "毕业审核结果查询"), ("审核项目", "毕业要求", "培养环节", "课程类别")),
    ("retakes", ("个人重修记录", "重修成绩查询", "个人重修课程查询"), ("课程名称", "课程")),
    ("textbooks", ("个人教材查询", "教材领用查询", "我的教材", "个人教材选订结果"), ("教材名称", "课程名称")),
    ("attendance", ("个人考勤查询", "我的考勤记录", "个人考勤明细"), ("课程名称", "考勤日期", "课程")),
    ("practice", ("个人实践记录", "实践成绩查询", "个人实习查询"), ("实践项目", "课程名称", "实践单位")),
    ("changes", ("学籍异动查询", "个人学籍异动", "学籍异动记录查询"), ("异动类型", "学籍异动类别", "生效学期")),
    ("recognition", ("个人学分认定记录", "学分认定结果查询", "我的学分认定查询"), ("项目名称", "课程名称", "活动名称", "学分认定类型")),
    ("certificates", ("个人证书查询", "我的获证记录", "个人获证信息查询"), ("证书名称", "考试名称", "项目名称")),
    ("evaluation", ("个人评教结果查询", "我的评教记录", "评教状态查询"), ("课程名称", "课程", "教学班")),
    ("competitions", ("我的竞赛记录", "个人竞赛获奖查询"), ("竞赛名称", "项目名称", "活动名称")),
)


class StudentMenu(VisibleContent):
    def __init__(self):
        super().__init__()
        self.links = []
        self.anchor = None

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if self.skip_start(tag, attr):
            return
        if tag == "a":
            self.anchor = (attr.get("data-href") or attr.get("data-url") or attr.get("href") or "",
                           attr.get("title") or "", [])

    def handle_data(self, data):
        if self.anchor and not self.hidden_tags:
            self.anchor[2].append(data)

    def handle_endtag(self, tag):
        if self.skip_end(tag):
            return
        if tag == "a" and self.anchor:
            href, title, words = self.anchor
            self.links.append((href, clean("".join(words)) or clean(title)))
            self.anchor = None


ROOM_LABELS = ("空闲教室查询", "空教室查询", "教室空闲查询", "空闲教室", "可用教室查询")


def discover_sections(session, deadline, *, rooms=False, strict=False):
    home = "framework/xsMainV.jsp"
    parser = StudentMenu()
    try:
        parser.feed(read(session, home, home, {}, min(deadline, time.monotonic() + 4)).text)
    except Exception:
        if strict:
            raise
        return []
    if strict and not parser.links:
        raise ValueError("menu")
    available = {}
    for href, label in parser.links:
        if rooms:
            if label not in ROOM_LABELS:
                continue
            spec = ("rooms", (label,), ())
        else:
            spec = next((s for s in MENU_QUERIES if label in s[1]), None)
        if not spec:
            if (not re.fullmatch(r"(?:我的|本人|个人)[\u4e00-\u9fff]{2,22}", label)
                    or not re.search(r"课程|成绩|考试|学分|修读|选课|实践|教材|考勤|培养|学时|实习|竞赛|证书|活动", label)
                    or re.search(r"申请|报名|办理|修改|评价|名单|排名|导出|班级|全校|提交|登记|审批|删除", label)):
                continue
            spec = ("personal_" + sha256(label.encode()).hexdigest()[:12], (label,),
                    ("课程名称", "课程", "考试名称", "考试项目", "实践项目", "教材名称", "课程模块", "培养环节",
                     "竞赛名称", "活动名称", "项目名称", "实习项目", "证书名称", "学时类型", "学分类型"))
        try:
            url = urlsplit(urljoin(jwxt.MAIN_PAGE_URL, href))
        except ValueError:
            continue
        if url.scheme + "://" + url.netloc != jwxt.BASE_URL or url.query or url.fragment:
            continue
        if not re.fullmatch(r"/jsxsd/[a-z0-9_]+/[a-z0-9_]*(?:cx|query|list|_frm|mx|xx|ck)(?:\.do|\.jsp)?", url.path, re.I):
            continue
        if re.search(r"save|submit|delete|insert|update|apply|export|import|admin|roster|rank|cancel|modify", url.path, re.I):
            continue
        available.setdefault(spec[0], (spec[0], label, url.path[len("/jsxsd/"):], spec[2]))
    return list(available.values())


FIXED = (*LISTS, ("timetable", "个人课表"), *TABLES)
FIXED_IDS = {s[0] for s in FIXED}
MENU_NAMES = {s[0]: s[1][0] for s in MENU_QUERIES}


def query_sources(session, deadline, scope):
    """栏目编号只用于过滤，不作为访问地址。每次在本人的菜单内核对。"""
    if scope is None:
        wanted = FIXED_IDS | {"other"}
    else:
        wanted = set(scope["sections"])
        if not wanted or any(k not in FIXED_IDS | MENU_NAMES.keys() | {"other", "rooms"}
                             and not re.fullmatch("personal_[a-f0-9]{12}", k) for k in wanted):
            raise ValueError("scope")
    if "rooms" in wanted:
        if wanted != {"rooms"}:
            raise ValueError("scope")
        return [("rooms", "空教室")], []
    sources = [spec for spec in FIXED if spec[0] in wanted]
    requested = wanted - FIXED_IDS
    missing = []
    if requested:
        error = ""
        try:
            offered = discover_sections(session, deadline, strict=True)
        except jwxt.LoginError:
            offered, error = [], "登录已失效，请重新查询"
        except Exception:
            offered, error = [], "未能读取学校菜单，请稍后重试"
        sources.extend(spec for spec in offered if spec[0] in requested or "other" in requested)
        absent = requested - {"other"} - {spec[0] for spec in offered}
        if "other" in requested and (error or (not offered and scope is not None)):
            absent.add("other")
        for key in sorted(absent):
            item = section(key, MENU_NAMES.get(key, "其他教务栏目"))
            item["note"] = error or "本次学校菜单中未找到可识别的对应栏目"
            item["reason"] = "menu" if error else "not_offered"
            missing.append(item)
    return sources, missing


def collect(session, term, term_start, scope=None):
    deadline = time.monotonic() + 100
    parts = []
    sources, missing = query_sources(session, deadline, scope)
    for i, spec in enumerate(sources):
        remaining = len(sources) - i
        section_deadline = deadline - (remaining - 1) * min(4, max(0, deadline - time.monotonic()) / remaining)
        key, title = spec[:2]
        part = section(key, title)
        parts.append(part)
        try:
            if key == "rooms":
                from dashboard_rooms import read_rooms
                read_rooms(session, part, scope, section_deadline)
            elif key == "timetable":
                timetable(session, part, term, term_start, section_deadline)
            elif len(spec) == 4:
                path, names = spec[2:]
                response = read(session, path, path, {}, section_deadline)
                if direct_table(session, part, response, path, names, section_deadline):
                    continue
                body = response.text
                links = table_rows(part, body, names)
                if part["state"] in ("official", "partial"):
                    linked = linked_table(body, path, names, PROFILE_FIELDS if key == "profile" else EXTRA_COLUMNS)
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
                read_list_source(session, part, spec, section_deadline)
        except jwxt.LoginError:
            status(part, "partial" if part["items"] else "expired")
        except Exception:
            # 每一栏独立，异常可能含原始响应或请求上下文，均不写日志。
            status(part, "partial" if part["items"] else "unavailable")
        finally:
            part["readAt"] = datetime.now(timezone.utc).isoformat()
    parts.extend(missing)
    for part in parts:
        if part["state"] == "official":
            part["state"] = "unavailable"
            part["reason"] = "unrecognized"
        if part["id"] == "notices":
            hydrate_notices(session, part, deadline)
            part["readAt"] = datetime.now(timezone.utc).isoformat()
    fetched = datetime.now(timezone.utc)
    return {"version": 1, "fetchedAt": fetched.isoformat(), "agenda": enrich(parts, fetched), "sections": parts}


def run_job(cloud, decrypt, term_config):
    code, job = cloud.admin("rpc/jw_query_claim_scoped", {}, "POST")
    if code == 404:  # 尚未迁移的数据库只能领取原有查全任务。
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
            payload = collect(session, *term_config(), scope=job.get("scope"))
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
