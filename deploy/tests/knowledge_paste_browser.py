"""Paste one mixed KMD article through Edge's Clipboard API and keyboard into the live editor."""

from datetime import datetime, timezone
from hashlib import sha256
import json
import logging
from pathlib import Path
import tempfile
import threading
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server

from knowledge_browser import DOCS, EDGE
from knowledge_fixture import console_context
from knowledge_fixture import Database, fixture


TITLE = "匀速运动：从时间读出路程"
ARTICLE = r"""# 匀速运动：从时间读出路程

设小车从原点出发，在直线上沿同一方向以恒定速度行驶。以下三次观测均为虚构教学数据。

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 60"><title>同一直线上的起点和终点</title><path d="M 20 30 L 220 30" stroke="currentColor"/><circle cx="20" cy="30" r="5" fill="steelblue"/><circle cx="220" cy="30" r="5" fill="steelblue"/></svg>
~~~

~~~math
s(t)=vt,\qquad t\geq 0
~~~

~~~chart
{"kind":"bar","labels":["1 秒","2 秒","3 秒"],"series":[{"name":"路程（米）","values":[2,4,6]}],"source":"教学模拟，速度为 2 米/秒"}
~~~

~~~function
{"domain":[0,4,0,16],"controls":[{"key":"v","label":"速度（米/秒）","kind":"range","min":1,"max":4,"step":1,"value":2}],"curves":[{"label":"路程","expr":"v*x"}],"outputs":[{"label":"3 秒时的路程（米）","expr":"3*v"}]}
~~~

~~~quiz
{"questions":[{"kind":"single","prompt":"速度为 3 米/秒时，3 秒走了多远？","choices":["6 米","9 米","12 米"],"answer":"9 米","hints":["用速度乘以时间。"],"explanation":"3 米/秒乘以 3 秒，得到 9 米。"}]}
~~~
"""
TYPES = ["markdown", "svg", "math", "chart", "function", "quiz"]


def button(page, label):
    return page.get_by_role("button", name=label, exact=True)


def paste_once(page, source):
    """The test observes the browser's paste event. Only Ctrl+V populates the form."""
    button(page, "导入文章").click()
    box = page.get_by_label("导入原文", exact=True)
    box.evaluate("""el=>{
      window.pasteEvidence={events:0};
      el.addEventListener('paste',event=>{
        const p=window.pasteEvidence;
        p.events++;p.isTrusted=event.isTrusted;p.types=[...event.clipboardData.types];
        p.files=event.clipboardData.files.length;
      });
      el.addEventListener('input',event=>{window.pasteEvidence.inputType=event.inputType;});
    }""")
    page.bring_to_front()
    box.focus()
    page.evaluate("text=>navigator.clipboard.writeText(text)", source)
    page.keyboard.press("Control+v")
    expect(box).to_have_value(source)
    evidence = page.evaluate("window.pasteEvidence")
    assert evidence["events"] == 1 and evidence["isTrusted"], evidence
    assert "text/plain" in evidence["types"] and evidence["files"] == 0, evidence
    assert evidence["inputType"] == "insertFromPaste", evidence
    return evidence


def save(page):
    button(page, "保存草稿").click()
    expect(page.locator("main")).to_contain_text("草稿已保存 · 修订")
    return parse_qs(urlsplit(page.url).query)["article"][0]


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        app = fixture(Database(str(Path(temp) / "paste.sqlite")))
        server = make_server("127.0.0.1", 0, app, threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        site = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=EDGE if Path(EDGE).exists() else None, headless=True)
        errors = []

        def session(token, sid, width):
            ctx = browser.new_context(viewport={"width": width, "height": 844},
                                      reduced_motion="reduce", color_scheme="dark" if width < 500 else "light")
            ctx.add_init_script("localStorage.setItem('zq_class_identity',"
                                + json.dumps(json.dumps({"sid": sid, "token": token})) + ")")
            if token in {'test-admin','test-creator'}: console_context(ctx,site,token)
            p = ctx.new_page()
            p.set_default_timeout(12000)
            p.on("pageerror", lambda error: errors.append(str(error)))
            return p

        creator = session("test-admin", "99990001", 1360)
        member = session("test-reader", "99990002", 390)
        creator.context.grant_permissions(["clipboard-read", "clipboard-write"], origin=site)
        client = app.test_client()
        admin = {"X-Class-Token": "test-admin", "X-Knowledge-Console": "qa-loopback-console"}
        reader = {"X-Class-Token": "test-reader"}
        try:
            creator.goto(site + "/knowledge/#new")
            paste_event = paste_once(creator, ARTICLE)
            button(creator, "检查内容").click()
            expect(creator.get_by_role("dialog")).to_contain_text("识别到 6 个内容块")
            expect(creator.locator("dialog .err")).to_have_count(0)
            button(creator, "导入到编辑器").click()
            expect(creator.get_by_label("文章标题", exact=True)).to_have_value(TITLE)
            expect(creator.locator(".workspace section.block")).to_have_count(6)
            aid = save(creator)
            endpoint = "/knowledge-api/articles/" + aid
            draft = client.get(endpoint + "/draft", headers=admin).json
            assert [b["type"] for b in draft["document"]["blocks"]] == TYPES
            prepublish = client.get(endpoint, headers=reader).status_code
            assert prepublish in (403, 404)
            button(creator, "发布").click()
            creator.get_by_label("可见范围").select_option("class")
            button(creator, "确认发布").click()
            expect(creator.locator("article.paper")).to_be_visible()
            member.goto(site + "/knowledge/?article=" + aid)
            paper = member.locator("article.paper")
            expect(paper.locator("h1").first).to_have_text(TITLE)
            expect(paper.locator('[data-type="markdown"]')).to_contain_text("虚构教学数据")
            for kind in TYPES:
                section = paper.locator(f'.ks-block[data-type="{kind}"]')
                section.scroll_into_view_if_needed()
            image = paper.locator('[data-type="svg"] img')
            expect(image).to_be_visible()
            assert image.evaluate("async i=>{await i.decode();return i.naturalWidth>0&&i.naturalHeight>0;}")
            expect(paper.locator('[data-type="math"] .katex')).to_be_visible()
            chart = paper.locator('[data-type="chart"] .ks-chart')
            expect(chart.locator("svg")).to_be_visible()
            values = chart.evaluate("el=>window.echarts.getInstanceByDom(el).getOption().series[0].data")
            assert values == [2, 4, 6], values
            lab = paper.locator('[data-type="function"]')
            slider = lab.locator('input[type="range"]')
            expect(lab.locator("dd")).to_have_text("6")
            curves = lab.locator(".ks-coordinate path")
            paths = "items=>items.map(p=>p.getAttribute('d'))"
            previous = curves.evaluate_all(paths)
            slider.focus()
            slider.press("ArrowRight")
            expect(slider).to_have_value("3")
            expect(lab.locator("dd")).to_have_text("9")
            assert curves.evaluate_all(paths) != previous
            question = paper.locator('[data-type="quiz"]')
            question.get_by_role("radio", name="9 米").check()
            button(question, "检查答案").click()
            expect(question).to_contain_text("答对了。3 米/秒乘以 3 秒，得到 9 米。")
            published = client.get(endpoint, headers=reader).json
            assert published["scope"] == "class" and published["version"] == 1
            assert [b["type"] for b in published["document"]["blocks"]] == TYPES
            anonymous = client.get(endpoint).status_code
            assert anonymous in (401, 403, 404)
            print("PASS trusted Ctrl+V imported six block types; class member read, moved the slider, and answered")

            # A second document exercises recovery. The original successful import above had one paste.
            bad = ARTICLE.replace('"kind":"bar"', '"kind":!"bar"')
            line = next(i + 1 for i, text in enumerate(bad.splitlines()) if '"kind":!' in text)
            creator.goto(site + "/knowledge/#new")
            repair_event = paste_once(creator, bad)
            button(creator, "检查内容").click()
            diagnostic = creator.locator("dialog .err").first
            expect(diagnostic).to_contain_text(f"第 {line} 行")
            expect(diagnostic).to_contain_text("chart")
            button(creator, "导入到编辑器").click()
            original = creator.get_by_label("KMD 源码")
            expect(original).to_have_value(bad)
            original.focus()
            original.evaluate("""el=>{const index=el.value.indexOf('!"bar"');el.setSelectionRange(index,index+1);}""")
            creator.keyboard.press("Backspace")
            expect(original).to_have_value(ARTICLE)
            repaired = save(creator)
            fixed = client.get("/knowledge-api/articles/" + repaired + "/draft", headers=admin).json
            assert [b["type"] for b in fixed["document"]["blocks"]] == TYPES
            assert not errors, errors
            print("PASS invalid chart reported its source line; complete raw paste retained, repaired and saved")
            report = {
                "checkedAt": datetime.now(timezone.utc).isoformat(),
                "browser": browser.version,
                "userAgent": creator.evaluate("navigator.userAgent"),
                "backend": "loopback Flask with temporary SQLite and separate synthetic class identities",
                "creatorViewport": "1360×844 light", "memberViewport": "390×844 dark (simulated viewport)",
                "input": {"format": "Markdown text with KMD fences", "utf8Bytes": len(ARTICLE.encode()),
                          "sha256": sha256(ARTICLE.encode()).hexdigest(), "browserEvent": paste_event},
                "article": {"title": TITLE, "draftRevision": draft["revision"], "scope": published["scope"],
                            "publishedVersion": published["version"], "serverBlockTypes": TYPES,
                            "memberBeforePublicationHttpStatus": prepublish, "unauthenticatedHttpStatus": anonymous},
                "member": {"svgDecoded": True, "katexVisible": True, "chartValues": values, "speed": [2, 3],
                           "distanceAtThreeSeconds": [6, 9], "curveChanged": True, "correctQuizAnswer": "9 米"},
                "repair": {"browserEvent": repair_event, "field": "chart", "reportedLine": line,
                           "originalTextPreserved": True, "singleCharacterCorrection": True,
                           "savedBlockCount": len(fixed["document"]["blocks"])},
                "pageErrors": errors,
            }
            (DOCS / "qa" / "paste-browser.json").write_text(
                json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    run()
