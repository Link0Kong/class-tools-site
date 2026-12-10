"""Exercise connection loss, encrypted recovery, stale editors and scoped shares in Chromium."""
import json
import logging
from pathlib import Path
import tempfile
import threading
from urllib.parse import parse_qs,urlsplit
from playwright.sync_api import expect,sync_playwright
from werkzeug.serving import make_server
from knowledge_fixture import console_context
from knowledge_fixture import fixture,Database
from knowledge_browser import DOCS,EDGE


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        app=fixture(Database(str(Path(temp)/"db.sqlite")))
        server=make_server("127.0.0.1",0,app,threaded=True)
        threading.Thread(target=server.serve_forever,daemon=True).start()
        site=f"http://127.0.0.1:{server.server_port}"
        browser=pw.chromium.launch(executable_path=EDGE if Path(EDGE).exists() else None)
        ctx=browser.new_context()
        console_context(ctx,site,'test-admin')
        ctx.add_init_script("if (window===top) localStorage.setItem('zq_class_identity',JSON.stringify({sid:'99990001',token:'test-admin'}))")
        def page(route):
            p=ctx.new_page();p.set_default_timeout(8500);p.goto(site+route);return p
        def click(p,text): p.get_by_role("button",name=text,exact=True).click()
        # Create through the real API, then edit independently from two ordinary pages.
        source=json.loads((DOCS/"lessons/quadratic.json").read_text(encoding="utf8"))
        client=app.test_client();auth={"X-Class-Token":"test-admin", "X-Knowledge-Console": "qa-loopback-console"}
        path="/knowledge-api/articles/quadratic"
        assert client.put(path+"/draft",json={"document":source,"baseRevision":0},headers=auth).status_code==200
        p=page("/knowledge/?article=quadratic#edit")
        other=page("/knowledge/?article=quadratic#edit")
        expect(other.get_by_label("文章标题",exact=True)).to_have_value(source["title"])
        p.evaluate("navigator.serviceWorker.ready")
        p.wait_for_function("navigator.serviceWorker.controller !== null")
        ctx.set_offline(True)
        p.get_by_label("文章标题",exact=True).fill("离线编辑标题")
        p.wait_for_timeout(1400)
        stored=p.evaluate("Object.entries(localStorage).filter(([k])=>k.startsWith('ct.knowledge.recovery.'))")
        assert stored and "离线编辑标题" not in str(stored)
        recovered=ctx.new_page()
        recovered.goto(site+"/knowledge/#studio")
        recovered.get_by_role("button",name="离线编辑标题").click()
        expect(recovered.get_by_label("文章标题",exact=True)).to_have_value("离线编辑标题")
        recovered.close()
        ctx.set_offline(False)
        expect(p.locator("main")).to_contain_text("草稿已保存 · 修订 2")
        assert client.get(path+"/draft",headers=auth).json["document"]["title"]=="离线编辑标题"
        other.get_by_label("文章标题",exact=True).fill("另一台设备的更改")
        click(other,"保存草稿")
        expect(other.locator("main")).to_contain_text("另一设备已更新")
        assert client.get(path+"/draft",headers=auth).json["document"]["title"]=="离线编辑标题"
        other.wait_for_timeout(250)
        click(other,"草稿列表")
        partial=other.locator("main").get_by_role("button",name="另一台设备的更改")
        expect(partial).to_be_visible();partial.click()
        expect(other.get_by_label("文章标题",exact=True)).to_have_value("另一台设备的更改")
        click(other,"保存草稿");expect(other.locator("main")).to_contain_text("另一设备已更新")
        click(other,"另存为新草稿");click(other,"保存草稿")
        expect(other.locator("main")).to_contain_text("草稿已保存 · 修订 1")
        # Original article goes public with a revocable capability.
        res=client.post(path+"/publish",headers=auth,json={"baseRevision":2,"scope":"public"}).json
        link=site+"/knowledge/?article=quadratic&share="+res["share"]
        outsider=browser.new_context();guest=outsider.new_page()
        guest.goto(link);expect(guest.locator(".paper h1").first).to_have_text("离线编辑标题")
        # An expired token must still be able to follow an intentionally public link.
        guest.evaluate("localStorage.setItem('zq_class_identity',JSON.stringify({sid:'99990009',token:'expired'}))")
        guest.reload();expect(guest.locator(".paper h1").first).to_have_text("离线编辑标题")
        member=page("/knowledge/?article=quadratic")
        expect(member.locator(".paper h1").first).to_be_visible()
        member.wait_for_function("Object.keys(localStorage).some(k=>k.startsWith('ct.knowledge.recent.'))")
        encrypted=member.evaluate("Object.entries(localStorage).filter(([k])=>k.startsWith('ct.knowledge.recent.'))")
        assert "离线编辑标题" not in str(encrypted)
        member.reload();expect(member.locator(".paper h1").first).to_be_visible()
        assert client.post(path+"/withdraw",headers=auth,json={"baseRevision":res["revision"]}).status_code==200
        member.reload();expect(member.locator("main")).to_contain_text("暂时无法打开")
        assert not member.evaluate("Object.keys(localStorage).some(k=>k==='ct.knowledge.recent.99990001.quadratic')")
        guest.reload();expect(guest.locator("main")).to_contain_text("暂时无法打开")
        print("PASS offline recovery / reconnect / independent writers / recover as copy / revoked private cache / anonymous and expired-session public links")
        browser.close();server.shutdown()

if __name__=="__main__":
    run()

