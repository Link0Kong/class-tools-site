"""Loopback acceptance environment with fictional identities and disposable storage."""

import argparse
import json
import logging
import tempfile
from pathlib import Path

from flask import Response, abort, request
from werkzeug.serving import make_server

from knowledge_fixture import ACCOUNTS, Database, PrivateRequestLog, fixture

WEB = Path(__file__).resolve().parents[2]
HOST = "127.0.0.1"
CHOICES = {"creator": "test-admin", "member": "test-reader", "outsider": "test-outsider"}


def preview(database):
    app = fixture(database)

    @app.before_request
    def loopback():
        if request.host.partition(":")[0] not in (HOST, "localhost"):
            abort(403)

    @app.get("/")
    def identities():
        return Response(
            """<!doctype html>
            <html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
            <link rel="stylesheet" href="/knowledge/studio.css"><title>知识工坊本机验收</title>
            <main><h1>知识工坊本机验收</h1><p>选择虚构身份。文章和改动保存在本次进程的临时数据库中。</p>
            <div class="bar"><a class="button" href="/test-session/creator">管理员</a>
            <a class="button" href="/test-session/member">班级成员</a>
            <a class="button" href="/test-session/outsider">外班成员</a></div></main></html>""",
            mimetype="text/html",
        )

    @app.get("/test-session/<role>")
    def session(role):
        if role not in CHOICES:
            abort(404)
        token = CHOICES[role]
        account = ACCOUNTS[token]
        payload = json.dumps({"sid": account.sid, "token": token})
        return Response(
            "<!doctype html><meta charset=utf-8><script>"
            f"localStorage.setItem('zq_class_identity',{json.dumps(payload)});"
            "location.replace('/knowledge/');</script>",
            mimetype="text/html",
            headers={
                "Cache-Control": "no-store",
                "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; frame-ancestors 'none'",
            },
        )

    admin = {"X-Class-Token": CHOICES["creator"], "X-Knowledge-Console": "qa-loopback-console"}
    with app.test_client() as client:
        for path in sorted((WEB / "docs/knowledge-studio/lessons").glob("*.json")):
            document = json.loads(path.read_text(encoding="utf8"))
            base = "/knowledge-api/articles/" + document["id"]
            saved = client.put(
                base + "/draft", json={"baseRevision": 0, "document": document}, headers=admin
            )
            if saved.status_code != 200:
                raise RuntimeError("Failed to import " + path.name)
            published = client.post(
                base + "/publish",
                json={"baseRevision": saved.json["revision"], "scope": "class"},
                headers=admin,
            )
            if published.status_code != 200:
                raise RuntimeError("Failed to publish " + path.name)
    return app


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=18872)
    args = parser.parse_args()
    logging.getLogger("werkzeug").setLevel(logging.ERROR)
    with tempfile.TemporaryDirectory(prefix="ct-knowledge-preview-") as temp:
        app = preview(Database(str(Path(temp) / "acceptance.db")))
        server = make_server(HOST, args.port, app, threaded=True, request_handler=PrivateRequestLog)
        print(f"http://{HOST}:{server.server_port}/", flush=True)
        with app.extensions["knowledge_scheduler"].running():
            server.serve_forever()
