"""Verify real article navigation through unloaded and nested sections in Chromium."""

import json
import logging
from pathlib import Path
import tempfile
import threading

from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server

from knowledge_browser import DOCS, EDGE
from knowledge_fixture import Database, fixture


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    seed = json.loads((DOCS / "lessons/quadratic.json").read_text(encoding="utf8"))

    def block(bid, kind, props):
        return {"id": bid, "type": kind, "version": 1, "props": props, "layout": {},
                "theme": {}, "alt": "", "fallback": bid, "assets": []}

    def markdown(bid, source):
        return block(bid, "markdown", {"source": source})

    intro = markdown("intro", "# 开始阅读\n\n[跳到实验结论](#实验结论)。甲注[^a]。\n\n[^a]: 甲窗口脚注")
    notes = markdown("notes", "乙注[^b]。\n\n[^b]: 乙窗口脚注")
    hidden = markdown("ending", "## 实验**结论**\n\n最终正文。")
    fold = block("fold", "collapse", {"items": [{"title": "详解", "blocks": [hidden]}]})
    tabs = block("tabs", "tabs", {"items": [{"title": "基础", "blocks": []},
                                            {"title": "进阶", "blocks": [fold]}]})
    blocks = [intro, notes] + [markdown(f"p{i}", f"### 第 {i} 节\n\n" + ("短段落。\n\n" * 8))
                              for i in range(18)] + [tabs]
    seed.update(id="outline", title="文章跳转测试", blocks=blocks)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        app = fixture(Database(str(Path(tmp) / "outline.sqlite")))
        client, auth = app.test_client(), {"X-Class-Token": "test-admin", "X-Knowledge-Console": "qa-loopback-console"}
        path = "/knowledge-api/articles/outline"
        saved = client.put(path + "/draft", json={"document": seed, "baseRevision": 0}, headers=auth)
        assert saved.status_code == 200, saved.json
        published = client.post(path + "/publish", json={"baseRevision": saved.json["revision"], "scope": "class"},
                                headers=auth)
        assert published.status_code == 200, published.json
        server = make_server("127.0.0.1", 0, app, threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=EDGE if Path(EDGE).exists() else None)
        url = f"http://127.0.0.1:{server.server_port}/knowledge/?article=outline#read"
        page = browser.new_page()
        page.set_default_timeout(8500)
        page.add_init_script("localStorage.setItem('zq_class_identity',JSON.stringify({sid:'99990002',token:'test-reader'}))")
        page.goto(url)
        expect(page.get_by_role("heading", name="开始阅读")).to_be_visible()
        assert page.get_by_role("heading", name="实验结论").count() == 0
        page.get_by_role("button", name="目录", exact=True).click()
        entry = page.get_by_role("dialog").get_by_role("button", name="实验结论")
        expect(entry).to_be_visible()
        entry.click()
        expect(page.get_by_role("heading", name="实验结论")).to_be_focused()
        assert page.locator('details[open]').count() == 1
        expect(page.get_by_role("button", name="进阶")).to_have_attribute("aria-pressed", "true")
        assert page.url == url
        print("PASS article outline mounts an offscreen block, opens its tab and fold, and focuses the heading")

        page.get_by_role("button", name="基础").click()
        page.get_by_role("link", name="跳到实验结论").click()
        expect(page.get_by_role("heading", name="实验结论")).to_be_focused()
        assert page.url == url
        for bid, text in [("intro", "甲窗口脚注"), ("notes", "乙窗口脚注")]:
            section = page.locator(f'[data-block-id="{bid}"]')
            section.locator("a.footnote-ref, .footnote-ref a").first.click()
            expect(section.locator("li.footnote-item")).to_be_focused()
            expect(section.locator("li.footnote-item")).to_contain_text(text)
            section.locator("a.footnote-backref").click()
            expect(section.locator("a.footnote-ref, .footnote-ref a").first).to_be_focused()
            assert page.url == url
        print("PASS Markdown link resolves a hidden heading; independent footnotes and backlinks keep the reader URL")
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    run()
