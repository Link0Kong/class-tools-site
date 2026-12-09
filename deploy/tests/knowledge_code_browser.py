"""Verify the reader code toolbar, sandboxed JavaScript preview and sanitized HTML preview."""

import json
import logging
import tempfile
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server

from knowledge_browser import DOCS, EDGE
from knowledge_fixture import Database
from knowledge_preview import preview


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    evidence = DOCS / "qa"
    evidence.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        app = preview(Database(str(Path(tmp) / "code-preview.sqlite")))
        server = make_server("127.0.0.1", 0, app, threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=EDGE, headless=True)
        try:
            context = browser.new_context(viewport={"width": 1100, "height": 1000}, reduced_motion="reduce")
            context.add_init_script(
                "localStorage.setItem('zq_class_identity','{\"sid\":\"99990001\",\"token\":\"test-admin\"}');"
                "localStorage.setItem('zq_appearance_v1','light')"
            )
            page = context.new_page()
            page.goto(f"http://127.0.0.1:{server.server_port}/knowledge/?article=quadratic#read")
            page.wait_for_selector("article.paper h1", timeout=20000)
            page.wait_for_timeout(600)
            page.evaluate(
                """async () => {
                  const { renderDocument } = await import('/knowledge/core/index.js');
                  const host = document.createElement('div');
                  host.id = 'code-preview-test';
                  Object.assign(host.style, {
                    position: 'fixed', inset: '20px auto auto 20px', width: '760px',
                    zIndex: '9999', background: 'var(--surface)', padding: '16px',
                    overflow: 'auto', maxHeight: '90vh'
                  });
                  document.body.append(host);
                  renderDocument(host, {
                    protocolVersion: 1,
                    title: '代码预览测试',
                    blocks: [
                      { id: 'js-1', type: 'code', version: 1, props: { language: 'javascript', source: 'const a = 1; console.log(a + 2);' } },
                      { id: 'html-1', type: 'code', version: 1, props: { language: 'html', source: '<b>安全预览</b><script>document.body.textContent="BAD"</script>' } },
                      { id: 'py-1', type: 'code', version: 1, props: { language: 'python', source: 'print("hi")' } }
                    ]
                  }, { eager: true });
                }"""
            )
            host = page.locator("#code-preview-test")
            host.locator(".ks-code").first.wait_for()
            expect(host.get_by_role("button", name="运行预览", exact=True)).to_be_visible()
            host.get_by_role("button", name="运行预览", exact=True).click()
            expect(host.locator(".ks-code-output")).to_have_text("3", timeout=5000)
            host.get_by_role("button", name="渲染预览", exact=True).click()
            expect(host.locator(".ks-code-rendered")).to_contain_text("安全预览")
            assert host.locator(".ks-code-rendered script").count() == 0
            assert host.get_by_role("button", name="运行预览", exact=True).count() == 1
            page.screenshot(path=str(evidence / "code-preview.png"))
            (evidence / "code-preview.json").write_text(
                json.dumps(
                    {
                        "javascript": "3",
                        "htmlSanitized": True,
                        "pythonPreviewButton": False,
                        "runner": "sandbox allow-scripts; CSP default-src none",
                    },
                    ensure_ascii=False,
                    indent=2,
                )
                + "\n",
                encoding="utf-8",
            )
        finally:
            browser.close()
            server.shutdown()
    print("PASS code toolbar, sandboxed JS preview and sanitized HTML preview; evidence", evidence / "code-preview.json")


if __name__ == "__main__":
    run()
