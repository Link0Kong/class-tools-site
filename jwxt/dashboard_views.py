"""从本人已读取的记录生成五端共用的学期视图和近日安排。"""
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
import re


DAYS = ("周一", "周二", "周三", "周四", "周五", "周六", "周日")
SCHOOL_ZONE = timezone(timedelta(hours=8))
TERM_FIELDS = ("学期", "学年学期", "开课学期", "修读学期", "建议修读学期")


def first(fields, *names):
    return next((fields[name] for name in names if fields.get(name)), "")


def number(value, maximum=None):
    if not re.fullmatch(r"\d{1,6}(?:\.\d{1,6})?", value):
        return None
    result = Decimal(value)
    return result if maximum is None or result <= maximum else None


def rounded(value):
    return value.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def chart(title, unit, values, scale=0):
    return {"title": title, "unit": unit, "max": float(max(1, scale, *(v for _, v in values))),
            "points": [{"label": label, "value": float(v)} for label, v in values]}


GROUPS = {
    "exams": ("考试地点分布", ("考试校区", "校区", "教室")),
    "makeup_exams": ("考试地点分布", ("考试地点", "考场", "教室")),
    "enroll": ("选课轮次分布", TERM_FIELDS),
    "notices": ("公告类别", ("类别",)),
    "plan": ("培养课程构成", ("课程性质", "课程类别", "课程模块", "课程属性")),
    "my_enrollment": ("选课构成", ("课程性质", "课程类别", "开课单位")),
    "delayed": ("缓考审核情况", ("审核状态", "申请状态", "审核结果", "状态")),
    "social": ("考试报名情况", ("报名状态", "考试类型", "状态")),
    "level_scores": ("等级考试构成", ("考试级别", "考试类型", "考试名称")),
    "textbooks": ("教材领取情况", ("领取状态", "选订状态", "学期")),
    "attendance": ("考勤记录分布", ("考勤状态", "考勤类型", "状态")),
    "graduation": ("毕业审核情况", ("审核结果", "完成状态", "审核状态")),
    "practice": ("实践环节分布", ("实践类型", "完成状态", "学期")),
    "retakes": ("重修记录分布", ("修读学期", "学期", "修读状态")),
    "changes": ("学籍异动类别", ("异动类型", "学籍异动类别", "审核状态")),
    "rooms": ("空闲教室分布", ("教学楼", "校区")),
    "recognition": ("学分认定进度", ("审核状态", "学分认定结果")),
    "evaluation": ("评教进度", ("评教状态", "状态")),
    "competitions": ("获奖等级分布", ("获奖等级", "竞赛名称")),
    "certificates": ("证书分布", ("考试级别", "证书名称")),
}


def grade_charts(rows, all_terms):
    scores, by_term = [], defaultdict(list)
    weighted = credits = grade_points = point_credits = Decimal(0)
    for row in rows:
        fields = row["_fields"]
        weight = number(fields.get("学分", ""))
        points = number(fields.get("绩点", ""))
        if weight and points is not None:
            grade_points += points * weight
            point_credits += weight
        score = number(first(fields, "成绩", "总评成绩"), 100)
        if score is None:
            continue
        scores.append(score)
        if row.get("term"):
            by_term[row["term"]].append(score)
        if weight:
            weighted += score * weight
            credits += weight
    metrics = [{"label": "数值成绩", "value": f"{len(scores)} 门"}]
    charts = []
    if scores:
        metrics.append({"label": "算术均分", "value": str(rounded(sum(scores) / len(scores)))})
        if credits:
            metrics.append({"label": "学分加权均分", "value": str(rounded(weighted / credits))})
        buckets = Counter(sum(score >= threshold for threshold in (60, 70, 80, 90)) for score in scores)
        bands = ["低于60", "60–69", "70–79", "80–89", "90–100"]
        charts.append(chart("数值成绩分布", "门", [(label, buckets[i]) for i, label in enumerate(bands)]))
        if all_terms and by_term:
            means = [(term, rounded(sum(values) / len(values))) for term, values in sorted(by_term.items())]
            charts.append(chart("各学期算术均分", "分", means, 100))
    if point_credits:
        gpa = (grade_points / point_credits).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        metrics.append({"label": "学分加权绩点", "value": str(gpa)})
    return metrics, charts


def make_view(key, term, rows):
    metrics, charts = [], []
    if key == "grades":
        metrics, charts = grade_charts(rows, not term)
    elif key == "credit_progress":
        completion = []
        for row in rows:
            fields = row["_fields"]
            done = number(first(fields, "已获学分", "已修学分", "获得学分"))
            required = number(first(fields, "要求学分", "学分要求", "应修学分"))
            if done is not None and required:
                completion.append((f"{row['title']}（{done}/{required} 学分）", rounded(done * 100 / required)))
        if completion:
            charts.append(chart("学分完成率", "%", completion, 100))
    elif key == "timetable":
        days = Counter(row["_fields"].get("上课时间", "")[:2] for row in rows)
        charts.append(chart("按星期统计排课条目", "条", [(day, days[day]) for day in DAYS]))
        metrics.append({"label": "排课条目", "value": str(len(rows))})
        metrics.append({"label": "有课星期数", "value": f"{sum(days[d] > 0 for d in DAYS)} 天"})
    elif key in GROUPS:
        title, fields = GROUPS[key]
        counts = Counter(first(row["_fields"], *fields) for row in rows)
        counts.pop("", None)
        if counts:
            values = counts.most_common(8)
            rest = sum(counts.values()) - sum(count for _, count in values)
            if rest:
                values.append(("其余类别", rest))
            charts.append(chart(title, "条", values))
    return {"term": term, "metrics": metrics, "charts": charts}


# 只使用校方给出的完整日期。有时分的场次可判断是否已经开始，只有日期的场次保留到当天结束。
DATE_TIME = re.compile(r"(?<!\d)(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})(?!\d)日?"
                       r"(?:\s*[（(](?:星期|周)[一二三四五六日天][)）])?(?:[ T]*(\d{1,2})[:：](\d{2})(?!\d))?")


def dated_events(key, row, now):
    fields = row["_fields"]
    if any(re.search(r"取消|撤销|作废|停考|已关闭|已结束|延期|已退报", fields.get(name, ""))
           for name in ("状态", "考试状态", "报名状态", "选课状态", "轮次状态")):
        return
    if key in ("exams", "makeup_exams", "social"):
        dates = first(fields, "考试日期")
        times = first(fields, "考试时间")
        text = times if DATE_TIME.search(times) else (dates + " " + times)
        slots = [("考试", text, 0)]
    elif key == "enroll":
        window = fields.get("选课时间", "")
        slots = [("选课开始", fields.get("开始时间") or window, 0),
                 ("选课截止", fields.get("结束时间") or window, 0 if fields.get("结束时间") else 1)]
    else:
        return
    for label, text, index in slots:
        matches = list(DATE_TIME.finditer(text))
        if index < len(matches):
            y, m, d, h, minute = matches[index].groups()
        elif index == 1 and len(matches) == 1 and matches[0][4] is not None:
            # 校方在同一天的起止时段通常只写一次日期。跨午夜且没有结束日期的时段仍保留原文。
            end = re.match(r"\s*(?:至|到|[-~～—–])\s*(\d{1,2})[:：](\d{2})(?!\d)", text[matches[0].end():])
            if not end or tuple(map(int, end.groups())) < (int(matches[0][4]), int(matches[0][5])):
                continue
            y, m, d = matches[0].groups()[:3]
            h, minute = end.groups()
        else:
            continue
        try:
            at = datetime(int(y), int(m), int(d), int(h or 0), int(minute or 0), tzinfo=SCHOOL_ZONE)
        except ValueError:
            continue
        if at.date() < now.date() or (h is not None and at < now.replace(second=0, microsecond=0)):
            continue
        seat = first(fields, "座位", "座位号")
        details = [label, first(fields, "考试校区", "校区"), first(fields, "教室", "考场", "考试地点")]
        if seat:
            details.append("座位 " + seat)
        detail = " · ".join(dict.fromkeys(v for v in details if v))
        yield {"sectionId": key, "title": row["title"], "when": at.strftime("%Y-%m-%d %H:%M" if h else "%Y-%m-%d"),
               "detail": detail}


def field_cards(key, row):
    """保留原值；不拆客户端的 detail 文本，也不把缺失成绩补成零。"""
    fields = row.pop("_fields")
    important = {
        "grades": ("成绩", "总评成绩", "平时成绩", "期中成绩", "实验成绩", "期末成绩", "卷面成绩", "学分", "绩点"),
        "exams": ("考试时间", "考试校区", "校区", "教室", "座位", "场次"),
        "makeup_exams": ("考试日期", "考试时间", "考试地点", "考场", "座位号"),
        "timetable": ("上课时间", "教室", "周次", "教师"),
        "credit_progress": ("已获学分", "已修学分", "要求学分", "尚缺学分"),
        "rooms": ("教学楼", "校区", "容量", "日期", "节次"),
    }.get(key, ())
    primary = next(iter(fields), None)
    row["fields"] = [{"label": name, "value": fields[name]} for name in dict.fromkeys((*important, *fields))
                     if name in fields and not (name == primary and fields[name] == row["title"])]


def enrich(parts, fetched):
    agenda = []
    now = fetched.astimezone(SCHOOL_ZONE)
    for part in parts:
        key = part["id"]
        part.setdefault("readAt", fetched.isoformat())
        part["events"] = []
        rows = part["items"]
        terms = defaultdict(list)
        for row in rows:
            fields = row["_fields"]
            if key == "timetable":
                weekday = fields.get("上课时间", "")[:2]
                if weekday in DAYS:
                    row["weekday"] = DAYS.index(weekday) + 1
            term = first(fields, *TERM_FIELDS)
            if term:
                row["term"] = term
                terms[term].append(row)
            highlight = first(fields, "成绩", "总评成绩", "考试时间", "上课时间", "选课时间", "发布时间", "审核结果",
                              "修读状态", "报名状态", "学分", "状态")
            if highlight and highlight != row["title"]:
                row["highlight"] = highlight
            part["events"].extend(dated_events(key, row, now))
        agenda.extend(part["events"])
        if rows:
            part["views"] = [make_view(key, "", rows)] + [
                make_view(key, term, terms[term]) for term in sorted(terms, reverse=True)]
        for row in rows:
            field_cards(key, row)
    return sorted(agenda, key=lambda event: (event["when"], event["title"], event["sectionId"]))[:8]
