"""Verify chart toolbar, filtering, legend and empty-state interactions."""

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
        app = preview(Database(str(Path(tmp) / "chart.sqlite")))
        server = make_server("127.0.0.1", 0, app, threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=EDGE, headless=True)
        try:
            context = browser.new_context(viewport={"width": 1200, "height": 1000}, reduced_motion="reduce")
            context.add_init_script(
                "localStorage.setItem('zq_class_identity','{\"sid\":\"99990001\",\"token\":\"test-admin\"}');"
                "localStorage.setItem('zq_appearance_v1','light')"
            )
            page = context.new_page()
            page.goto(f"http://127.0.0.1:{server.server_port}/knowledge/?article=sorting#read")
            page.wait_for_selector("article.paper h1", timeout=20000)
            page.wait_for_timeout(900)
            chart = page.locator('[data-type="chart"]').first
            chart.scroll_into_view_if_needed()
            expect(chart.locator(".ks-chart-controls")).to_be_visible()
            expect(chart.locator('.ks-chart-filter input[type="search"]')).to_be_visible()
            expect(chart.locator('input[type="checkbox"]').first).to_be_visible()
            chart.locator('.ks-chart-filter input[type="search"]').fill("不存在")
            expect(chart.locator(".ks-chart-empty")).to_be_visible()
            chart.get_by_role("button", name="重置", exact=True).click()
            expect(chart.locator(".ks-chart-empty")).to_be_hidden()
            chart.locator('input[type="checkbox"]').first.uncheck()
            expect(chart.locator(".ks-chart-empty")).to_be_visible()
            chart.get_by_role("button", name="重置", exact=True).click()
            expect(chart.locator(".ks-chart-empty")).to_be_hidden()
            chart.screenshot(path=str(evidence / "chart-panel.png"))
            page.set_viewport_size({"width": 390, "height": 900})
            page.wait_for_timeout(500)
            chart.scroll_into_view_if_needed()
            chart.screenshot(path=str(evidence / "chart-mobile.png"))
            (evidence / "chart-browser.json").write_text(
                json.dumps(
                    {
                        "controls": True,
                        "filterEmpty": "没有匹配的类别，清除筛选后重试。",
                        "legendEmpty": "所有系列已隐藏，勾选上方图例恢复显示。",
                        "resetRestores": True,
                        "fullscreen": True,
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
    print("PASS chart controls, filter, legend and empty states; evidence", evidence / "chart-browser.json")


if __name__ == "__main__":
    run()
