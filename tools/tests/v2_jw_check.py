"""用临时浏览器和合成记录验收从工具目录进入的教务查询。"""
import os
from datetime import datetime, timezone
from pathlib import Path
import sys
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

TOOLS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TOOLS.parent / "jwxt"))
from dashboard import enrich, record, section, status
EDGE = os.environ.get("EDGE_PATH", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
BASE = "http://localhost:8123"
START = """localStorage.setItem('zq_class_identity',JSON.stringify({token:'mock-token',sid:'9999000005',
 name:'测试同学',role:'',badge:'',is_admin:false,ts:Date.now()}));"""
ROWS = [{"title": f"合成课程 {i}", "detail": f"学期　合成学期\n成绩　{i}"} for i in range(32)]
LEGACY = {"version": 1, "fetchedAt": "2026-12-10T08:00:00Z", "sections": [
    {"id": "grades", "title": "课程成绩", "summary": "数值成绩 32 门", "note": "", "state": "ready",
     "items": ROWS, "bars": [{"label": "低于60", "count": 32}], "total": 32},
    {"id": "exams", "title": "考试安排", "summary": "", "note": "学校当前没有返回记录", "state": "empty",
     "items": [], "bars": [], "total": 0}]}


def snapshot():
    now = datetime(2026, 12, 11, tzinfo=timezone.utc)
    grades = status(section("grades", "课程成绩"), "partial")
    grades["items"] = [record([("课程", f"合成课程 {i}"), ("成绩", str(i)), ("学分", "2"),
                               ("学期", "甲" if i % 2 else "乙")]) for i in range(32)]
    grades["total"] = 40
    exams = status(section("exams", "考试安排"), "ready")
    exams["items"] = [record([("课程","合成期末考试"),("考试时间","2026-12-12 09:00"),("教室","合成教室")])]
    schedule = status(section("timetable", "个人课表"), "ready")
    schedule["items"] = [record([("课程",name),("学期","甲"),("上课时间",day+" 第1–2节")])
                         for name, day in [("合成课甲","周一"),("合成课乙","周二")]]
    schedule["items"][0]["weeks"] = [1, 2]
    schedule["items"][1]["weeks"] = [2, 4]
    parts = [grades, exams, schedule, status(section("social","社会考试"), "empty")]
    return {"version":1, "fetchedAt":now.isoformat(), "agenda":enrich(parts, now), "sections":parts}


def check(browser, width, legacy=False):
    report = LEGACY if legacy else snapshot()
    context = browser.new_context(viewport={"width": width, "height": 900}, service_workers="block")
    context.add_init_script(START)
    submitted, selected = [], []
    def serve(route):
        req = route.request
        url = urlsplit(req.url)
        path = url.path
        if "jw_query_start_selected" in path:
            selected.append(req.post_data_json)
            if len(selected) == 2:
                return route.fulfill(json={"ok":False, "reason":"worker"})
            return route.fulfill(json={"ok":True, "job_id":"picked"})
        if "jw_query_start" in path:
            submitted.append(req.post_data_json == {"p_pwd": "synthetic-password"})
            return route.fulfill(json={"ok": True, "job_id": "local-job"})
        if "jw_query_status" in path and req.post_data_json["p_id"] == "picked":
            result = dict(report, sections=[report["sections"][1]])
            if selected[-1]["p_sections"] == ["rooms"]:
                room = status(section("rooms", "空教室"), "ready")
                room["items"] = [record([("教室","A101"), ("教学楼","一教"), ("节次","5–6"),("日期","2026-12-12")])]
                enrich([room], datetime(2026,12,11,tzinfo=timezone.utc))
                result = dict(report, sections=[room], agenda=[])
            return route.fulfill(json={"ok": True, "status": "done", "result":result})
        if "jw_query_status" in path:
            return route.fulfill(json={"ok": True, "status": "done", "result": report})
        if "/rpc/class_whoami" in path:
            return route.fulfill(json={"sid": "9999000005", "ok": True})
        if "/rest/" in path:
            return route.fulfill(json=[])
        if path == "/tt.json":
            return route.fulfill(json={"c": [], "t": ""})
        if req.url.startswith(BASE) and req.method == "GET":
            asset = (TOOLS / (path.lstrip("/") or "index.html")).resolve()
            if asset.is_relative_to(TOOLS) and asset.is_file() and (asset.name == "index.html" or path.startswith("/assets/")):
                return route.fulfill(path=asset)
        return route.fulfill(json={})
    context.route("**/*", serve)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    try:
        page.goto(BASE + "/#tab=all")
        all_tab = page.locator('#tabsBar [data-tab="all"]')
        if all_tab.is_visible(): all_tab.click()
        page.locator('#allCards button[data-open="jw"]').click(timeout=12000)
        expect(page.locator("#s-jw")).to_be_visible()
        assert not submitted and len(context.pages) == 1
        page.locator("#jwPwd").fill("synthetic-password")
        page.locator("#jwSubmit").click()
        expect(page.locator("#jwStatus")).to_contain_text("查询完成")
        assert submitted == [True] and page.locator("#jwPwd").input_value() == ""
        expect(page.get_by_role("heading", name="学业概览")).to_be_visible()
        if not legacy:
            page.locator("#jwAgenda button").click()
            expect(page.locator("#jwTitle")).to_have_text("考试安排")
            expect(page.locator("#jwRows")).to_contain_text("合成期末考试")
            page.locator("#jwBack").click()
        page.locator("#jwTabs button").filter(has_text="课程成绩").click()
        expect(page.locator("#jwRows details")).to_have_count(25)
        page.locator("#jwMore").click()
        expect(page.locator("#jwRows details")).to_have_count(32)
        page.locator("#jwFilter").fill("课程 31")
        expect(page.locator("#jwRows details")).to_have_count(1)
        page.locator("#jwRows summary").click()
        expect(page.locator("#jwRows details div")).to_contain_text("成绩")
        if legacy:
            expect(page.locator("#jwBars progress")).to_have_count(1)
            expect(page.locator("#jwTermLabel")).to_be_hidden()
        else:
            expect(page.locator("#jwSummary")).to_contain_text("已读取")
            expect(page.locator("#jwMetrics")).to_contain_text("15.5")
            expect(page.locator("#jwBars progress")).to_have_count(7)
            page.locator("#jwFilter").fill("")
            page.locator("#jwTerm").select_option("甲")
            expect(page.locator("#jwRows details")).to_have_count(16)
            expect(page.locator("#jwMetrics")).to_contain_text("16.0")
            expect(page.locator("#jwBars progress")).to_have_count(5)
            page.locator("#jwBack").click()
            page.locator("#jwTabs button").filter(has_text="个人课表").click()
            page.locator("#jwDay").select_option("2")
            expect(page.locator("#jwRows details")).to_have_count(1)
            expect(page.locator("#jwRows")).to_contain_text("合成课乙")
            page.locator("#jwWeek").select_option("1")
            expect(page.locator("#jwRows details")).to_have_count(0)
            page.locator("#jwWeek").select_option("4")
            expect(page.locator("#jwRows")).to_contain_text("合成课乙")
        page.locator("#jwBack").click()
        page.locator("#jwTabs button").filter(has_text="考试安排" if legacy else "社会考试").click()
        expect(page.locator("#jwSummary")).to_contain_text("没有返回记录")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        if not legacy:
            page.locator('#jwScope [data-mode="pick"]').click()
            page.locator('#jwPick input[value="exams"]').check()
            page.locator("#jwPwd").fill("synthetic-password")
            page.locator("#jwPwd").press("Enter")
            expect(page.locator("#jwTitle")).to_be_focused()
            expect(page.locator("#jwRows .jw-fields")).to_contain_text("合成教室")
            assert selected == [{"p_pwd":"synthetic-password","p_sections":["exams"]}]
            page.locator("#jwPwd").fill("synthetic-password")
            page.locator("#jwSubmit").click()
            expect(page.locator("#jwStatus")).to_contain_text("按需查询服务暂不可用")
            expect(page.locator("#jwTabs button").filter(has_text="考试安排")).to_contain_text("刷新失败")
            page.locator("#jwTabs button").filter(has_text="考试安排").click()
            expect(page.locator("#jwSummary")).to_contain_text("12-11 08:00")
            expect(page.locator("#jwRows")).to_contain_text("合成期末考试")
            page.locator("#jwBack").click()
            page.locator("#jwTabs button").filter(has_text="课程成绩").click()
            expect(page.locator("#jwTerm")).to_have_value("甲")
            page.locator('#jwScope [data-mode="rooms"]').click()
            page.locator("#jwDate").fill("2026-12-12")
            page.locator("#jwFirst").select_option("5")
            page.locator("#jwLast").select_option("6")
            page.locator("#jwPwd").fill("synthetic-password")
            page.locator("#jwSubmit").click()
            expect(page.locator("#jwRows")).to_contain_text("A101")
            assert selected[-1] == {"p_pwd":"synthetic-password","p_sections":["rooms"],"p_day":"2026-12-12","p_first":5,"p_last":6}
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            page.locator("#jwLast").select_option("5")
            expect(page.locator("#jwRows")).to_be_empty()
            expect(page.locator("#jwTabs")).not_to_contain_text("空教室")
            assert submitted == [True] and len(context.pages) == 1
        page.locator("#jwTimetable").click()
        expect(page.locator("#s-tt")).to_be_visible()
        assert page.locator("#jwRows").inner_text() == "" and not errors, errors
        for selector in ("#jwAgenda", "#jwTabs", "#jwMetrics", "#jwTerm", "#jwBars"):
            assert not page.locator(selector).inner_text()
        print(f"PASS {width}px {'旧快照' if legacy else '新快照'} 工具目录、本人查询、概览、图表、筛选、分页、空态、离开清理")
    finally:
        context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=EDGE, headless=True, args=["--disable-crashpad-for-testing", "--disable-gpu"])
        try:
            for width in (360, 768, 1280):
                check(browser, width)
            check(browser, 430, legacy=True)
        finally:
            browser.close()
