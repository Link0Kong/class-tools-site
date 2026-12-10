"""Exercise optional AI, template sharing and creator review in Edge against a real local HTTP service."""

import json
import logging
import sys
import tempfile
import threading
from datetime import UTC, datetime
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from werkzeug.serving import make_server

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from knowledge.assistant import Assistant
from knowledge_browser import DOCS, EDGE
from knowledge_fixture import ACCOUNTS, Database, fixture

TITLE = "比较两个虚构读数"
TEMPLATE = "读数比较 · 审核用模板"
REVISED = "两次读数分别为 3 和 5，相差 2。"


def run():
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    provider_calls, errors, external, checks = [], [], [], []

    def provider(payload, _allowed):
        provider_calls.append(payload)
        block = {
            "type": "markdown",
            "props": {
                "source": REVISED
                if payload["mode"] == "block"
                else "观察两次读数的差异。"
            },
        }
        return (
            {"block": block}
            if payload["mode"] == "block"
            else {"title": TITLE, "blocks": [block]}
        )

    def button(scope, name):
        return scope.get_by_role("button", name=name, exact=True)

    with (
        tempfile.TemporaryDirectory(prefix="knowledge-admin-ui-") as tmp,
        sync_playwright() as playwright,
    ):
        store = Database(str(Path(tmp) / "studio.sqlite"))
        server = make_server(
            "127.0.0.1", 0, fixture(store, assistant=Assistant(provider)), threaded=True
        )
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        site = f"http://127.0.0.1:{server.server_port}"
        browser = playwright.chromium.launch(
            executable_path=EDGE if Path(EDGE).exists() else None, headless=True
        )
        version = browser.version

        def page_for(token):
            context = browser.new_context(
                viewport={"width": 1440, "height": 960}, reduced_motion="reduce"
            )
            identity = json.dumps({"token": token, "sid": ACCOUNTS[token].sid})
            context.add_init_script(
                "if(window===window.top)localStorage.setItem('zq_class_identity',"
                + json.dumps(identity)
                + ")"
            )
            if token in {"test-admin","test-creator"}:
                from knowledge_fixture import console_context
                console_context(context,site,token)
            page = context.new_page()
            page.set_default_timeout(10000)
            page.on("pageerror", lambda error: errors.append(str(error)))

            def request(url):
                parsed = urlsplit(url)
                if (
                    parsed.scheme in {"http", "https"}
                    and parsed.netloc != urlsplit(site).netloc
                ):
                    external.append(parsed.netloc)

            page.on("request", lambda item: request(item.url))
            return page

        def stored():
            with store.transaction() as db:
                return [
                    dict(row)
                    for row in db.all(
                        "SELECT id,draft,revision,status,public_version FROM knowledge_articles"
                    )
                ]

        try:
            author = page_for("test-creator")
            admin = page_for("test-admin")
            reader = page_for("test-reader")
            author.goto(site + "/knowledge/#new")
            button(author, "AI 辅助创作").click()
            modal = author.get_by_role("dialog", name="AI 辅助创作")
            modal.get_by_label("创作要求").fill("用一段文字解释两次虚构读数的差异")
            button(modal, "发送并预览").click()
            expect(author.locator("#toast")).to_contain_text("确认本次发送")
            expect(button(modal, "应用到当前草稿")).to_be_disabled()
            assert provider_calls == [] and stored() == []
            checks.append("未确认发送时浏览器没有调用 AI，文章表为空")

            modal.get_by_label("同意本次发送").check()
            button(modal, "发送并预览").click()
            expect(button(modal, "应用到当前草稿")).to_be_enabled()
            expect(modal).to_contain_text("观察两次读数的差异")
            assert stored() == [] and "selection" not in provider_calls[0]
            checks.append("新文章在预览阶段未写入数据库，未附带账号或当前文档")
            button(modal, "应用到当前草稿").click()
            expect(author.get_by_label("文章标题", exact=True)).to_have_value(TITLE)
            button(author, "保存草稿").click()
            expect(author.get_by_text("草稿已保存", exact=False).first).to_be_visible()
            (row,) = stored()
            aid = row["id"]
            first = json.loads(row["draft"])["blocks"][0]
            assert row["status"] == "draft" and row["public_version"] == 0
            checks.append("整篇应用后仅保存草稿")

            button(author, "AI 辅助创作").click()
            modal.get_by_label("输出范围").select_option("block")
            modal.get_by_label("创作要求").fill("在选中段落中加入数值例子")
            modal.get_by_label("附上当前正文或选中组件").check()
            modal.get_by_label("同意本次发送").check()
            button(modal, "发送并预览").click()
            expect(button(modal, "应用到当前草稿")).to_be_enabled()
            expect(modal).to_contain_text(REVISED)
            (before,) = stored()
            assert (
                before["revision"] == row["revision"]
                and before["draft"] == row["draft"]
            )
            selected = provider_calls[1]["selection"]["blocks"]
            assert (
                len(selected) == 1
                and selected[0]["props"]["source"] == first["props"]["source"]
            )
            assert set(selected[0]) == {"type", "props", "alt", "fallback"}
            button(modal, "应用到当前草稿").click()
            button(author, "保存草稿").click()
            expect(author.get_by_text("草稿已保存", exact=False).first).to_be_visible()
            (updated,) = stored()
            (block,) = json.loads(updated["draft"])["blocks"]
            assert block["id"] == first["id"] and block["props"]["source"] == REVISED
            checks.append("选中组件经确认才发出，预览保持原修订；应用保留原组件 ID")

            button(author, "保存文章模板").click()
            template = author.get_by_role("dialog", name="保存为模板")
            template.get_by_label("模板名").fill(TEMPLATE)
            button(template, "保存模板").click()
            expect(template).to_have_count(0)

            def public_catalog():
                response = admin.request.get(
                    site + "/knowledge-api/catalog/templates",
                    headers={"X-Class-Token":"test-admin","X-Knowledge-Console":"qa-loopback-console"},
                )
                assert response.ok
                return [
                    item
                    for item in response.json()["items"]
                    if item["name"] == TEMPLATE
                ]

            assert public_catalog() == []
            admin.goto(site + "/knowledge/#admin")
            button(admin, "模板").click()
            item = admin.locator(".listrow").filter(has_text=TEMPLATE)
            button(item, "修改").click()
            button(admin.get_by_role("dialog", name="模板"), "保存设置").click()
            expect(admin.get_by_role("dialog", name="模板")).to_have_count(0)
            (shared,) = public_catalog()
            assert (
                shared["shared"]
                and shared["document"]["blocks"][0]["props"]["source"] == REVISED
            )
            checks.append("创作者保存个人模板，管理员通过管理界面推广为控制台共享模板")

            author.locator("summary").filter(has_text="更多操作").click()
            button(author, "提交审核").click()
            expect(author.locator("#toast")).to_contain_text("已提交管理员审核")
            (submitted,) = stored()
            assert submitted["status"] == "review" and submitted["public_version"] == 0
            reader.goto(site + "/knowledge/#square")
            expect(reader.get_by_role("heading", name="知识广场")).to_be_visible()
            member_list = reader.request.get(
                site + "/knowledge-api/articles?q=" + TITLE,
                headers={"X-Class-Token": "test-reader"},
            )
            assert member_list.ok and member_list.json()["total"] == 0
            private_queue = reader.request.get(
                site + "/knowledge-api/articles?view=review", headers={"X-Class-Token": "test-reader"}
            )
            assert private_queue.status == 403
            assert reader.get_by_text(TITLE, exact=True).count() == 0
            expect(button(author,"发布")).to_have_count(0)
            assert stored()[0]["public_version"] == 0
            checks.append("送审后未出现在成员广场，创作者自行发布被服务端拒绝")

            button(admin, "文章").click()
            entry = admin.locator(".listrow").filter(has_text=TITLE)
            admin.get_by_label("文章状态").select_option("review")
            expect(entry).to_contain_text("待审核")
            button(entry, "打开编辑与审核").click()
            button(admin, "发布").click()
            button(admin, "确认发布").click()
            expect(admin.locator("article.paper")).to_be_visible()
            reader.goto(site + "/knowledge/?article=" + aid + "#read")
            expect(reader.locator("article.paper")).to_contain_text(REVISED)
            assert stored()[0]["public_version"] == 1
            with store.transaction() as db:
                actions = [
                    row["action"]
                    for row in db.all(
                        "SELECT action FROM knowledge_audit ORDER BY created_at"
                    )
                ]
            assert (
                actions.count("ai.assist") == 2
                and "review" in actions
                and actions.count("publish") == 1
            )
            checks.append("管理员从审核列表发布；成员读取新正文，数据库仅一份正式版本")
            assert not errors and not external, (errors, external)
            checks.append("浏览器没有未处理脚本错误或外部 HTTP 请求")
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
            thread.join()
    report = {
        "testedAt": datetime.now(UTC).isoformat(),
        "browser": "Edge Chromium " + version,
        "viewport": [1440, 960],
        "service": "production Flask routes with disposable SQLite, loopback HTTP",
        "identity": "three synthetic class sessions",
        "model": "injected test adapter; no external provider",
        "providerCalls": len(provider_calls),
        "pageErrors": errors,
        "externalOrigins": external,
        "publishedVersions": 1,
        "checks": checks,
    }
    output = DOCS / "qa/admin-ai-browser.json"
    output.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(
        f"{len(checks)} checks passed, {len(provider_calls)} model previews, one reviewed publication; {output}"
    )


if __name__ == "__main__":
    run()
