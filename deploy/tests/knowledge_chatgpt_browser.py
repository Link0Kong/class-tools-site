"""Import a share into a disposable studio in Edge. An optional public URL exercises the real upstream."""

import argparse
import json
import logging
import tempfile
import threading
from contextlib import nullcontext
from pathlib import Path
from unittest.mock import patch

from knowledge_browser import EDGE
from knowledge_fixture import console_context
from knowledge_fixture import Database, fixture
from knowledge_paste_browser import button, save
from playwright.sync_api import expect, sync_playwright
from test_knowledge_chatgpt import URL, turn, visible_snapshot
from werkzeug.serving import make_server

ANSWER = r"""# 路程

速度为 \(v\)，时间为 `t`。代码 `\(x\)` 保留原文。

\[
s = vt
\]

| 时间 | 路程 |
| --- | --- |
| 2 | 6 |

```python
print(2 * 3)
```

```quiz
{"questions":[{"kind":"single","prompt":"2 × 3？","choices":["5","6"],"answer":"6"}]}
```
"""


def run(public_url):
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    data = visible_snapshot(
        {
            "title": "运动课堂",
            "is_public": True,
            "linear_conversation": [
                turn("user", "课堂提问"),
                turn("assistant", ANSWER),
                turn("user", "再给一个例子"),
                turn("assistant", "这是第二个回答。"),
            ],
        }
    )
    upstream = (
        nullcontext()
        if public_url
        else patch("knowledge.app.read_share", return_value=data)
    )
    with (
        tempfile.TemporaryDirectory() as temp,
        upstream as mock,
        sync_playwright() as pw,
    ):
        app = fixture(Database(str(Path(temp, "share.sqlite"))))
        server = make_server("127.0.0.1", 0, app, threaded=True)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        site = f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=EDGE, headless=True)
        try:
            ctx = browser.new_context(viewport={"width": 390, "height": 844})
            ctx.add_init_script(
                "localStorage.setItem('zq_class_identity',"
                + json.dumps(json.dumps({"sid": "99990003", "token": "test-creator"}))
                + ")"
            )
            console_context(ctx,site,'test-creator')
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(site + "/knowledge/#studio")
            button(page, "导入 ChatGPT 分享").click()
            dialog = page.get_by_role("dialog")
            page.get_by_label("导入原文").fill(public_url or URL)
            button(dialog, "检查内容").click()
            scope = page.get_by_label("导入范围")
            expect(scope).to_be_visible(timeout=30000)
            expect(dialog.locator(".err")).to_have_count(0)
            assert dialog.evaluate("el => el.scrollWidth <= el.clientWidth + 1"), (
                "import dialog overflows on mobile"
            )
            if not public_url:
                expect(scope.locator("option")).to_have_count(3)
                dialog.get_by_text("预览分享原文").click()
                expect(dialog.locator("pre")).to_contain_text("这是第二个回答")
                scope.select_option("1")
                expect(dialog.locator("pre")).not_to_contain_text("第二个回答")
                expect(dialog).to_contain_text("识别到 6 个内容块")
            button(dialog, "导入到编辑器").click()
            expect(dialog).to_have_count(0)
            aid = save(page)
            client = app.test_client()
            endpoint = "/knowledge-api/articles/" + aid
            doc = client.get(
                endpoint + "/draft", headers={"X-Class-Token": "test-creator", "X-Knowledge-Console": "qa-loopback-console"}
            ).json["document"]
            blocks = doc["blocks"]
            assert (
                client.get(
                    endpoint, headers={"X-Class-Token": "test-reader"}
                ).status_code
                == 404
            )
            if not public_url:
                assert doc["title"] == "路程" and [b["type"] for b in blocks] == [
                    "markdown",
                    "markdown",
                    "math",
                    "data-table",
                    "code",
                    "quiz",
                ], [b["type"] for b in blocks]
                assert (
                    blocks[1]["props"]["source"]
                    == "速度为 $v$，时间为 `t`。代码 `\\(x\\)` 保留原文。"
                )
                assert blocks[2]["props"]["source"] == "s = vt" and blocks[3]["props"][
                    "rows"
                ] == [["2", "6"]]
                assert blocks[4]["props"] == {
                    "language": "python",
                    "source": "print(2 * 3)",
                }
                assert mock.call_count == 1
                approver = browser.new_context()
                console_context(approver,site,"test-admin")
                page = approver.new_page()
                page.goto(site+"/knowledge/?article="+aid+"#edit")
                button(page, "发布").click()
                page.get_by_label("可见范围").select_option("class")
                button(page, "确认发布").click()
                paper = page.locator("article.paper")
                expect(paper.locator('[data-type="math"] .katex')).to_be_visible()
                expect(paper.locator('[data-type="data-table"] td').last).to_have_text(
                    "6"
                )
                expect(paper.locator('[data-type="code"]')).to_contain_text(
                    "print(2 * 3)"
                )
                paper.get_by_role("radio", name="6").check()
                button(paper, "检查答案").click()
                expect(paper).to_contain_text("答对了")
            assert not errors, errors
            print(
                f"{doc['title']} · {len(blocks)} blocks · {sorted({b['type'] for b in blocks})}"
            )
        finally:
            browser.close()
            server.shutdown()
            server.server_close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--public-url")
    run(parser.parse_args().public_url)
