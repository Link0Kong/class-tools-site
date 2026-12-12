"""Check the real site tool registry, generated bundle and post-login handoff on loopback."""
import json
import logging
from pathlib import Path
import tempfile
import threading
from dataclasses import replace
from unittest.mock import patch
from urllib.parse import urlsplit
from flask import send_from_directory
from playwright.sync_api import sync_playwright, expect
from werkzeug.serving import make_server
from knowledge_fixture import ACCOUNTS, Database, FIXTURE_CONSOLE, fixture
from knowledge_browser import EDGE,WEB


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    # The production login form requires a ten-digit student number. Both
    # simulated services must resolve its test session to the same student.
    host_accounts = {
        token: replace(ACCOUNTS[token], sid=sid)
        for token, sid in (("test-admin", "9999000001"), ("test-reader", "9999000002"))
    }
    with patch.dict(ACCOUNTS, host_accounts), tempfile.TemporaryDirectory() as root, sync_playwright() as pw:
        app=fixture(Database(str(Path(root)/"qa.db")))
        app.add_url_rule("/",view_func=lambda: send_from_directory(WEB/"tools","index.html"))
        app.add_url_rule("/assets/<path:name>",endpoint="site_asset",
                         view_func=lambda name: send_from_directory(WEB/"tools/assets",name))
        with app.test_client() as client:
            for lesson in sorted((WEB/"docs/knowledge-studio/lessons").glob("*.json")):
                document=json.loads(lesson.read_text(encoding="utf8"))
                base="/knowledge-api/articles/"+document["id"]
                saved=client.put(base+"/draft",json={"baseRevision":0,"document":document},
                                 headers={"X-Class-Token":"test-admin", "X-Knowledge-Console":FIXTURE_CONSOLE})
                if saved.status_code!=200: raise RuntimeError("Failed to import "+lesson.name)
                published=client.post(base+"/publish",json={"baseRevision":saved.json["revision"],"scope":"class"},
                                      headers={"X-Class-Token":"test-admin", "X-Knowledge-Console":FIXTURE_CONSOLE})
                if published.status_code!=200: raise RuntimeError("Failed to publish "+lesson.name)
        server=make_server("127.0.0.1",0,app,threaded=True)
        threading.Thread(target=server.serve_forever,daemon=True).start()
        site=f"http://127.0.0.1:{server.server_port}"
        browser=pw.chromium.launch(executable_path=EDGE if Path(EDGE).is_file() else None)
        ctx=browser.new_context(service_workers="block")
        def route(request):
            if urlsplit(request.request.url).path.endswith("/rpc/class_verify"):
                who=request.request.post_data_json
                admin=who["p_sid"]=="9999000001"
                request.fulfill(json={"ok":True,"sid":who["p_sid"],"name":who["p_name"],"is_admin":admin,
                                      "token":"test-admin" if admin else "test-reader"})
            elif urlsplit(request.request.url).hostname=="127.0.0.1":request.continue_()
            else:request.abort()
        ctx.route("**/*",route)
        page=ctx.new_page();page.goto(site)
        def login(sid,name):
            page.locator("#igSid").fill(sid);page.locator("#igName").fill(name)
            page.locator("#igAgree").check();page.locator("#igGo").click()
        login("9999000001","测试管理员")
        page.locator('#tabsBar [data-tab=all]').click()
        page.locator('#s-all button[data-open=knowledge]').click()
        expect(page.locator("#s-knowledge.on")).to_be_visible()
        assert page.url.startswith(site+"/#tab=knowledge")
        page.wait_for_function("""() => {
          const root = document.getElementById('knowledgeRoot');
          return root.shadowRoot && ['--ink','--line','--surface','--accent'].every(
            key=>getComputedStyle(root).getPropertyValue(key).trim());
        }""", timeout=5000)
        expect(page.get_by_role("heading",name="知识广场")).to_be_visible()
        expect(page.locator("#tabsBar")).to_be_visible()
        page.locator('#s-knowledge [data-view="latest"]').click()
        page.get_by_label("搜索知识", exact=True).fill("二次函数")
        expect(page.locator("article.story h2 a")).to_have_count(1)
        assert page.locator("#s-knowledge iframe, #studioLink, #adminLink").count()==0
        page.locator("article.story h2 a").first.click()
        expect(page.locator("article.paper h1")).to_be_visible()
        assert page.get_by_role("button",name="编辑草稿").count()==0
        assert page.url.startswith(site+"/#tab=knowledge&article=")
        page.get_by_role("button", name="导出", exact=True).click()
        with page.expect_download(timeout=15000) as saved:
            page.locator('dialog [data-format="json"]').click()
        assert json.loads(saved.value.path().read_text(encoding="utf8"))["id"]=="quadratic"
        page.keyboard.press("Escape")
        page.locator(".reading-actions").get_by_role("button", name="分享", exact=True).click()
        with page.expect_download(timeout=20000) as image:
            page.get_by_role("button", name="保存二维码",exact=True).click()
        assert image.value.path().read_bytes().startswith(b"\x89PNG")
        page.keyboard.press("Escape")
        page.go_back()
        expect(page.get_by_label("搜索知识",exact=True)).to_have_value("二次函数")
        expect(page.locator('#s-knowledge [data-view="latest"]')).to_have_attribute("aria-pressed","true")
        page.get_by_role("button", name="实验记录", exact=True).click()
        expect(page.get_by_role("heading",name="我的实验记录")).to_be_visible()
        expect(page.locator("#tabsBar")).to_be_visible()
        assert "#tab=knowledge&view=notes" in page.url
        page.go_back()
        expect(page.get_by_label("搜索知识",exact=True)).to_have_value("二次函数")
        page.locator('#tabsBar [data-tab=all]').click()
        expect(page.locator("#tabsBar")).to_be_visible()
        # A gated knowledge URL survives the ordinary identity page's callback.
        page.evaluate("localStorage.removeItem('zq_class_identity')")
        page.goto(site+"/knowledge/?article=not-published")
        page.get_by_role("button",name="前往班级登录").click()
        expect(page).to_have_url(site+"/#tab=knowledge")
        login("9999000002","测试成员")
        knowledge=page
        expect(knowledge.locator("#s-knowledge main")).to_contain_text("暂时无法打开",timeout=20000)
        assert knowledge.get_by_role("link",name="创作工作台").count()==0
        browser.close();server.shutdown();print("PASS site tool button / embedded knowledge / search restoration / same-origin login return / member gate")

if __name__=="__main__":run()

