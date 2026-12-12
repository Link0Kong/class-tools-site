"""个人教务的离线学校接口、解析和任务回写用例。"""
import json
from datetime import datetime, timezone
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

    def test_gpa_uses_the_grade_points_even_for_non_numeric_scores(self):
        part, _ = self.grades([rows([{"kc_mc":"甲","jd":0,"xf":2,"zcjstr":"不合格"},
            {"kc_mc":"乙","jd":3.7,"xf":1,"zcjstr":"优秀"},{"kc_mc":"丙","xf":4,"zcjstr":100}],3)])
        d.enrich([part], datetime.now(timezone.utc))
        self.assertEqual(part["views"][0]["metrics"][-1], {"label":"学分加权绩点","value":"1.23"})

    def test_static_table_visible_columns_and_empty(self):
        part = d.section("plan", "培养方案")
        names = d.TABLES[0][-1]
        d.table_rows(part, "<table><tr><th>课程名称</th><th>学分</th><th>操作</th></tr>"
                     "<tr><td>课程甲</td><td>3</td><td><button>提交</button></td></tr></table>", names)
        self.assertEqual(part["items"], [{"title": "课程甲", "detail": "学分　3",
                                         "_fields": {"课程名称": "课程甲", "学分": "3"}}])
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
        self.assertEqual(len(parts), 9)
        self.assertEqual(parts["other"]["reason"], "menu")
        self.assertEqual([parts[k]["state"] for k in ("grades", "exams", "enroll", "plan")],
                         ["ready", "expired", "unavailable", "unavailable"])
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
        self.assertEqual(part["items"][1]["detail"], "课程类别　必修\n学分　3")
        self.assertEqual(part["items"][1]["_fields"]["课程名称"], "乙")

    def test_grade_views_use_actual_numeric_credits_and_keep_zero(self):
        part, _ = self.grades([rows([
            {"kc_mc":"甲","zcjstr":0,"xf":2,"xnxqid":"2025-2026-2"},
            {"kc_mc":"乙","zcjstr":90,"xf":1,"xnxqid":"2026-2027-1"},
            {"kc_mc":"丙","zcjstr":"优秀","xf":3,"xnxqid":"2026-2027-1"},
            {"kc_mc":"丁","zcjstr":60,"xf":"","xnxqid":"2026-2027-1"}], 4)])
        d.enrich([part], datetime.now(timezone.utc))
        overall, latest, oldest = part["views"]
        self.assertEqual([m["value"] for m in overall["metrics"]], ["3 门", "50.0", "30.0"])
        self.assertEqual(overall["charts"][1]["points"], [{"label":"2025-2026-2","value":0},{"label":"2026-2027-1","value":75}])
        self.assertEqual(latest["metrics"][1]["value"], "75.0")
        self.assertEqual(oldest["charts"][0]["points"][0]["value"], 1)
        self.assertEqual(part["items"][0]["highlight"], "0")
        self.assertNotIn("_fields", json.dumps(part))

    def test_mandatory_semester_form_and_visible_local_columns(self):
        offered = ["2025-2026-2", "2026-2027-1"]
        def school(url, params, **kwargs):
            if url.endswith("cjcx_frm"):
                return Response("<select name='kksj'>" + "".join(f"<option value='{t}'>{t}</option>" for t in offered) +
                    "</select><script>let c={url:'cjcx_list',cols:[{field:'kc_mc',title:'课程名称'},"
                    "{field:'component',title:'平时成绩'},{field:'internal',title:'实验成绩',hide:true}]}</script>")
            if not params["kksj"]:
                return Response({}, 400)
            return rows([{"kc_mc":"同名课程","zcjstr":0,"component":80 if params["kksj"] == offered[0] else 82,
                          "internal":"hidden-test"}], 1)
        session = Mock()
        session.get.side_effect = school
        part = d.section("grades", "课程成绩")
        d.read_list_source(session, part, d.LISTS[0], time.monotonic()+10)
        self.assertEqual((part["state"], part["total"]), ("ready", None))
        self.assertEqual([r["_fields"]["学期"] for r in part["items"]], offered)
        self.assertTrue(all("平时成绩" in r["detail"] for r in part["items"]))
        self.assertNotIn("hidden-test", str(part))

    def test_ignored_term_filter_is_not_attributed_or_double_counted(self):
        session = Mock()
        session.get.side_effect = [Response("<select name='xnxqid'><option value='2025-2026-2'>甲</option>"
            "<option value='2026-2027-1'>乙</option></select>")] + [rows([{"kskcmc":"合成课"}], 1)] * 3
        part = d.section("exams", "考试")
        d.read_list_source(session, part, d.LISTS[1], time.monotonic()+10)
        self.assertEqual((part["state"], len(part["items"])), ("partial", 1))
        self.assertNotIn("学期", part["items"][0]["_fields"])

    def test_offered_profile_and_additional_personal_query(self):
        menu = '<a data-href="/jsxsd/grxx/xjxx_query">个人学籍信息</a><a href="/jsxsd/xx/my_list">我的实践课程查询</a>'
        session = Mock()
        session.get.return_value = Response(menu)
        specs = d.discover_sections(session, time.monotonic()+10)
        self.assertEqual([s[1] for s in specs], ["个人学籍信息","我的实践课程查询"])
        part = d.section("profile", "学籍")
        d.table_rows(part, "<table><tr><td>专业：</td><td>合成专业</td><td>学制</td><td>四年</td></tr>"
            "<tr><td>联系电话</td><td>private-field</td></tr></table>", specs[0][3])
        self.assertEqual(part["items"][0]["detail"], "专业　合成专业\n学制　四年")
        self.assertNotIn("private-field", str(part))

    def test_direct_personal_json_uses_visible_semantics_and_correct_next_offset(self):
        first = Response({"recordsTotal":5, "recordsFiltered":2, "data":[{"kcmc":"甲课","私有字段":"omit"}]})
        session = Mock()
        session.get.return_value = Response({"recordsFiltered":2,"data":[{"kcmc":"乙课","学分":0}]})
        part = d.section("my_enrollment", "个人选课结果")
        self.assertTrue(d.direct_table(session, part, first, "xsxk/result_list", ("课程名称","课程"), time.monotonic()+10))
        self.assertEqual(session.get.call_args.kwargs["params"], {"start":1,"length":1,"draw":2})
        self.assertEqual([r["title"] for r in part["items"]], ["甲课","乙课"])
        self.assertEqual((part["state"],part["total"],part["items"][1]["detail"]), ("ready",2,"学分　0"))
        self.assertNotIn("omit", str(part))

    def test_hidden_text_menu_and_table_columns_stay_out_of_snapshot(self):
        self.assertEqual(d.clean('<p>可见<span hidden>合成隐藏字段</span></p><style>a{}</style>'), '可见')
        part = d.section("plan", "培养方案")
        d.table_rows(part, '<table><tr><th>课程名称</th><th>实验成绩</th><th>学分</th></tr>'
            '<tr><td>合成课</td><td style="display:none">隐藏</td><td>2</td></tr></table>', d.TABLES[0][-1])
        self.assertEqual(part["items"][0]["detail"], "学分　2")
        menu = d.StudentMenu()
        menu.feed('<div aria-hidden="true"><a href="private_list">我的实践课程查询</a></div>')
        self.assertEqual(menu.links, [])

    def test_credit_progress_uses_paired_school_values_and_unknown_is_absent(self):
        p = d.section("credit_progress", "学分")
        for module, done, goal in [("甲","0","8"), ("乙","3","2"), ("丙","","9"), ("丁","5","0")]:
            p["items"].append(d.record([("模块",module),("已获学分",done),("要求学分",goal)]))
        d.enrich([p], datetime.now(timezone.utc))
        chart = p["views"][0]["charts"][0]
        self.assertEqual([v["value"] for v in chart["points"]], [0,150])
        self.assertEqual(chart["max"], 150)

    def test_agenda_uses_school_timezone_and_retains_date_only_events(self):
        now = datetime(2026,12,10,16,30,tzinfo=timezone.utc)
        exams, enroll = d.section("exams","考试"), d.section("enroll","选课")
        for title, when in [("已开始","2026-12-11 00:10"),("上午","2026年12月11日 08:10-09:50"),
                            ("当天","2026/12/11"),("日期待定","另行通知"),("无效日期","2026-02-30")]:
            exams["items"].append(d.record([("课程",title),("考试时间",when),("教室","A"),("座位","0")]))
        enroll["items"].append(d.record([("轮次","选修"),("选课时间","2026-12-09 09:00 至 2026-12-12 17:00")]))
        events = d.enrich([exams, enroll], now)
        self.assertEqual([e["title"] for e in events], ["当天","上午","选修"])
        self.assertEqual(events[0]["when"], "2026-12-11")
        self.assertEqual(events[-1]["detail"], "选课截止")
        enroll = d.section("enroll", "选课")
        enroll["items"].append(d.record([("轮次","同日选修"),("选课时间","2026-12-11（周五）08:30–16:45")]))
        events = d.enrich([enroll], now)
        self.assertEqual([e["when"] for e in events], ["2026-12-11 08:30","2026-12-11 16:45"])

    def test_notice_body_only_from_list_offered_reader(self):
        part = d.section("notices", "公告")
        session = Mock()
        session.get.side_effect = [rows([{"title":'<a href="ysgg_view?id=synthetic">合成通知</a>'},
                                         {"title":"无需补读","content":"已有正文","href":"ysgg_view?id=duplicate"},
                                         {"title":"无正文","url":"https://example.invalid/view?id=x"}], 3),
                                   Response('<nav>不相关内容</nav><article><p>开考前到场</p><form>忽略</form></article>')]
        d.list_rows(session, part, d.LISTS[3], time.monotonic()+10)
        d.hydrate_notices(session, part, time.monotonic()+10)
        self.assertEqual(session.get.call_count, 2)
        self.assertEqual(session.get.call_args.kwargs["params"], {"id":"synthetic"})
        self.assertEqual(part["items"][0]["detail"], "公告正文　开考前到场")
        self.assertNotIn("_notice", str(part))

    def test_selected_exams_only_and_structured_seat(self):
        session = Mock()
        session.get.side_effect = [Response("<form></form>"), rows([{"kskcmc":"药理","zwh":0,
            "js_mc":"A101","kssj":"2099-12-12 09:00","secret":"hidden"}],1)]
        out = d.collect(session,"合成学期","2026-09-01",{"sections":["exams","exams"]})
        self.assertEqual([s["id"] for s in out["sections"]], ["exams"])
        self.assertTrue(all("/xsks/" in call.args[0] for call in session.get.call_args_list))
        part = out["sections"][0]
        self.assertIn({"label":"座位","value":"0"},part["items"][0]["fields"])
        self.assertNotIn("hidden", str(out))
        self.assertTrue(part["readAt"])
        self.assertEqual(part["events"],out["agenda"])
        with self.assertRaises(ValueError):
            d.collect(session,"","",{"sections":[]})

    def test_dynamic_only_and_denied_or_changed_menu(self):
        session = Mock()
        menu = '<a href="/jsxsd/hd/my_list">本人活动学时</a><a href="/jsxsd/hd/class_list">本人班级学分名单</a>'
        session.get.side_effect = [Response(menu),rows([{"活动名称":"实习","学时":0,"手机号":"hidden"}],1)]
        part, = d.collect(session,"","",{"sections":["other"]})["sections"]
        self.assertTrue(part["id"].startswith("personal_"))
        self.assertEqual(part["items"][0]["fields"], [{"label":"学时","value":"0"}])
        for body, reason in [("<html></html>","menu"),('<a href="home">主页</a>',"not_offered")]:
            session.get.side_effect = [Response(body)]
            missing, = d.collect(session,"","",{"sections":[part["id"]]})["sections"]
            self.assertEqual((missing["id"],missing["reason"]),(part["id"],reason))

    def test_explicit_room_availability_only(self):
        scope = {"sections":["rooms"],"day":"2026-12-12","first":5,"last":6}
        menu = '<a href="/jsxsd/rooms/room_query">空闲教室查询</a>'
        form = '<form><input name="date"><select name="startPeriod"></select><select name="endPeriod"></select></form>'
        conditions = {"date":scope["day"],"startPeriod":5,"endPeriod":6}
        def get(data, source=menu):
            session = Mock()
            session.get.side_effect = [Response(source),Response(form),Response(data)]
            section, = d.collect(session,"","",scope)["sections"]
            if source == menu:
                self.assertEqual(session.get.call_args.kwargs["params"], conditions)
            else:
                self.assertEqual(session.get.call_count,1)
            return section
        room = dict(conditions, roomName="A101",status="空闲")
        values = [room,dict(room,roomName="A102",endPeriod=5),dict(room,roomName="A103",status="未排课"),
                  dict(room,roomName="A104",date="2026-12-13"),dict(room,roomName="A105",status="占用")]
        part = get({"data":values,"total":len(values)})
        self.assertEqual((part["state"],[r["title"] for r in part["items"]]),("partial",["A101"]))
        self.assertEqual(get({"data":[room],"total":1})["state"], "ready")
        for data in ({"data":[room,dict(room,status="占用")],"total":2},
                     {"data":[dict(room,occupied=True)],"total":1},
                     {"data":[room],"total":1,"query":dict(conditions,endPeriod=5)},
                     {"data":[],"total":0,"query":conditions,"partial":True},
                     {"data":None,"total":0,"query":conditions}):
            blocked = get(data)
            self.assertEqual((blocked["state"],blocked["items"]),("unavailable",[]))
        self.assertEqual(get({"data":[],"total":0,"query":conditions})["state"], "empty")
        self.assertEqual(get({"data":[],"total":0})["state"], "unavailable")
        self.assertEqual(get({},'<a href="/jsxsd/xskb/class_list">教室课表</a>')["reason"], "not_offered")

    def test_all_menu_types_get_independent_native_views(self):
        session = Mock()
        menu = "".join(f'<a href="/jsxsd/mod{i}/my_query">{labels[0]}</a>'
                       for i, (_, labels, _) in enumerate(d.MENU_QUERIES))
        replies = [Response(menu)]
        for key, _, names in d.MENU_QUERIES:
            if key == "profile":
                replies.append(Response("<table><tr><th>学院</th><td>示例学院</td><th>专业</th><td>合成专业</td></tr></table>"))
            else:
                replies.append(rows([{names[0]: "合成项目", "学期":"2026-1", "状态":"通过",
                                      "备注":"合成说明"*40, "操作":"不应读取"}], 1))
        session.get.side_effect = replies
        report = d.collect(session, "", "", {"sections":["other"]})
        self.assertEqual([p["id"] for p in report["sections"]],[a[0] for a in d.MENU_QUERIES])
        for part in report["sections"]:
            with self.subTest(part=part["id"]):
                self.assertEqual(part["state"], "ready")
                self.assertTrue(part["items"][0]["fields"])
                self.assertNotIn("不应读取",str(part))
                self.assertTrue(part["views"])
                if part["id"] != "profile":
                    self.assertEqual(part["views"][1]["term"],"2026-1")

    def test_ninth_event_available_after_refresh_and_aggregate_limit(self):
        exams = d.section("exams","考试")
        exams["items"] = [d.record([("课程",f"测试课{i}"),("考试时间",f"2099-12-{i:02d} 09:00")])
                          for i in range(1,10)]
        self.assertEqual(len(d.enrich([exams], datetime.now(timezone.utc))), 8)
        self.assertEqual(exams["events"][-1]["title"], "测试课9")

    def test_hidden_room_controls_not_submitted(self):
        from dashboard_rooms import RoomForm
        parser = RoomForm()
        parser.feed('<form><input name="date"><input type="HIDDEN" name="startPeriod">'
                    '<select style="display:none" name="endPeriod"></select></form>')
        self.assertEqual(parser.forms, [])

    def test_dynamic_report_does_not_render_class_records(self):
        menu = '<a href="/jsxsd/hd/my_list">本人活动学时</a>'
        for response in [rows([{"活动名称":"合成实习","学号":"9999000001","学时":1}], 1),
                         Response("<table><tr><th>活动名称</th><th>学生姓名</th></tr>"
                                  "<tr><td>合成实习</td><td>测试甲</td></tr></table>")]:
            session = Mock()
            session.get.side_effect = [Response(menu),response]
            out = d.collect(session,"","",{"sections":["other"]})
            self.assertNotIn("合成实习",str(out))
            self.assertEqual(out["sections"][0]["state"],"unavailable")

    def test_cancelled_events_and_only_overall_grade_in_mean(self):
        exams = d.section("exams","考试")
        exams["items"] = [d.record([("课程","合成课"),("考试时间","2099-12-12 09:00"),("考试状态","已取消")])]
        grades = d.section("grades","成绩")
        grades["items"] = [d.record([("课程",name),("总评成绩",score),("平时成绩","80"),("学分",weight)])
                           for name,score,weight in [("甲","0","1"),("乙","90","2"),("丙","合格","1")]]
        self.assertEqual(d.enrich([exams, grades],datetime.now(timezone.utc)),[])
        self.assertEqual([x["value"] for x in grades["views"][0]["metrics"]],["2 门","45.0","60.0"])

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
