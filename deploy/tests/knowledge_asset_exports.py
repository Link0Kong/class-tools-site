"""Check that exported documents contain actual authorized cover and Markdown image pixels."""
import base64
import io
import json
import logging
import tempfile
import threading
from pathlib import Path

from PIL import Image
from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server

from knowledge_browser import DOCS, EDGE
from knowledge_fixture import Database, fixture


def run():
    blue, red = (30, 103, 203), (203, 46, 69)
    raster = io.BytesIO()
    Image.new("RGB", (80, 54), red).save(raster, "PNG")
    svg = b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 72"><rect width="240" height="72" fill="#1e67cb"/></svg>'
    doc = {
        "id": "export-colours", "protocolVersion": 1, "title": "两种颜色的来源",
        "cover": "asset:cover", "assets": ["cover", "inner"],
        "blocks": [{"id": "picture", "type": "markdown", "version": 1, "assets": ["inner"],
                    "props": {"source": "## 正文\n蓝色是封面。\n\n![红色小方块](asset:inner)"}}],
        "exchangeAssets": [
            {"id": "cover", "name": "cover.svg", "mime": "image/svg+xml", "data": base64.b64encode(svg).decode()},
            {"id": "inner", "name": "body.png", "mime": "image/png", "data": base64.b64encode(raster.getvalue()).decode()},
        ],
    }
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        app = fixture(Database(str(Path(tmp) / "images.db")))
        base = "/knowledge-api/articles/" + doc["id"]
        admin = {"X-Class-Token": "test-admin"}
        with app.test_client() as client:
            res = client.put(base + "/draft", json={"baseRevision": 0, "document": doc}, headers=admin)
            assert res.status_code == 200, res.json
            published = client.post(base + "/publish", json={"baseRevision": res.json["revision"], "scope": "class"}, headers=admin)
            assert published.status_code == 200, published.json
        server = make_server("127.0.0.1", 0, app, threaded=True)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        site = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=EDGE, headless=True)
        try:
            reader = browser.new_page()
            reader.add_init_script("""if(window===top)localStorage.setItem('zq_class_identity','{"sid":"99990002","token":"test-reader"}')""")
            reader.goto(site + "/knowledge/?article=export-colours")
            expect(reader.locator("article.paper img")).to_have_count(2)
            reader.locator("article.paper h1").click(button="right")
            reader.get_by_role("menu").get_by_role("menuitem", name="导出", exact=True).click()
            modal = reader.get_by_role("dialog", name="导出文章")
            for label in ("文章长图", "静态 PDF", "离线 HTML"):
                with reader.expect_download(timeout=25000) as downloaded:
                    reader.get_by_role("button", name=label, exact=True).click()
                data = Path(downloaded.value.path()).read_bytes()
                if label == "文章长图":
                    with Image.open(io.BytesIO(data)) as img:
                        colors = img.convert("RGB").getcolors(img.width * img.height)
                        counts = {color: count for count, color in colors}
                        assert min(counts.get(blue, 0), counts.get(red, 0)) > 500, "exported image missing authorized pixels"
                elif label == "静态 PDF":
                    assert data.startswith(b"%PDF") and b"/Subtype /Image" in data
                else:
                    file = Path(tmp) / "offline.html"
                    file.write_bytes(data)
                    assert b"test-reader" not in data and b"/knowledge-api" not in data
                    standalone = browser.new_page()
                    standalone.context.set_offline(True)
                    standalone.goto(file.as_uri())
                    expect(standalone.get_by_text("蓝色是封面。", exact=True)).to_be_visible()
                    expect(standalone.get_by_alt_text("红色小方块")).to_be_visible()
                    assert standalone.locator("body img").evaluate_all("images => images.length===2 && images.every(i=>i.src.startsWith('data:image/') && i.naturalWidth>0)")
            with app.test_client() as client:
                withdrawn = client.post(base + "/withdraw", json={"baseRevision": published.json["revision"]}, headers=admin)
                assert withdrawn.status_code == 200
            reader.get_by_role("button", name="文章长图", exact=True).click()
            expect(reader.locator("dialog [role=status]")).to_contain_text("不可")
            result = {"browser": browser.version, "png": "cover and body original RGB values >500 pixels each",
                      "pdf": "embedded image stream", "html": "semantic text, authorized SVG and PNG render offline",
                      "withdrawn": "same open export dialog denied"}
            (DOCS / "qa" / "asset-exports.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
            print("PASS private images in PNG, PDF and offline HTML; revoked export refused")
        finally:
            browser.close()
            server.shutdown()
            thread.join(timeout=5)


if __name__ == "__main__":
    run()
