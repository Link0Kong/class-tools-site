"""个人教务的离线学校接口、解析和任务回写用例。"""
import json
from pathlib import Path
import sys
import time
import unittest
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import dashboard as d


class Response:
    def __init__(self, value, status=200):
        self.text = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
        self.status_code = status
        self.encoding = "utf-8"

    def raise_for_status(self):
        if self.status_code >= 400:
            raise ValueError("school error")

    def json(self):
        return json.loads(self.text)


def rows(items, total=None):
    obj = {"code": "0", "data": items}
    if total is not None:
        obj["count"] = str(total)
    return Response(obj)


class DashboardTest(unittest.TestCase):
    def grades(self, pages):
        session = Mock()
        session.get.side_effect = pages
        part = d.section("grades", "课程成绩")
        d.list_rows(session, part, d.LISTS[0], time.monotonic() + 10)
        return part, session

    def test_paging_score_zero_text_and_source_total(self):
        part, session = self.grades([rows([{"kc_mc": "甲", "zcjstr": 0}], 3),
                                     rows([{"kc_mc": "乙", "zcjstr": "优秀"}, {"kc_mc": "丙", "zcjstr": 100}], 3)])
        self.assertEqual(part["state"], "ready")
        self.assertEqual(sum(x["count"] for x in part["bars"]), 2)
        self.assertEqual(part["summary"], "数值成绩 2 门 · 算术均分 50.0")
        self.assertEqual([c.kwargs["params"]["pageNum"] for c in session.get.call_args_list], [1, 2])
        self.assertFalse(session.get.call_args.kwargs["allow_redirects"])
        self.assertIn("优秀", part["items"][1]["detail"])

    def test_repeated_page_not_reported_as_full(self):
        page = rows([{"kc_mc": "示例课程", "zcjstr": 82}], 10)
        part, _ = self.grades([page, page])
        self.assertEqual((part["state"], len(part["items"]), part["total"]), ("partial", 1, 10))

    def test_unknown_count_and_empty(self):
        part, _ = self.grades([rows([])])
        self.assertEqual((part["state"], part["total"]), ("empty", None))
        part, _ = self.grades([rows([{"kc_mc": "甲"}]), rows([])])
        self.assertEqual(part["state"], "ready")
        part, _ = self.grades([rows([], 3)])
        self.assertEqual(part["state"], "partial")

    def test_static_table_visible_columns_and_empty(self):
        part = d.section("plan", "培养方案")
        names = d.TABLES[0][-1]
        d.table_rows(part, "<table><tr><th>课程名称</th><th>学分</th><th>操作</th></tr>"
                     "<tr><td>课程甲</td><td>3</td><td><button>提交</button></td></tr></table>", names)
        self.assertEqual(part["items"], [{"title": "课程甲", "detail": "学分　3"}])
        for body, expected in [("<tr><td>暂无数据</td></tr>", "empty"), ("", "official")]:
            item = d.section("plan", "培养方案")
            d.table_rows(item, "<table><tr><th>课程名称</th></tr>" + body + "</table>", names)
            self.assertEqual(item["state"], expected)

    def test_static_official_pagination_and_repeated_page(self):
        path = "pyfa/topyfamx"
        names = d.TABLES[0][-1]
        def html(title, pager=""):
            return "<table><tr><th>课程名称</th></tr><tr><td>" + title + "</td></tr></table>" + pager
        first = html("甲", '<a href="?page=2" rel="next"><span>下一页</span></a>')
        for target, destination, expected in [("乙", "?page=2", "ready"), ("甲", "?page=2", "partial"),
                                               ("乙", "?page=2&sid=9999000002", "partial")]:
            session = Mock()
            session.get.return_value = Response(html(target, '<a class="disabled">下一页</a>'))
            part = d.section("plan", "培养方案")
            links = d.table_rows(part, first.replace("?page=2", destination), names)
            d.follow_table_pages(session, part, links, path, names, time.monotonic()+10)
            self.assertEqual(part["state"], expected)
            self.assertEqual(len(part["items"]), 2 if expected == "ready" else 1)
            self.assertEqual(session.get.call_count, int("sid=" not in destination))

    def test_trimmed_page_keeps_score_totals_consistent(self):
        with patch.object(d, "MAX_ROWS", 2):
            part, _ = self.grades([rows([{"kc_mc": str(n), "zcjstr": 80} for n in range(3)], 3)])
        self.assertEqual((part["state"], len(part["items"]), sum(b["count"] for b in part["bars"])), ("partial", 2, 2))

    def test_declared_grid_source_only(self):
        config = """table.render({url:'courses_list',cols:[{field:'name',title:'课程名称'},
                    {title:'学分',field:'credit'},{field:'hidden',title:'操作'}]})"""
        linked = d.linked_table(config, "pyfa/topyfamx", d.TABLES[0][-1])
        self.assertEqual(linked, ("pyfa/courses_list", "pyfa/topyfamx", {}, [("name", "课程名称"), ("credit", "学分")]))
        for invalid in ["https://example.invalid/courses_list", "../kscj/other_list", "change", "courses_list?sid=123"]:
            self.assertIsNone(d.linked_table(config.replace("courses_list", invalid), "pyfa/topyfamx", d.TABLES[0][-1]))

    def test_section_failure_session_expiry_and_legacy_timetable(self):
        def school(url, **kwargs):
            if "cjcx_list" in url:
                return rows([{"kc_mc": "课程甲", "xf": 2}], 1) if kwargs["params"]["pageNum"] == 1 else rows([])
            if "xsksap_list" in url: return Response({}, 302)
            if "xklc_" in url: return Response("maintenance", 503)
            if "ysgg" in url: return rows([{"title": "通知", "ggnr": "<p>文本</p><script>ignore()</script>"}], 1)
            if "xskb" in url: return Response("<table id='kbtable'>" + " " * 210 + "</table>")
            return Response("<html></html>")
        session = Mock()
        session.get.side_effect = school
        course = {"name": "课程甲", "day": 0, "start": 1, "end": 2, "weeks": "1-3"}
        with patch.object(d.jwxt, "parse_timetable", return_value={"c": [course]}):
            report = d.collect(session, "合成学期", "2026-08-31")
        parts = {p["id"]: p for p in report["sections"]}
        self.assertEqual(len(parts), 8)
        self.assertEqual([parts[k]["state"] for k in ("grades", "exams", "enroll", "plan")],
                         ["ready", "expired", "unavailable", "official"])
        self.assertEqual(parts["timetable"]["bars"][0]["count"], 1)
        self.assertEqual(parts["notices"]["items"][0]["detail"], "公告正文　文本")

    def test_multiple_offered_terms(self):
        session = Mock()
        def course_page(url, params, **kwargs):
            self.assertIn(params["xnxq01id"], ("2026-2027-1", "2025-2026-2"))
            options = "".join("<option value='%s'%s>%s</option>" %
                              (t, " selected" if t == params["xnxq01id"] else "", t)
                              for t in ("2026-2027-1", "2025-2026-2"))
            return Response("<select name='xnxq01id'>" + options + "</select><table id='kbtable'>" + " "*200 + "</table>")
        session.get.side_effect = course_page
        part = d.section("timetable", "个人课表")
        with patch.object(d.jwxt, "parse_timetable", return_value={"c": [{"name":"合成课程","day":1,"start":1,"end":2}]}):
            d.timetable(session, part, "2026-2027-1", "2026-09-01", time.monotonic()+10)
        self.assertEqual(part["state"], "ready")
        self.assertIn("2025-2026-2", part["items"][1]["detail"])
        self.assertEqual(part["bars"][1]["count"], 2)

    def test_additional_personal_menu_uses_only_offered_read_queries(self):
        menu = """<a href="/jsxsd/xsxk/result_list.do">选课结果查询</a>
            <a href="https://invalid.example/other_list">学分完成情况</a>
            <a href="/jsxsd/xsks/grades_query?sid=9999000002">等级考试成绩</a>
            <a href="/jsxsd/xsks/delete_query">个人补考安排</a>
            <a href="/jsxsd/xsks/all_list">班级成绩</a>"""
        visited = []
        def school(url, **kwargs):
            visited.append(url)
            if url.endswith("framework/xsMainV.jsp"):
                return Response(menu)
            if url.endswith("xsxk/result_list.do"):
                return Response("<table><tr><th>课程名称</th><th>学分</th></tr>"
                                "<tr><td>合成选修课</td><td>2</td></tr></table>")
            return rows([], 0) if any(url.endswith(s[2]) for s in d.LISTS) else Response("<html></html>")
        session = Mock()
        session.get.side_effect = school
        report = d.collect(session, "合成学期", "2026-09-01")
        self.assertEqual(len(report["sections"]), 9)
        extra = report["sections"][-1]
        self.assertEqual((extra["id"], extra["state"], extra["items"][0]["detail"]),
                         ("my_enrollment", "ready", "学分　2"))
        self.assertFalse(any("all_list" in url or "invalid.example" in url or "delete" in url or "sid=" in url for url in visited))

    def test_nested_layout_and_rowspan(self):
        part = d.section("plan", "培养方案")
        d.table_rows(part, "<table><tr><td><table><tr><td>课程类别</td><td>课程名称</td><td>学分</td></tr>"
                     "<tr><td rowspan='2'>必修</td><td>甲</td><td>2</td></tr>"
                     "<tr><td>乙</td><td>3</td></tr></table></td></tr></table>", d.TABLES[0][-1])
        self.assertEqual(part["items"][1], {"title":"乙","detail":"课程类别　必修\n学分　3"})

    def test_agent_returns_only_snapshot_to_leased_job(self):
        cloud = Mock()
        cloud.admin.side_effect = [(200, {"id": "demo", "sid": "9999000001", "cipher": "encrypted"}),
                                   (503, None), (200, True)]
        from unittest.mock import MagicMock
        session = MagicMock()
        report = {"version": 1, "sections": []}
        with patch.object(d.jwxt, "sso_login_http", return_value=session) as login, patch.object(d, "collect", return_value=report):
            decrypt = lambda _: "lease:synthetic"
            self.assertEqual(d.run_job(cloud, decrypt, lambda: ("term", "date")), "done")
        login.assert_called_once_with("9999000001", "synthetic", timeout=15, save_cookies=False)
        expected = {"p_id": "demo", "p_lease": "lease", "p_result": report, "p_reason": ""}
        self.assertEqual(cloud.admin.call_args.args, ("rpc/jw_query_finish", expected, "POST"))
        session.__exit__.assert_called_once()


if __name__ == "__main__":
    unittest.main()
