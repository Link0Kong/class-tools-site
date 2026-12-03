"""Loopback-only, disposable Knowledge Studio integration server with fictional sessions."""

import argparse
import secrets
import sys
import tempfile
from pathlib import Path

from werkzeug.serving import WSGIRequestHandler, make_server

DEPLOY = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DEPLOY))
from knowledge.app import Identity, create_app
from knowledge.schedule import proof_for
from knowledge.store import Database
from knowledge.templates import seed_templates

ACCOUNTS = {
    "test-admin": Identity("99990001", "测试管理员", "class", True),
    "test-reader": Identity("99990002", "测试读者", "class"),
    "test-creator": Identity("99990003", "测试作者", "class"),
    "test-outsider": Identity("99990004", "测试外班成员", "other"),
}


class PrivateRequestLog(WSGIRequestHandler):
    def log_request(self, code="-", size="-"):
        self.log("info", "%s %s %s", self.command, self.path.partition("?")[0], code)


def fixture(database, assistant=None, schedule=True):
    database.migrate()
    with database.transaction(write=True) as db:
        db.execute(
            "INSERT INTO knowledge_creators VALUES(?,?) ON CONFLICT DO NOTHING",
            (ACCOUNTS["test-creator"].sid, "class"),
        )
    seed_templates(database, "class")

    def current_identity(job):
        for token, account in ACCOUNTS.items():
            if (
                account.sid == job["actor"]
                and account.class_id == job["class_id"]
                and secrets.compare_digest(
                    proof_for(job["id"], account.sid, token), job["proof"]
                )
            ):
                return account
        return None

    verify = (
        current_identity
        if schedule is True
        else schedule
        if callable(schedule)
        else None
    )
    return create_app(
        database, ACCOUNTS.get, assistant=assistant, schedule_authority=verify
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=18872)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="ct-knowledge-") as temp:
        app = fixture(Database(str(Path(temp) / "fixture.db")))
        server = make_server(
            "127.0.0.1",
            args.port,
            app,
            threaded=True,
            request_handler=PrivateRequestLog,
        )
        print(f"http://127.0.0.1:{server.server_port}/knowledge/", flush=True)
        with app.extensions["knowledge_scheduler"].running():
            server.serve_forever()
