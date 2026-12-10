"""Integrated reader, console, static and narrow-viewport acceptance on loopback."""

import json
import logging
import tempfile
import threading
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server
from knowledge_fixture import Database, FIXTURE_CONSOLE, console_context, fixture
from knowledge.protocol import registry
from test_knowledge import lesson

EDGE = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        app = fixture(Database(str(Path(temp) / "learning.sqlite")))
        doc = lesson()
        doc.update(id="learning", title="力学实验手册", tags=["实验"], category="物理")
        doc["blocks"] = [
            {"id": t, "type": t, "version": 1, "props": v["defaults"]}
            for t, v in registry().items()
            if v["editor"] == "learning"
        ]
        client = app.test_client()
        header = {"X-Class-Token": "test-admin", "X-Knowledge-Console": FIXTURE_CONSOLE}
        root = "/knowledge-api/articles/learning"
        assert (
            client.put(root + "/draft", json={"baseRevision": 0, "document": doc}, headers=header).status_code
            == 200
        )
        assert (
            client.post(
                root + "/publish", json={"baseRevision": 1, "scope": "class"}, headers=header
            ).status_code
            == 200
        )
        server = make_server("127.0.0.1", 0, app, threaded=True)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        origin = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=str(EDGE) if EDGE.exists() else None)
        errors = []
        try:
            ctx = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
            ctx.add_init_script(
                "localStorage.setItem('zq_class_identity',JSON.stringify({sid:'99990002',token:'test-reader'}))"
            )
            page = ctx.new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(origin + "/knowledge/#new")
            expect(page.get_by_role("heading", name="知识广场")).to_be_visible()
            expect(page.get_by_role("button", name="为你推荐")).to_have_attribute("aria-pressed", "true")
            page.get_by_role("button", name="减少推荐").click()
            page.get_by_role("button", name="撤销", exact=True).click()
            page.get_by_role("button", name="阅读偏好").click()
            page.get_by_label("关注的学科或标签").fill("物理、实验")
            page.get_by_role("button", name="保存偏好").click()
            page.get_by_role("link", name="力学实验手册", exact=True).click()
            expect(page.locator(".ks-learning")).to_have_count(9)
            page.get_by_role("button", name="查看答案").click()
            expect(page.locator('[data-type="flashcards"]')).to_contain_text("m/s")
            page.get_by_label("查找术语").fill("不存在")
            expect(page.locator('[data-type="glossary"]')).to_contain_text("没有匹配")
            page.get_by_role("button", name="量程和单位").click()
            expect(page.locator('[data-type="branching"]')).to_contain_text("统一量程")
            page.get_by_role("button", name="检查顺序").click()
            expect(page.locator('[data-type="order-practice"]')).to_contain_text("再调整")
            expect(page.locator('[data-type="linear-fit"]')).to_contain_text("残差")
            page.get_by_label("数值", exact=True).fill("250")
            expect(page.locator('[data-type="unit-converter"]')).to_contain_text("2.5 m")
            page.get_by_label("我的实验记录", exact=True).fill("仅个人可见的测量 2.5 m")
            page.get_by_role("button", name="保存我的记录").click()
            expect(page.locator('[data-type="lab-notebook"] output')).to_have_text("已保存")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            static = page.evaluate(
                """async doc=>{
              const {renderDocument}=await import('/knowledge/core/index.js');
              const host=document.createElement('div');document.body.append(host);
              const stop=renderDocument(host,doc,{eager:true,staticLearning:true});
              await stop.ready;const text=host.innerText;stop();host.remove();return text;
            }""",
                doc,
            )
            assert "仅个人可见" not in static and "残差" in static and "m/s" in static
            page.get_by_role("button", name="导出", exact=True).click()
            for label in ("静态 PDF", "离线 HTML"):
                with page.expect_download(timeout=40000) as output:
                    page.get_by_role("button", name=label, exact=True).click()
                exported = Path(output.value.path()).read_bytes()
                if label == "静态 PDF":
                    assert exported.startswith(b"%PDF-") and b"/Image" in exported
                else:
                    assert "仅个人可见".encode() not in exported and "残差".encode() in exported
                    local = Path(temp, "learning.html")
                    local.write_bytes(exported)
                    offline = browser.new_context(offline=True)
                    file_page = offline.new_page()
                    file_page.goto(local.as_uri())
                    file_page.get_by_role("button", name="查看答案").click()
                    expect(file_page.locator('[data-type="flashcards"]')).to_contain_text("m/s")
                    assert file_page.get_by_role("textbox", name="我的实验记录").count() == 0
                    offline.close()
            page.goto(origin + "/knowledge/#notes")
            expect(page.locator(".note-entry")).to_contain_text("仅个人可见")
            with page.expect_download() as download:
                page.get_by_role("button", name="导出记录").click()
            assert "仅个人可见" in download.value.path().read_text(encoding="utf8")
            admin = browser.new_context()
            console_context(admin, origin, "test-admin")
            editor = admin.new_page()
            editor.on("pageerror", lambda e: errors.append(str(e)))
            editor.goto(origin + "/knowledge/?article=learning#edit")
            expect(editor.get_by_label("文章标题", exact=True)).to_have_value(doc["title"])
            first = editor.locator('section.block[data-type="flashcards"]')
            first.locator(".block-edit summary").click()
            first.get_by_label("问题", exact=True).first.fill("力的单位是什么？")
            first.get_by_label("答案", exact=True).first.fill("牛顿")
            editor.get_by_role("button", name="保存草稿", exact=True).click()
            editor.get_by_role("button", name="发布", exact=True).click()
            editor.get_by_role("button", name="确认发布", exact=True).click()
            expect(editor.locator("article.paper")).to_be_visible()
            public = client.get(root, headers={"X-Class-Token": "test-reader"}).json
            assert (
                public["version"] == 2
                and public["document"]["blocks"][0]["props"]["cards"][0]["back"] == "牛顿"
            )
            assert not errors, errors
            print(
                "PASS member feed, preferences, nine learning components, private note export, static rendering, console edit and release"
            )
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
            thread.join()


if __name__ == "__main__":
    run()
