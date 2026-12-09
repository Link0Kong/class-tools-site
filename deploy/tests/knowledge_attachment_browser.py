"""Verify reader cover framing and attachment controls hidden behind a context menu."""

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


def menu_labels(page):
    return page.get_by_role("menu").get_by_role("menuitem").all_text_contents()


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    evidence = DOCS / "qa"
    evidence.mkdir(exist_ok=True)
    result = {}
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        app = preview(Database(str(Path(tmp) / "attachments.sqlite")))
        server = make_server("127.0.0.1", 0, app, threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        site = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=EDGE, headless=True)
        try:
            context = browser.new_context(
                viewport={"width": 1440, "height": 960},
                color_scheme="light",
                reduced_motion="reduce",
            )
            context.add_init_script(
                "localStorage.setItem('zq_class_identity','{\"sid\":\"99990001\",\"token\":\"test-admin\"}');"
                "localStorage.setItem('zq_appearance_v1','light')"
            )
            page = context.new_page()
            page.goto(site + "/knowledge/?article=database#read")
            page.wait_for_selector("article.paper h1", timeout=20000)
            page.wait_for_timeout(1000)

            cover = page.locator("figure.paper-cover")
            expect(cover.locator("img")).to_be_visible()
            box = cover.bounding_box()
            assert box and 2.2 <= box["width"] / box["height"] <= 2.5, box
            result["coverAspect"] = round(box["width"] / box["height"], 3)

            figure = page.locator(".ks-figure").first
            figure.scroll_into_view_if_needed()
            expect(figure.locator(".ks-figure-tools")).to_be_hidden()
            expect(page.locator(".ks-attachment-action").first).to_be_hidden()
            figure.locator("img").first.click(button="right")
            labels = menu_labels(page)
            assert "下载 SVG" in labels and "下载 PNG" in labels, labels
            result["figureMenu"] = labels
            page.screenshot(path=str(evidence / "attachment-menu.png"))
            with page.expect_download(timeout=20000) as downloaded:
                page.get_by_role("menuitem", name="下载 SVG", exact=True).click()
            result["figureDownload"] = downloaded.value.suggested_filename
            assert result["figureDownload"].endswith(".svg"), result["figureDownload"]

            table = page.locator('[data-type="data-table"]').first
            table.scroll_into_view_if_needed()
            table_box = table.bounding_box()
            assert table_box and table_box["width"] > 500, table_box
            result["tableWidth"] = round(table_box["width"])
            table.locator("td").first.click(button="right")
            labels = menu_labels(page)
            assert "下载 CSV" in labels, labels
            result["tableMenu"] = labels
            with page.expect_download(timeout=20000) as downloaded:
                page.get_by_role("menuitem", name="下载 CSV", exact=True).click()
            result["tableDownload"] = downloaded.value.suggested_filename
            assert result["tableDownload"].endswith(".csv"), result["tableDownload"]

            page.locator("article.paper h1").scroll_into_view_if_needed()
            page.evaluate("window.scrollTo(0,0)")
            page.wait_for_timeout(250)
            page.screenshot(path=str(evidence / "reader-cover.png"))

            chart_page = context.new_page()
            chart_page.goto(site + "/knowledge/?article=sorting#read")
            chart_page.wait_for_selector("article.paper h1", timeout=20000)
            chart_page.wait_for_timeout(1000)
            chart = chart_page.locator('[data-type="chart"] .ks-chart').first
            chart.scroll_into_view_if_needed()
            chart.click(button="right", position={"x": 24, "y": 24})
            labels = menu_labels(chart_page)
            assert "下载图表" in labels, labels
            result["chartMenu"] = labels
            chart_page.keyboard.press("Escape")
            chart_page.close()

            mobile = browser.new_context(
                viewport={"width": 390, "height": 900},
                is_mobile=True,
                has_touch=True,
                color_scheme="light",
                reduced_motion="reduce",
            )
            mobile.add_init_script(
                "localStorage.setItem('zq_class_identity','{\"sid\":\"99990001\",\"token\":\"test-admin\"}');"
                "localStorage.setItem('zq_appearance_v1','light')"
            )
            small = mobile.new_page()
            small.goto(site + "/knowledge/?article=database#read")
            small.wait_for_selector("article.paper h1", timeout=20000)
            small.wait_for_timeout(1000)
            small_figure = small.locator(".ks-figure").first
            small_figure.scroll_into_view_if_needed()
            small_box = small_figure.locator("img").first.bounding_box()
            small.locator(".ks-figure img").first.dispatch_event(
                "pointerdown",
                {
                    "pointerType": "touch",
                    "clientX": small_box["x"] + 12,
                    "clientY": small_box["y"] + 12,
                },
            )
            small.wait_for_timeout(650)
            labels = menu_labels(small)
            assert "下载 SVG" in labels, labels
            menu_box = small.get_by_role("menu").bounding_box()
            assert menu_box and menu_box["x"] >= 0 and menu_box["x"] + menu_box["width"] <= 390, menu_box
            result["longPressMenu"] = labels
            small.screenshot(path=str(evidence / "attachment-menu-mobile.png"))
            small.keyboard.press("Escape")
            mobile.close()
        finally:
            browser.close()
            server.shutdown()
    (evidence / "attachment-browser.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("PASS cover framing and hidden attachment controls; evidence", evidence / "attachment-browser.json")


if __name__ == "__main__":
    run()
