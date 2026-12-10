"""Confirm and cancel real scheduled article publications using the regular editor."""
import json
import logging
import tempfile
import threading
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server
from knowledge_browser import DOCS, EDGE
from knowledge_fixture import console_context
from knowledge_fixture import Database, fixture


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        app = fixture(Database(str(Path(folder) / "schedule.sqlite")), schedule=True)
        server = make_server("127.0.0.1", 0, app, threaded=True)
        site = f"http://127.0.0.1:{server.server_port}"
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        browser = pw.chromium.launch(executable_path=EDGE, headless=True)
        errors = []
        checks = []
        def login(sid, token):
            ctx = browser.new_context(timezone_id="Asia/Shanghai")
            data = json.dumps({"sid": sid, "token": token})
            ctx.add_init_script("if (window === top) localStorage.setItem('zq_class_identity'," + json.dumps(data) + ")")
            if token in {'test-admin','test-creator'}: console_context(ctx,site,token)
            page = ctx.new_page()
            page.on("pageerror", lambda err: errors.append(str(err)))
            return page

        def btn(root, name):
            return root.get_by_role("button", name=name, exact=True)

        def schedule(seconds):
            btn(author, "发布").click()
            d = author.get_by_role("dialog", name="发布设置")
            d.get_by_label("发布方式").select_option("later")
            btn(d, "确认定时发布").click()
            expect(d).to_contain_text("请选择未来")
            at = datetime.now(timezone(timedelta(hours=8))) + timedelta(seconds=seconds)
            d.get_by_label("发布时间", exact=False).fill(at.strftime("%Y-%m-%dT%H:%M:%S"))
            btn(d, "确认定时发布").click()
            expect(d).not_to_be_visible()
            expect(author.locator("#toast")).to_contain_text("已安排")

        thread.start()
        try:
            with app.extensions["knowledge_scheduler"].running(poll_interval=0.1):
                author = login("99990001", "test-admin")
                reader = login("99990002", "test-reader")
                author.goto(site + "/knowledge/#new")
                btn(author, "导入文章").click()
                author.get_by_label("选择本地文件").set_input_files(DOCS / "lessons" / "quadratic.json")
                btn(author, "导入到编辑器").click()
                btn(author, "保存草稿").click()
                expect(author.locator("main")).to_contain_text("草稿已保存")
                article = parse_qs(urlsplit(author.url).query)["article"][0]
                article_url = site + "/knowledge/?article=" + article
                schedule(90)
                reader.goto(article_url)
                expect(reader.locator("main")).to_contain_text("暂时无法打开")
                assert not reader.locator("article.paper").count()
                checks.append("未来发布对成员隐藏，时间按选择的本地时区解释")
                btn(author, "发布").click()
                btn(author, "取消定时发布").click()
                expect(author.locator("#toast")).to_contain_text("已取消")
                reader.reload()
                expect(reader.locator("main")).to_contain_text("暂时无法打开")
                checks.append("取消成功，原链接保持不可读")
                schedule(8)
                draft = author.context.request
                hdr = {"X-Class-Token": "test-admin", "X-Knowledge-Console": "qa-loopback-console"}
                deadline = time.monotonic() + 25
                while True:
                    job = draft.get(site + "/knowledge-api/articles/" + article + "/schedule", headers=hdr).json()["scheduled"]
                    if job["state"] == "published":
                        break
                    assert job["state"] == "pending" and time.monotonic() < deadline, job
                    time.sleep(0.25)
                public_copy = reader.context.request.get(site + "/knowledge-api/articles/" + article, headers={"X-Class-Token": "test-reader"})
                assert public_copy.ok, (job["scope"], job["state"], public_copy.status)
                reader.reload()
                expect(reader.locator("article.paper h1").first).to_have_text("看得见的二次函数")
                versions = draft.get(site + "/knowledge-api/articles/" + article + "/versions", headers=hdr).json()
                assert len(versions["items"]) == 1
                checks.append("到期工作线程按冻结修订完成发布，成员可读且只产生一个版本")
                assert not errors, errors
                report = {"browser": browser.version, "timezone": "Asia/Shanghai", "checks": checks, "pageErrors": errors,
                          "service": "loopback HTTP, real SQLite scheduler and synthetic session authority"}
                (DOCS / "qa" / "scheduled-browser.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
                print("PASS scheduled publication, cancellation, time zone and member visibility")
        finally:
            browser.close()
            server.shutdown()
            thread.join(timeout=5)


if __name__ == "__main__":
    run()
