"""Real browser author/reader journeys. Runs only an isolated, disposable loopback fixture.

Install Playwright in the test environment. EDGE_PATH may select an installed Chromium browser.
"""
import json
import logging
import os
from pathlib import Path
import sys
import tempfile
import threading
import time
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright, expect
from werkzeug.serving import make_server
from knowledge_fixture import fixture, Database

WEB = Path(__file__).resolve().parents[2]
DOCS = WEB / "docs/knowledge-studio"
EDGE = os.environ.get("EDGE_PATH", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    evidence = DOCS / "qa"
    evidence.mkdir(exist_ok=True)
    errors = []
    reports = []
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        server = make_server("127.0.0.1", 0, fixture(Database(str(Path(temp, "test.sqlite")))), threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        site = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=EDGE if Path(EDGE).exists() else None, headless=True)
        def page_for(token, sid, mobile=False):
            ctx = browser.new_context(viewport={"width": 390 if mobile else 1440, "height": 844 if mobile else 960},
                                      color_scheme="dark" if mobile else "light", reduced_motion="reduce",
                                      permissions=["clipboard-read","clipboard-write"])
            ctx.add_init_script("if (window === window.top) localStorage.setItem('zq_class_identity',"+json.dumps(json.dumps({"sid":sid,"token":token}))+")")
            page = ctx.new_page()
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.set_default_timeout(9000)
            return page
        creator = page_for("test-admin","99990001")
        reader = page_for("test-reader","99990002",True)
        def button(p, text):
            return p.get_by_role("button",name=text,exact=True)
        def reader_menu(p):
            p.evaluate("window.scrollTo(0,0)")
            p.wait_for_timeout(120)
            p.locator("article.paper h1").click(button="right")
            return p.get_by_role("menu")
        def edit_input(p,block):
            row=p.locator('section.block[data-id="'+block+'"]')
            row.locator("summary").first.click()
            return row.locator("textarea").first
        def publish(p):
            button(p,"发布").click()
            button(p,"确认发布").click()
            expect(p.locator("article.paper")).to_be_visible()
            return parse_qs(urlsplit(p.url).query)["article"][0]
        def toc_read(page):
            for section in page.locator("article.paper section.ks-block").all():
                if section.is_visible():
                    section.scroll_into_view_if_needed()
                    page.wait_for_timeout(55)
            page.wait_for_timeout(600)
            return page.locator(".paper [data-error=true]").all_text_contents()
        for path in sorted((DOCS/"lessons").glob("*.json")):
            source=json.loads(path.read_text(encoding="utf-8"))
            creator.goto(site+"/knowledge/#new")
            if path.stem=="database":
                button(creator,"AI 提示词").click()
                creator.get_by_label("知识主题",exact=True).fill("数据库查询")
                button(creator,"复制 AI 创作提示词").click()
                prompt=creator.evaluate("navigator.clipboard.readText()")
                assert "数据库查询" in prompt and "code-trace" in prompt and "protocolVersion" in prompt and "knowledge-ai-format.md" in prompt
                expect(creator.locator("dialog").get_by_role("button",name="下载格式规范")).to_be_visible()
                creator.locator("dialog").get_by_role("button",name="关闭").click()
            button(creator,"导入文章").click()
            creator.get_by_label("选择本地文件").set_input_files(path)
            expect(creator.locator("dialog")).to_contain_text("识别到")
            button(creator,"导入到编辑器").click()
            expect(creator.get_by_label("文章标题",exact=True)).to_have_value(source["title"])
            if path.stem=="database":
                svg=next(b for b in source["blocks"] if b["type"]=="svg")
                it=edit_input(creator,svg["id"])
                it.fill(it.input_value().replace("客户端","教学客户端"))
                experiment=next(b for b in source["blocks"] if b["type"]=="interactive" and b["props"].get("table"))
                it=edit_input(creator,experiment["id"])
                params=json.loads(it.input_value());params["controls"][0]["value"]=3;it.fill(json.dumps(params,ensure_ascii=False))
                creator.get_by_label("编辑模式").select_option("source")
                assert "教学客户端" in creator.get_by_label("KMD 源码").input_value()
                creator.get_by_label("编辑模式").select_option("split")
                expect(creator.locator(".source-split .ks-reader")).to_be_visible()
                creator.get_by_label("编辑模式").select_option("visual")
                button(creator,"多端预览").click()
                dlg=creator.locator("dialog")
                dlg.locator("select").nth(0).select_option("390px")
                dlg.locator("select").nth(1).select_option("dark")
                expect(dlg.locator(".preview")).to_have_attribute("data-theme","dark")
                dlg.get_by_role("button",name="关闭").click()
                button(creator,"保存草稿").click()
                expect(creator.locator("main")).to_contain_text("草稿已保存")
                creator.screenshot(path=evidence/"editor.png")
            aid=publish(creator)
            start=time.perf_counter()
            reader.goto(site+"/knowledge/?article="+aid)
            expect(reader.locator(".paper h1").first).to_have_text(source["title"])
            visible_ms=round((time.perf_counter()-start)*1000)
            fails=toc_read(reader)
            assert not fails, (path.name, fails)
            reports.append({"file":path.name,"blocks":len(source["blocks"]),"mobile_title_ms":visible_ms})
            if path.stem=="quadratic":
                block=reader.locator('section[data-type="function"]')
                slider=block.locator('input[type="range"]').first
                slider.scroll_into_view_if_needed()
                paths=block.locator(".ks-coordinate path")
                before=paths.evaluate_all("items => items.map(p => p.getAttribute('d'))")
                slider.fill("2")
                reader.wait_for_timeout(150)
                assert before!=paths.evaluate_all("items => items.map(p => p.getAttribute('d'))")
                block.screenshot(path=evidence/"function-dark-mobile.png")
                reader_menu(reader).get_by_role("menuitem",name="导出",exact=True).click()
                for label in ["Markdown","KMD","文章长图","静态 PDF","离线 HTML"]:
                    with reader.expect_download(timeout=35000) as captured: button(reader,label).click()
                    data=Path(captured.value.path()).read_bytes()
                    assert len(data)>200,(label,len(data))
                    if label=="文章长图":
                        assert data.startswith(b"\x89PNG")
                    elif label=="静态 PDF":
                        assert data.startswith(b"%PDF") and b"/Type /Page" in data
                    elif label=="离线 HTML":
                        assert "查看答案与解析" in data.decode() and b"test-reader" not in data
                        offline_path=Path(temp)/"lesson.html";offline_path.write_bytes(data)
                        local=browser.new_page();requests=[]
                        local.on("request",lambda req: requests.append(req.url) if req.url.startswith(("http:","https:")) else None)
                        local.context.route("http**/*",lambda route: route.abort())
                        local.goto(offline_path.as_uri())
                        local_slider=local.locator('[data-type="function"] input[type="range"]').first
                        expect(local_slider).to_be_visible()
                        local_slider.fill("-2");expect(local.locator('[data-type="function"]')).to_contain_text("向下")
                        assert not requests,requests
                        local.close()
                reader.locator("dialog").get_by_role("button",name="关闭").click()
            if path.stem=="database":
                reader.locator('section[data-type="quiz"] input[value="2"]').check()
                button(reader,"检查答案").click()
                expect(reader.locator('section[data-type="quiz"]')).to_contain_text("答对了")
                reader_menu(reader).get_by_role("menuitem",name="收藏",exact=True).click()
                expect(reader.locator("#toast")).to_contain_text("已收藏")
                button(reader,"分享").click()
                url=reader.get_by_label("分享链接").input_value()
                assert parse_qs(urlsplit(url).query)=={"article":[aid]}
                reader.locator("dialog").get_by_role("button",name="关闭").click()
                reader_menu(reader).get_by_role("menuitem",name="导出",exact=True).click()
                with reader.expect_download() as dl: button(reader,"结构化 JSON").click()
                assert json.loads(Path(dl.value.path()).read_text(encoding="utf-8"))["id"]==aid
                reader.locator("dialog").get_by_role("button",name="关闭").click()
                reader_menu(creator).get_by_role("menuitem",name="编辑草稿",exact=True).click()
                creator.get_by_label("文章标题",exact=True).fill("数据库 · 第二版")
                button(creator,"保存草稿").click()
                expect(creator.locator("main")).to_contain_text("草稿已保存")
                reader.reload()
                expect(reader.locator(".paper h1").first).to_have_text(source["title"])
                publish(creator)
                reader.reload();expect(reader.locator(".paper h1").first).to_have_text("数据库 · 第二版")
                reader_menu(creator).get_by_role("menuitem",name="编辑草稿",exact=True).click()
                button(creator,"发布历史").click()
                creator.once("dialog",lambda d:d.accept())
                creator.locator("dialog .listrow").filter(has_text="v1 ").get_by_role("button").click()
                expect(creator.get_by_label("文章标题",exact=True)).to_have_value(source["title"])
                reader.reload();expect(reader.locator(".paper h1").first).to_have_text(source["title"])
                creator.get_by_role("link",name="内容管理").click()
                row=creator.locator("div.sectionline").filter(has_text=source["title"])
                creator.once("dialog",lambda d:d.accept());row.get_by_role("button",name="撤回",exact=True).click()
                expect(row).to_contain_text("已撤回")
                reader.goto(url);expect(reader.locator("main")).to_contain_text("暂时无法打开");assert not reader.locator(".paper").count()
            print("PASS",path.name,flush=True)
        assert not errors,errors
        result={"browser":browser.version,"desktop":"1440x960 light","mobile":"390x844 dark / emulated viewport","lessons":reports,
                "page_errors":errors,"backend":"loopback Flask/SQLite; separate synthetic admin and member sessions"}
        (evidence/"web-journey.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        browser.close();server.shutdown()

if __name__=="__main__":
    run()

