"""Verify an explicit server rejection seals local knowledge content across reloads and tabs."""

import json
import logging
from pathlib import Path
import tempfile
import threading
from time import monotonic

from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server

from knowledge_browser import DOCS, EDGE
from knowledge_fixture import ACCOUNTS, Database, fixture


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    creator = ACCOUNTS["test-admin"]
    ACCOUNTS["test-rotated"] = creator
    try:
        with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
            app = fixture(Database(str(Path(tmp) / "sessions.sqlite")))
            client, auth = app.test_client(), {"X-Class-Token": "test-admin", "X-Knowledge-Console": "qa-loopback-console"}
            doc = json.loads((DOCS / "lessons/quadratic.json").read_text(encoding="utf8"))
            path = "/knowledge-api/articles/quadratic"
            saved = client.put(path + "/draft", json={"document": doc, "baseRevision": 0}, headers=auth)
            assert saved.status_code == 200
            assert client.post(path + "/publish", json={"baseRevision": saved.json["revision"], "scope": "class"},
                               headers=auth).status_code == 200
            server = make_server("127.0.0.1", 0, app, threaded=True)
            threading.Thread(target=server.serve_forever, daemon=True).start()
            url = f"http://127.0.0.1:{server.server_port}/knowledge/"
            browser = pw.chromium.launch(executable_path=EDGE if Path(EDGE).exists() else None)
            ctx = browser.new_context()
            from knowledge_fixture import console_context
            console_context(ctx,url.removesuffix("/knowledge/"),"test-admin")
            ctx.add_init_script("""
              if(window===top&&!localStorage.getItem('zq_class_identity')){
                localStorage.setItem('zq_class_identity',JSON.stringify({sid:'99990001',token:'test-admin'}));
              }""")
            reader, editor = ctx.new_page(), ctx.new_page()
            for p in [reader, editor]:
                p.set_default_timeout(8500)
            reader.goto(url + "?article=quadratic#read")
            expect(reader.locator(".paper h1")).to_have_text(doc["title"])
            editor.goto(url + "?article=quadratic#edit")
            title = editor.get_by_label("文章标题", exact=True)
            expect(title).to_have_value(doc["title"])
            editor.evaluate("navigator.serviceWorker.ready")
            if not editor.evaluate("Boolean(navigator.serviceWorker.controller)"):
                editor.reload()
                expect(title).to_have_value(doc["title"])

            def wait(p, predicate):
                until = monotonic() + 8.5
                while not p.evaluate(predicate):
                    if monotonic() >= until:
                        raise AssertionError(predicate)
                    p.wait_for_timeout(30)

            wait(editor, "navigator.serviceWorker.controller !== null")
            wait(reader, "Object.keys(localStorage).some(k=>k.startsWith('ct.knowledge.recent.'))")
            title.fill("已撤销会话的未发布草稿")
            records = """async()=> (await (await import('./session.js')).recoverAll()).map(r=>r.document.title)"""
            wait(editor, """async()=> (await (await import('./session.js')).recoverAll())
                                    .some(r=>r.document.title==='已撤销会话的未发布草稿')""")
            # Revoke the fixture's actual credential, while leaving the previous sid and token on disk.
            del ACCOUNTS["test-admin"]
            # A concurrent asset or autosave request can also observe the real 401 first.
            reader.evaluate("() => [...document.querySelectorAll('button')].find(b=>b.textContent==='收藏')?.click()")
            expect(reader.get_by_role("heading", name="需要班级身份")).to_be_visible()
            expect(editor.get_by_role("heading", name="需要班级身份")).to_be_visible()
            assert editor.evaluate(records) == []
            assert not reader.locator(".paper").count() and not title.count()
            ctx.set_offline(True)
            editor.goto(url + "#studio")
            expect(editor.get_by_role("heading", name="需要班级身份")).to_be_visible()
            reader.reload()
            expect(reader.get_by_role("heading", name="需要班级身份")).to_be_visible()
            assert editor.evaluate(records) == []
            assert not editor.get_by_role("button", name="已撤销会话的未发布草稿").count()
            print("PASS real 401 removes active page content in both tabs and seals offline recovery after reload")
            # Fresh credential for the same member. It verifies online and can store only its own new drafts.
            reader.close()
            ctx.unroute_all()
            console_context(ctx,url.removesuffix("/knowledge/"),"test-rotated")
            editor.evaluate("""() => localStorage.setItem('zq_class_identity',
              JSON.stringify({sid:'99990001',token:'test-rotated'}))""")
            editor.reload()
            expect(editor.locator("main")).to_contain_text("暂时无法打开")
            assert editor.evaluate(records) == []
            ctx.set_offline(False)
            editor.goto(url + "?article=quadratic#edit")
            expect(title).to_have_value(doc["title"])
            assert editor.evaluate(records) == []
            ctx.set_offline(True)
            title.fill("新会话自己的草稿")
            editor.get_by_role("button", name="草稿列表", exact=True).click()
            expect(editor.get_by_role("button", name="新会话自己的草稿")).to_be_visible()
            assert editor.evaluate(records) == ["新会话自己的草稿"]
            print("PASS same member with a fresh online-verified credential cannot read previous-token drafts")
            browser.close()
            server.shutdown()
    finally:
        ACCOUNTS["test-admin"] = creator
        ACCOUNTS.pop("test-rotated", None)


if __name__ == "__main__":
    run()
