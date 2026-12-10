"""Explicit migration and production WSGI entry point. Bind only behind the site reverse proxy."""

import argparse
import os
import urllib.parse
from contextlib import nullcontext
from http.client import HTTPException
from urllib.error import HTTPError

from task_ai_app import post_json

from .app import Identity, create_app
from .assistant import configured_adapter
from .console_access import registered_console
from .protocol import Problem
from .schedule import database_authority
from .store import Database
from .templates import seed_templates


def authenticator(gateway, publish_key, class_id):
    url = urllib.parse.urlsplit(gateway)
    if (
        url.scheme != "https"
        or not url.hostname
        or url.username
        or url.password
        or url.query
        or url.fragment
    ):
        raise ValueError(
            "KNOWLEDGE_GATEWAY must be the HTTPS URL of the class PostgREST gateway"
        )

    def authenticate(token):
        headers = {"X-Device-Id": token}
        if publish_key:
            headers["Authorization"] = "Bearer " + publish_key
        try:
            who = post_json(
                gateway.rstrip("/") + "/rpc/class_whoami", {}, headers, 5, 8192
            )
            if isinstance(who, dict) and who.get("ok") is False:
                return None
            if (
                not isinstance(who, dict)
                or who.get("ok") is not True
                or not isinstance(who.get("sid"), str)
                or not who["sid"]
            ):
                raise ValueError("identity")
            role = post_json(
                gateway.rstrip("/") + "/rpc/auth_is_admin", {}, headers, 5, 1024
            )
            if type(role) is not bool:
                raise ValueError("role")
        except (HTTPError, OSError, HTTPException, ValueError, RecursionError):
            raise Problem(
                503, "identity_unavailable", "班级身份服务暂时不可用"
            ) from None
        return Identity(who["sid"], str(who.get("name", "")), class_id, role)

    return authenticate


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=("migrate", "seed-templates", "serve"))
    parser.add_argument("--port", type=int, default=18762)
    args = parser.parse_args()
    db = Database(os.environ["KNOWLEDGE_DATABASE_DSN"], postgres=True)
    if args.action == "migrate":
        db.migrate()
        return
    if args.action == "seed-templates":
        seed_templates(db, os.environ["KNOWLEDGE_CLASS_ID"])
        return
    from waitress import serve

    verify = authenticator(
        os.environ.get("KNOWLEDGE_GATEWAY", "https://tool.furina.fun/v1/rdb/rest/"),
        os.environ.get("KNOWLEDGE_PUBLISH_KEY", ""),
        os.environ["KNOWLEDGE_CLASS_ID"],
    )
    # Disable query-string logging at the proxy too. Public share links are revocable capabilities.
    schedule_authority = (
        database_authority(
            os.environ["KNOWLEDGE_SCHEDULE_AUTH_DSN"], os.environ["KNOWLEDGE_CLASS_ID"]
        )
        if os.environ.get("KNOWLEDGE_SCHEDULE_ENABLED") == "1"
        else None
    )
    with db.pooled():
        app = create_app(
            db,
            verify,
            os.environ.get("KNOWLEDGE_STATIC_DIR"),
            configured_adapter(),
            schedule_authority,
            registered_console(os.environ.get("KNOWLEDGE_CONSOLE_REGISTRY", "/etc/class-tools/knowledge-consoles.json")),
        )
        scheduler = app.extensions["knowledge_scheduler"]
        with scheduler.running() if scheduler else nullcontext():
            serve(
                app,
                host="127.0.0.1",
                port=args.port,
                threads=8,
                max_request_body_size=4 * 1024 * 1024,
                channel_timeout=30,
            )


if __name__ == "__main__":
    main()
