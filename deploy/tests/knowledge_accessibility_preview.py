"""Exercise author viewport controls, keyboard skip navigation and a throttled mobile reading session."""
import json
import logging
import tempfile
import threading
import time
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server
from knowledge_browser import DOCS, EDGE
from knowledge_fixture import Database
from knowledge_preview import preview


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        app = preview(Database(str(Path(tmp) / "preview.db")))
        server = make_server("127.0.0.1", 0, app, threaded=True)
        site = f"http://127.0.0.1:{server.server_port}"
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        browser = pw.chromium.launch(executable_path=EDGE, headless=True)
        try:
            desktop = browser.new_page(viewport={"width": 1440, "height": 960}, reduced_motion="reduce")
            from knowledge_fixture import console_context
            console_context(desktop.context,site,"test-admin")
            desktop.goto(site + "/test-session/creator")
            desktop.goto(site + "/knowledge/?article=quadratic#edit")
            desktop.get_by_role("button", name="多端预览").click()
            modal = desktop.get_by_role("dialog", name="多端视口预览")
            display = modal.locator(".preview")
            widths = []
            for width in ("390px", "412px", "375px", "768px"):
                modal.get_by_label("预览设备尺寸").select_option(width)
                assert abs(display.bounding_box()["width"] - int(width[:-2])) <= 1
                widths.append(width)
            modal.get_by_label("预览外观").select_option("dark")
            modal.get_by_label("预览字号").select_option("1.35")
            expect(display).to_have_attribute("data-theme", "dark")
            assert display.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)") >= 21
            modal.get_by_label("低性能降级").check()
            heavy = display.locator('section[data-type="function"]')
            expect(heavy).to_be_visible()
            assert heavy.inner_text().strip() and heavy.locator('input[type="range"]').count() == 0
            modal.get_by_role("button", name="关闭").click()
            keyboard = desktop.locator("a.skip")
            keyboard.focus()
            keyboard.press("Enter")
            expect(desktop.locator("main")).to_be_focused()
            assert desktop.url.endswith("#edit")

            ctx = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
            mobile = ctx.new_page()
            cdp = ctx.new_cdp_session(mobile)
            cdp.send("Network.enable")
            cdp.send("Network.emulateNetworkConditions", {
                "offline": False, "latency": 180, "downloadThroughput": 200 * 1024,
                "uploadThroughput": 60 * 1024, "connectionType": "cellular3g",
            })
            ctx.add_init_script("""if(window===top)localStorage.setItem('zq_class_identity','{"sid":"99990002","token":"test-reader"}')""")
            begin = time.perf_counter()
            mobile.goto(site + "/knowledge/?article=quadratic#read", wait_until="commit")
            expect(mobile.locator("article.paper h1").first).to_have_text("看得见的二次函数", timeout=60000)
            title_ms = round((time.perf_counter()-begin)*1000)
            block = mobile.locator('section[data-type="function"]')
            block.scroll_into_view_if_needed()
            slider = block.locator('input[type="range"]').first
            expect(slider).to_be_visible(timeout=45000)
            slider.fill("-2")
            expect(block).to_contain_text("向下")
            report = {"browser": browser.version, "emulatedWidths": widths, "largeFontRem": 1.35,
                      "lowPerformanceFallback": True, "keyboardSkipPreservedEditor": True,
                      "throttling": {"latencyMs": 180, "downKiBps": 200, "upKiBps": 60},
                      "coldMemberTitleMs": title_ms, "functionOperable": True}
            (DOCS / "qa" / "viewport-network.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf8")
            print(report)
        finally:
            browser.close()
            server.shutdown()
            thread.join(timeout=5)


if __name__ == "__main__":
    run()
