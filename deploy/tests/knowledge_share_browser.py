"""Verify the one-click share panel, multi-image pagination and PDF from a real browser."""

import io
import json
import logging
import tempfile
import threading
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from PIL import Image
from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server

from knowledge_browser import DOCS, EDGE
from knowledge_fixture import Database
from knowledge_preview import preview


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    evidence = DOCS / "qa"
    evidence.mkdir(exist_ok=True)
    result = {}
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        app = preview(Database(str(Path(tmp) / "share.sqlite")))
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
            page.goto(site + "/knowledge/?article=quadratic#read")
            page.wait_for_selector("article.paper h1", timeout=20000)
            page.wait_for_timeout(800)
            page.screenshot(path=str(evidence / "reader-share.png"))

            page.locator("article.paper h1").click(button="right")
            menu = page.get_by_role("menu")
            expect(menu.get_by_role("menuitem", name="收藏", exact=True)).to_be_visible()
            expect(menu.get_by_role("menuitem", name="导出", exact=True)).to_be_visible()
            page.keyboard.press("Escape")
            expect(menu).to_have_count(0)
            result["contextMenu"] = True

            page.get_by_role("button", name="分享", exact=True).click()
            dialog = page.get_by_role("dialog", name="分享文章")
            dialog.wait_for()
            url = dialog.get_by_label("分享链接").input_value()
            query = parse_qs(urlsplit(url).query)
            assert query == {"article": ["quadratic"]}, query
            for label in ("多图分享", "PDF 分享", "长图分享"):
                expect(dialog.get_by_role("button", name=label, exact=True)).to_be_visible()
            page.screenshot(path=str(evidence / "share-panel.png"))

            downloads = []
            page.on("download", lambda item: downloads.append(item))
            dialog.get_by_role("button", name="多图分享", exact=True).click()
            for _ in range(450):
                if len(downloads) >= 1:
                    break
                page.wait_for_timeout(100)
            page.wait_for_timeout(1500)
            assert len(downloads) >= 2, len(downloads)
            images = []
            for index, item in enumerate(downloads):
                file = Path(tmp) / ("page-%02d.png" % index)
                item.save_as(file)
                data = file.read_bytes()
                with Image.open(io.BytesIO(data)) as image:
                    images.append(
                        {
                            "name": item.suggested_filename,
                            "bytes": len(data),
                            "width": image.width,
                            "height": image.height,
                        }
                    )
                assert image.width == 840 and image.height > 0
            expect(dialog.locator("[role=status]")).to_contain_text("已生成 " + str(len(images)) + " 张图片")
            result["images"] = images

            dialog.get_by_role("button", name="关闭").click()
            page.get_by_role("button", name="分享", exact=True).click()
            dialog = page.get_by_role("dialog", name="分享文章")
            with page.expect_download(timeout=60000) as captured:
                dialog.get_by_role("button", name="PDF 分享", exact=True).click()
            pdf = Path(tmp) / "share.pdf"
            captured.value.save_as(pdf)
            data = pdf.read_bytes()
            assert data.startswith(b"%PDF-") and b"/Subtype /Image" in data
            result["pdf"] = {"name": captured.value.suggested_filename, "bytes": len(data)}
            result["link"] = url
            context.close()

            mobile = browser.new_context(
                viewport={"width": 390, "height": 844},
                is_mobile=True,
                has_touch=True,
                reduced_motion="reduce",
            )
            mobile.add_init_script(
                "localStorage.setItem('zq_class_identity','{\"sid\":\"99990001\",\"token\":\"test-admin\"}');"
                "localStorage.setItem('zq_appearance_v1','light')"
            )
            small = mobile.new_page()
            small.goto(site + "/knowledge/?article=quadratic#read")
            small.wait_for_selector("article.paper h1", timeout=20000)
            small.get_by_role("button", name="分享", exact=True).click()
            modal = small.get_by_role("dialog", name="分享文章")
            modal.wait_for()
            box = modal.bounding_box()
            assert box and box["width"] <= 390, box
            expect(modal.get_by_role("button", name="多图分享", exact=True)).to_be_visible()
            result["mobileDialogWidth"] = round(box["width"], 1)
            small.screenshot(path=str(evidence / "share-panel-mobile.png"))
            mobile.close()
        finally:
            browser.close()
            server.shutdown()

    (evidence / "share-browser.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    print(
        "PASS link, "
        + str(len(result["images"]))
        + " paginated images, PDF and mobile share panel; evidence "
        + str(evidence / "share-browser.json")
    )


if __name__ == "__main__":
    run()
