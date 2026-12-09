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
from knowledge_fixture import ACCOUNTS, Database, fixture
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
                                 headers={"X-Class-Token":"test-admin"})
                if saved.status_code!=200: raise RuntimeError("Failed to import "+lesson.name)
                published=client.post(base+"/publish",json={"baseRevision":saved.json["revision"],"scope":"class"},
                                      headers={"X-Class-Token":"test-admin"})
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
        expect(page.locator("#s-knowledge")).to_be_visible()
        expect(page).to_have_url(site+"/#tab=knowledge")
        knowledge=page.frame_locator("#knowledgeFrame")
        expect(knowledge.get_by_role("heading",name="知识广场")).to_be_visible()
        expect(knowledge.locator("body > header")).to_be_hidden()
        assert knowledge.locator("#studioLink, #adminLink").count()==0
        assert knowledge.get_by_role("button",name="新建文章").count()==0
        page.evaluate("var t=document.getElementById('toast');if(t)t.hidden=true")
        page.screenshot(path=str(WEB/"docs/knowledge-studio/qa/embedded-knowledge.png"))
        knowledge.locator("article.story h2 a").first.click()
        expect(knowledge.locator("article.paper h1")).to_be_visible()
        assert knowledge.get_by_role("button",name="编辑草稿").count()==0
        assert page.url.startswith(site+"/#tab=knowledge")
        (WEB/"docs/knowledge-studio/qa/embedded-knowledge.json").write_text(
            json.dumps({"section":"#s-knowledge","standaloneHeaderHidden":True,"authoringHidden":True,
                        "articleRead":True,"deepLinkReturn":"iframe","memberGate":"temporarily unavailable"},
                       ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        # A gated knowledge URL survives the ordinary identity page's callback.
        page.evaluate("localStorage.removeItem('zq_class_identity')")
        page.goto(site+"/knowledge/?article=not-published")
        page.get_by_role("button",name="前往班级登录").click()
        expect(page).to_have_url(site+"/#tab=knowledge")
        login("9999000002","测试成员")
        knowledge=page.frame_locator("#knowledgeFrame")
        expect(knowledge.locator("main")).to_contain_text("暂时无法打开",timeout=20000)
        assert knowledge.get_by_role("link",name="创作工作台").count()==0
        browser.close();server.shutdown();print("PASS site tool button / embedded knowledge / same-origin login return / member gate")

if __name__=="__main__":run()

