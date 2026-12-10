"""Same-origin HTTP adapter for the Knowledge Studio content service."""

import base64
import hashlib
import json
import secrets
from dataclasses import dataclass
from datetime import UTC, datetime
from functools import wraps
from pathlib import Path
from uuid import uuid4

from flask import Flask, Response, g, jsonify, request, send_from_directory
from werkzeug.exceptions import HTTPException

from .chatgpt_share import read_share
from .console_access import member_request
from .discovery import register_discovery
from .notebook import register_notebook
from .exchange import append_exchange, image_payload, prepare_exchange, put_asset
from .schedule import (
    Scheduler,
    cancel_pending,
    cancel_creator,
    create_schedule,
    lock_creator,
    receipt,
)
from .protocol import (
    Problem,
    asset_ids,
    identifier,
    inspect_tree,
    invalid,
    registry,
    string,
    validate_document,
)

PREFIX = "/knowledge-api"
MAX_BODY = 4 * 1024 * 1024


@dataclass(frozen=True)
class Identity:
    sid: str
    name: str
    class_id: str
    admin: bool = False

    @property
    def account_key(self):
        return encode([self.class_id, self.sid])


def now():
    return datetime.now(UTC).isoformat(timespec="milliseconds")


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def require(who):
    if not who:
        raise Problem(401, "unauthorized", "请重新验证班级身份")
    return who


def deny():
    raise Problem(403, "forbidden", "当前身份无权执行此操作")


def missing():
    raise Problem(404, "not_found", "内容不可用或访问权限已变更")


def can_create(db, who):
    return bool(
        who
        and (
            who.admin
            or db.one(
                "SELECT 1 FROM knowledge_creators WHERE sid=? AND class_id=?",
                (who.sid, who.class_id),
            )
        )
    )


def editor(db, who, article):
    return bool(
        who
        and who.class_id == article["class_id"]
        and (who.admin or (who.sid == article["owner"] and can_create(db, who)))
    )


def fetch_article(db, aid):
    row = db.one("SELECT * FROM knowledge_articles WHERE id=?", (aid,))
    if not row:
        missing()
    return row


def edit_article(db, who, aid):
    require(who)
    row = fetch_article(db, aid)
    if not editor(db, who, row):
        missing()
    return row


def visibility(who, share=""):
    # All list/search/count and individual publication queries use this same predicate.
    sid, cid = (who.sid, who.class_id) if who else ("", "")
    conditions = ["(a.scope='public' AND a.share<>'' AND a.share=?)"]
    params = [share]
    if who:
        conditions += [
            "a.scope='site'",
            (
                "(a.class_id=? AND (a.owner=? OR a.scope='class' OR "
                "(a.scope='members' AND EXISTS (SELECT 1 FROM knowledge_audience m WHERE m.article=a.id AND m.sid=?))))"
            ),
        ]
        params += [cid, sid, sid]
    return (
        "a.public_version>0 AND a.status NOT IN ('archived','withdrawn') AND ("
        + " OR ".join(conditions)
        + ")",
        params,
    )


def published(db, who, aid, content=False):
    predicate, params = visibility(who, request.args.get("share", "")[:128])
    columns = (
        "a.id,a.owner,a.class_id,a.public_version,a.revision,a.status,a.scope,a.share,v.created_at AS released_at,"
        "(SELECT created_at FROM knowledge_versions f WHERE f.article=a.id AND f.version=1) AS published_at"
    )
    if content:
        columns += ",v.document"
    row = db.one(
        "SELECT " + columns + " FROM knowledge_articles a "
        "JOIN knowledge_versions v ON a.id=v.article AND a.public_version=v.version "
        f"WHERE a.id=? AND {predicate}",
        [aid, *params],
    )
    if not row:
        missing()
    return row


def boolean(body, key):
    val = body.get(key)
    if not isinstance(val, bool):
        invalid(key, "需要布尔值")
    return int(val)


def check_revision(body, row=None):
    revision = body.get("baseRevision")
    current = row["revision"] if row else 0
    if type(revision) is not int or revision != current:
        raise Problem(
            409,
            "revision_conflict",
            f"草稿版本已变化，服务端版本为 {current}，请载入后合并",
            "baseRevision",
        )


def audit(db, who, action, aid=None):
    db.execute(
        "INSERT INTO knowledge_audit VALUES(?,?,?,?,?,?)",
        (uuid4().hex, aid, who.sid, who.class_id, action, now()),
    )


def result(db, aid):
    a = fetch_article(db, aid)
    return {
        "id": aid,
        "revision": a["revision"],
        "version": a["public_version"],
        "status": a["status"],
        "scope": a["scope"],
        "share": a["share"],
    }


def released_status(row):
    return "published" if row["public_version"] == 1 else "updated"


def activity(db, who, aid):
    row = who and db.one(
        "SELECT * FROM knowledge_activity WHERE sid=? AND article=?",
        (who.account_key, aid),
    )
    return {
        "bookmarked": bool(row and row["bookmarked"]),
        "liked": bool(row and row["liked"]),
        "progress": row["progress"] if row else 0,
        **reading_position(db, who, aid),
    }


def reading_position(db, who, aid):
    row = who and db.one("SELECT position,block_id,version,revision FROM knowledge_positions WHERE article=? AND sid=?",
                         (aid, who.account_key))
    return {"position": row["position"], "blockId": row["block_id"], "positionVersion": row["version"],
            "positionRevision": row["revision"]} if row else {}


def check_assets(db, doc, aid):
    wanted = asset_ids(doc.get("assets", []), "assets")
    if wanted:
        keys = {
            r["id"]
            for r in db.all("SELECT id FROM knowledge_assets WHERE article=?", (aid,))
        }
        if not wanted <= keys:
            invalid("assets", "有资源未上传至此文章")


def search_text(doc):
    texts = [
        doc["title"],
        doc.get("summary", ""),
        doc.get("author", ""),
        doc.get("category", ""),
        doc.get("collection", ""),
        *doc.get("tags", []),
    ]
    stack = list(doc["blocks"])
    while stack:
        block = stack.pop()
        texts.extend([block.get("alt", ""), block.get("fallback", "")])
        if block["type"] in {"markdown", "math", "code", "mermaid"}:
            texts.append(block["props"].get("source", ""))
        if block["type"] in registry() and block["version"] == 1:
            pending = [block["props"]]
            while pending:
                item = pending.pop()
                for key, value in item.items():
                    if key in {
                        "label",
                        "prompt",
                        "explanation",
                        "title",
                        "text",
                        "name",
                        "source",
                    } and isinstance(value, str):
                        if key != "source" or block["type"] not in {
                            "svg",
                            "sandbox",
                            "markdown",
                            "math",
                            "code",
                            "mermaid",
                        }:
                            texts.append(value)
                    elif isinstance(value, dict):
                        pending.append(value)
                    elif isinstance(value, list) and key != "blocks":
                        pending.extend(v for v in value if isinstance(v, dict))
                        if key in {
                            "hints",
                            "choices",
                            "labels",
                            "columns",
                            "rows",
                            "array",
                        }:
                            for v in value:
                                if isinstance(v, list):
                                    texts.extend(
                                        str(n)
                                        for n in v
                                        if isinstance(n, (str, int, float))
                                    )
                                elif isinstance(v, (str, int, float)):
                                    texts.append(str(v))
        for item in (
            block["props"].get("items", [])
            if block["type"]
            in {"tabs", "collapse", "columns", "cards", "callout", "comparison"}
            and block["version"] == 1
            else []
        ):
            if isinstance(item, dict) and isinstance(item.get("blocks"), list):
                stack.extend(
                    x
                    for x in item["blocks"]
                    if isinstance(x, dict) and "props" in x and "type" in x
                )
    return "\n".join(s for s in texts if isinstance(s, str)).casefold()


def card(doc):
    item = {
        key: doc.get(key, "")
        for key in (
            "id",
            "title",
            "summary",
            "author",
            "cover",
            "category",
            "collection",
        )
    }
    item.update(
        tags=doc.get("tags", []),
        interactive=any(
            b["type"]
            in {
                "function",
                "geometry",
                "interactive",
                "quiz",
                "animation",
                "code-trace", "flashcards", "order-practice", "branching", "parameter-sweep",
                "linear-fit", "unit-converter", "lab-notebook",
                "controls",
            }
            for b in doc["blocks"]
        ),
    )
    return encode(item)


def tag_index(doc):
    return "\n" + "\n".join(tag.casefold() for tag in doc.get("tags", [])) + "\n"


def bounds():
    try:
        return min(100, max(1, int(request.args.get("limit", 30)))), max(
            0, int(request.args.get("offset", 0))
        )
    except ValueError:
        invalid("limit", "分页参数应为整数")


def plan_audience(db, who, aid, body, row):
    scope = body.get("scope", row["scope"])
    if not isinstance(scope, str) or scope not in {
        "class",
        "members",
        "self",
        "site",
        "public",
    }:
        invalid("scope", "无效的发布范围")
    if body.get("classId", who.class_id) != who.class_id:
        deny()
    members = []
    if scope == "members":
        members = body.get(
            "members",
            [
                r["sid"]
                for r in db.all(
                    "SELECT sid FROM knowledge_audience WHERE article=?", (aid,)
                )
            ]
            if row["scope"] == "members"
            else [],
        )
        if not isinstance(members, list) or not 1 <= len(members) <= 256:
            invalid("members", "请选择 1–256 位成员")
        members = sorted({identifier(s, "members") for s in members})
    return scope, members


def audience(db, who, aid, body, row):
    scope, members = plan_audience(db, who, aid, body, row)
    db.execute("DELETE FROM knowledge_audience WHERE article=?", (aid,))
    for sid in members:
        db.execute("INSERT INTO knowledge_audience VALUES(?,?)", (aid, sid))
    return scope


def publish(db, who, aid, row, doc, scope, action):
    if action != "schedule.publish":
        cancel_pending(db, aid, "manual_release")
    check_assets(db, doc, aid)
    check_components(db, who, doc)
    version = row["current_version"] + 1
    ts = now()
    doc.update(releaseVersion=version, updatedAt=ts)
    db.execute(
        "INSERT INTO knowledge_versions VALUES(?,?,?,?,?,?,?,?,?,?,?)",
        (
            aid,
            version,
            encode(doc),
            doc["title"],
            doc.get("summary", ""),
            doc.get("category", ""),
            doc.get("collection", ""),
            search_text(doc),
            ts,
            card(doc),
            tag_index(doc),
        ),
    )
    share = (row["share"] or secrets.token_urlsafe(32)) if scope == "public" else ""
    status = "published" if version == 1 else "updated"
    db.execute(
        "UPDATE knowledge_articles SET draft=?,draft_search=?,draft_card=?,draft_category=?,"
        "draft_collection=?,draft_tags=?,revision=revision+1,current_version=?,"
        "public_version=?,scope=?,share=?,status=?,updated_at=? WHERE id=?",
        (
            encode(doc),
            search_text(doc),
            card(doc),
            doc.get("category", ""),
            doc.get("collection", ""),
            tag_index(doc),
            version,
            version,
            scope,
            share,
            status,
            ts,
            aid,
        ),
    )
    audit(db, who, action, aid)
    return result(db, aid)


def disabled_components(db, who):
    if not who:
        return set()
    return {
        r["component"]
        for r in db.all(
            "SELECT component FROM knowledge_disabled_components WHERE class_id=?",
            (who.class_id,),
        )
    }


def check_components(db, who, doc):
    if db.postgres:
        db.execute(
            "SELECT pg_advisory_xact_lock_shared(hashtextextended(?,3))",
            (who.class_id,),
        )
    disabled = disabled_components(db, who)
    if not disabled:
        return
    stack = list(doc["blocks"])
    while stack:
        block = stack.pop()
        if block["type"] in disabled:
            invalid(
                "blocks." + block["id"],
                "本班已停用此组件，发布前请转换或移除：" + block["type"],
            )
        if (
            block["type"]
            in {"tabs", "collapse", "columns", "cards", "comparison", "callout"}
            and block["version"] == 1
        ):
            for item in block["props"]["items"]:
                stack.extend(item["blocks"])


def create_app(
    database, authenticate, static_folder=None, assistant=None, schedule_authority=None, console_verify=None
):
    app = Flask(__name__, static_folder=None)
    scheduler = Scheduler(database, schedule_authority, device_active=getattr(console_verify, "accepts", None)) if schedule_authority else None
    app.extensions["knowledge_scheduler"] = scheduler
    app.json.ensure_ascii = False
    app.config["MAX_CONTENT_LENGTH"] = MAX_BODY
    studio = Path(
        static_folder or Path(__file__).resolve().parents[2] / "tools/knowledge"
    ).resolve()

    @app.get("/knowledge/")
    @app.get("/knowledge/<path:asset>")
    def static_studio(asset="index.html"):
        response = send_from_directory(studio, asset)
        response.headers.update(
            {"Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff"}
        )
        return response

    @app.after_request
    def private_response(response):
        if request.path.startswith(PREFIX + "/"):
            response.headers.update(
                {
                    "Cache-Control": "private, no-store",
                    "X-Content-Type-Options": "nosniff",
                    "Referrer-Policy": "no-referrer",
                    "Vary": "X-Class-Token, X-Device-Id",
                }
            )
        return response

    @app.errorhandler(Problem)
    def problem(error):
        return jsonify(error=error.detail), error.status

    @app.errorhandler(HTTPException)
    def http_error(error):
        return jsonify(
            error={"code": error.name, "message": error.description}
        ), error.code

    @app.before_request
    def identity():
        if not request.path.startswith(PREFIX + "/"):
            return
        token = request.headers.get("X-Class-Token") or request.headers.get(
            "X-Device-Id"
        )
        if token and (
            len(token) > 512 or any(ord(c) < 33 or ord(c) > 126 for c in token)
        ):
            raise Problem(401, "unauthorized", "班级凭据格式无效")
        g.who = authenticate(token) if token else None
        if token and not g.who:
            raise Problem(401, "unauthorized", "班级凭据已失效")
        g.console = console_verify(request.headers.get("X-Knowledge-Console", "")) if g.who and console_verify else None
        if request.endpoint and not member_request(app.view_functions[request.endpoint].__name__) and not g.console:
            require(g.who)
            deny()

    def endpoint(path, method="GET"):
        def register(fn):
            @wraps(fn)
            def handle(**kw):
                write = method not in {"GET", "HEAD"}
                if write:
                    require(g.who)
                    try:
                        body = request.get_json()
                    except (RecursionError, ValueError):
                        invalid("body", "请求包含无效 JSON 或嵌套过深")
                    if not isinstance(body, dict):
                        invalid("body", "需要 JSON 对象")
                    if fn.__name__ != "upload":
                        validate_body = body
                        if (
                            isinstance(body.get("document"), dict)
                            and "exchangeAssets" in body["document"]
                        ):
                            validate_body = {
                                **body,
                                "document": {
                                    k: v
                                    for k, v in body["document"].items()
                                    if k != "exchangeAssets"
                                },
                            }
                        inspect_tree(validate_body)
                else:
                    body = {}
                with database.transaction(write=write or fn.__name__ == "feed") as db:
                    key = (
                        request.headers.get("Idempotency-Key")
                        if write
                        and fn.__name__
                        in {
                            "save",
                            "publish_article",
                            "rollback",
                            "transition",
                            "enqueue",
                            "cancel_schedule",
                        }
                        else None
                    )
                    if key:
                        identifier(key, "Idempotency-Key")
                        digest = hashlib.sha256(
                            (request.path + method + encode(body)).encode()
                        ).hexdigest()
                        if db.postgres:
                            db.execute(
                                "SELECT pg_advisory_xact_lock(hashtextextended(?,0))",
                                (g.who.account_key + "|" + key,),
                            )
                        prior = db.one(
                            "SELECT * FROM knowledge_requests WHERE actor=? AND request_id=?",
                            (g.who.account_key, key),
                        )
                        if prior:
                            if prior["digest"] != digest:
                                raise Problem(
                                    409, "key_conflict", "此请求编号已用于其他操作"
                                )
                            # Do not replay stored payloads after creator revocation or scope changes.
                            if "aid" in kw and fn.__name__ in {
                                "save",
                                "publish_article",
                                "rollback",
                                "transition",
                                "enqueue",
                                "cancel_schedule",
                            }:
                                edit_article(db, g.who, kw["aid"])
                            if fn.__name__ in {"publish_article", "rollback", "enqueue"}:
                                admin(g.who)
                            return jsonify(json.loads(prior["response"])), prior["code"]
                    if write and db.postgres and "aid" in kw:
                        db.execute(
                            "SELECT pg_advisory_xact_lock(hashtextextended(?,1))",
                            (kw["aid"],),
                        )
                    value = fn(db, g.who, body, **kw)
                    if key:
                        db.execute(
                            "INSERT INTO knowledge_requests VALUES(?,?,?,?,?)",
                            (g.who.account_key, key, digest, 200, encode(value)),
                        )
                    return value if isinstance(value, Response) else jsonify(value)

            app.add_url_rule(
                PREFIX + path,
                endpoint=fn.__name__ + method + path,
                view_func=handle,
                methods=[method],
            )
            return fn

        return register

    @endpoint("/me")
    def me(db, who, body):
        require(who)
        return {
            "sid": who.sid,
            "name": who.name,
            "classId": who.class_id,
            "canCreate": bool(g.console and can_create(db, who)),
            "console": bool(g.console),
            "localSession": hashlib.sha256(("knowledge-draft:" + (request.headers.get("X-Class-Token") or
                                     request.headers.get("X-Device-Id") or "")).encode()).hexdigest() if g.console else None,
            "feedEnabled": True,
            "isAdmin": bool(g.console and who.admin),
            "scheduleEnabled": bool(g.console and scheduler is not None and who.admin),
            "aiEnabled": bool(g.console and assistant is not None and can_create(db, who)),
        }

    @endpoint("/compatibility")
    def compatibility(db, who, body):
        disabled = disabled_components(db, who)
        return {
            "protocolVersion": 1,
            "rendererVersion": 1,
            "components": {
                kind: {**item, "enabled": kind not in disabled}
                for kind, item in registry().items()
            },
        }

    @app.post(PREFIX + "/import/chatgpt")
    def import_chatgpt():
        who = require(g.who)
        with database.transaction() as db:
            if not can_create(db, who):
                deny()
        request.max_content_length = 4096
        body = request.get_json()
        if not isinstance(body, dict):
            invalid("url", "请输入 ChatGPT 分享链接")
        snapshot = read_share(body.get("url"))
        with database.transaction() as db:
            if not can_create(db, who):
                deny()
        return jsonify(snapshot)

    @app.post(PREFIX + "/ai/assist")
    def ai_assist():
        who = require(g.who)
        with database.transaction() as db:
            if not can_create(db, who):
                deny()
            disabled = disabled_components(db, who)
        if assistant is None:
            raise Problem(
                503, "ai_disabled", "本班未启用内置 AI，可以使用创作提示词与导入"
            )
        if request.content_length and request.content_length > 96 * 1024:
            raise Problem(413, "ai_size", "AI 请求最多 96 KiB")
        try:
            body = request.get_json()
        except (RecursionError, ValueError):
            invalid("body", "无效的请求结构")
        if not isinstance(body, dict):
            invalid("body", "需要请求对象")
        inspect_tree(body)
        if len(encode(body).encode("utf-8")) > 96 * 1024:
            raise Problem(413, "ai_size", "AI 请求最多 96 KiB")
        response = assistant.generate(who.account_key, body, disabled)
        with database.transaction(write=True) as db:
            if not can_create(db, who):
                deny()
            check_components(db, who, response["document"])
            audit(db, who, "ai.assist")
        return jsonify(response)

    @endpoint("/admin/components/<kind>", "PUT")
    def component_switch(db, who, body, kind):
        admin(who)
        if kind not in registry():
            missing()
        enabled = boolean(body, "enabled")
        if db.postgres:
            db.execute(
                "SELECT pg_advisory_xact_lock(hashtextextended(?,3))", (who.class_id,)
            )
        if enabled:
            db.execute(
                "DELETE FROM knowledge_disabled_components WHERE class_id=? AND component=?",
                (who.class_id, kind),
            )
        else:
            db.execute(
                "INSERT INTO knowledge_disabled_components VALUES(?,?) ON CONFLICT DO NOTHING",
                (who.class_id, kind),
            )
        audit(db, who, "component." + kind + (".enable" if enabled else ".disable"))
        return {"type": kind, "enabled": bool(enabled)}

    @endpoint("/validate", "POST")
    @endpoint("/import", "POST")
    def validate(db, who, body):
        if not can_create(db, who):
            deny()
        raw = body.get("document")
        aid = identifier(raw.get("id") if isinstance(raw, dict) else None, "id")
        doc, images = prepare_exchange(raw, aid)
        doc = validate_document(doc)
        if images is not None:
            doc["exchangeAssets"] = [
                {
                    "id": key,
                    "name": p[0],
                    "mime": p[1],
                    "data": base64.b64encode(p[2]).decode("ascii"),
                }
                for key, p in images.items()
            ]
        return {"document": doc}

    @endpoint("/articles/<aid>/draft", "PUT")
    def save(db, who, body, aid):
        identifier(aid, "id")
        if not can_create(db, who):
            deny()
        row = db.one("SELECT * FROM knowledge_articles WHERE id=?", (aid,))
        if row and not editor(db, who, row):
            missing()
        if row and row["status"] == "archived":
            raise Problem(409, "archived", "请先恢复文章")
        check_revision(body, row)
        raw, images = prepare_exchange(body.get("document"), aid)
        doc = validate_document(raw, aid)
        ts = now()
        doc.update(
            author=row["author_name"] if row else who.name,
            createdAt=row["created_at"] if row else ts,
            updatedAt=ts,
            releaseVersion=row["current_version"] if row else 0,
        )
        if row:
            cancel_pending(db, aid, "draft_changed")
            db.execute(
                "UPDATE knowledge_articles SET draft=?,draft_search=?,draft_card=?,draft_category=?,"
                "draft_collection=?,draft_tags=?,revision=revision+1,updated_at=? WHERE id=?",
                (
                    encode(doc),
                    search_text(doc),
                    card(doc),
                    doc.get("category", ""),
                    doc.get("collection", ""),
                    tag_index(doc),
                    ts,
                    aid,
                ),
            )
        else:
            db.execute(
                "INSERT INTO knowledge_articles(id,owner,class_id,author_name,draft,revision,status,"
                "created_at,updated_at,draft_search,draft_card,draft_category,draft_collection,draft_tags)"
                " VALUES(?,?,?,?,?,1,'draft',?,?,?,?,?,?,?)",
                (
                    aid,
                    who.sid,
                    who.class_id,
                    who.name,
                    encode(doc),
                    ts,
                    ts,
                    search_text(doc),
                    card(doc),
                    doc.get("category", ""),
                    doc.get("collection", ""),
                    tag_index(doc),
                ),
            )
        for key, payload in (images or {}).items():
            if not db.one(
                "SELECT 1 FROM knowledge_assets WHERE id=? AND article=?", (key, aid)
            ):
                put_asset(db, aid, key, payload, ts)
        check_assets(db, doc, aid)
        revision = (row["revision"] if row else 0) + 1
        db.execute(
            "INSERT INTO knowledge_draft_history VALUES(?,?,?,?,?)",
            (aid, revision, encode(doc), doc["title"], ts),
        )
        # Keep a bounded local editing history without discarding immutable publications.
        db.execute(
            "DELETE FROM knowledge_draft_history WHERE article=? AND revision IN "
            "(SELECT revision FROM knowledge_draft_history WHERE article=? ORDER BY revision DESC "
            "LIMIT 100 OFFSET 40)",
            (aid, aid),
        )
        audit(db, who, "save", aid)
        response = result(db, aid)
        if images is not None:
            response["document"] = doc
        return response

    @endpoint("/articles/<aid>/draft")
    def draft(db, who, body, aid):
        row = edit_article(db, who, aid)
        members = [
            r["sid"]
            for r in db.all(
                "SELECT sid FROM knowledge_audience WHERE article=?", (aid,)
            )
        ]
        return {
            **result(db, aid),
            "document": json.loads(row["draft"]),
            "members": members,
            "canEdit": True,
        }

    @endpoint("/articles/<aid>/drafts")
    def draft_history(db, who, body, aid):
        edit_article(db, who, aid)
        rows = db.all(
            "SELECT revision,title,created_at FROM knowledge_draft_history WHERE article=? "
            "ORDER BY revision DESC",
            (aid,),
        )
        return {
            "items": [
                {
                    "revision": r["revision"],
                    "title": r["title"],
                    "createdAt": r["created_at"],
                }
                for r in rows
            ]
        }

    @endpoint("/articles/<aid>/drafts/<int:revision>")
    def draft_revision(db, who, body, aid, revision):
        edit_article(db, who, aid)
        row = db.one(
            "SELECT document FROM knowledge_draft_history WHERE article=? AND revision=?",
            (aid, revision),
        )
        if not row:
            missing()
        return {"document": json.loads(row["document"]), "revision": revision}

    @endpoint("/articles/<aid>/publish", "POST")
    def publish_article(db, who, body, aid):
        admin(who)
        row = edit_article(db, who, aid)
        check_revision(body, row)
        if row["status"] == "archived":
            raise Problem(409, "archived", "请先恢复文章")
        if row["status"] == "review" and not who.admin:
            raise Problem(403, "review_pending", "文章已送审，请由管理员确认发布")
        doc = validate_document(json.loads(row["draft"]), aid)
        if not doc["blocks"]:
            invalid("blocks", "请至少添加一个内容块再发布")
        return publish(
            db, who, aid, row, doc, audience(db, who, aid, body, row), "publish"
        )

    @endpoint("/articles/<aid>/schedule")
    def schedule_details(db, who, body, aid):
        edit_article(db, who, aid)
        return {**result(db, aid), "scheduled": receipt(db, aid)}

    @endpoint("/articles/<aid>/schedule", "POST")
    def enqueue(db, who, body, aid):
        admin(who)
        if scheduler is None:
            raise Problem(503, "schedule_disabled", "本站未配置定时发布的身份复核服务")
        token = request.headers.get("X-Class-Token") or request.headers.get(
            "X-Device-Id"
        )
        value = create_schedule(db, who, aid, body, token, scheduler.clock())
        db.execute("INSERT INTO knowledge_schedule_devices VALUES(?,?,?) ON CONFLICT(article) DO UPDATE SET "
                   "job=excluded.job,fingerprint=excluded.fingerprint", (aid, value["scheduled"]["id"], g.console))
        return value

    @endpoint("/articles/<aid>/schedule/cancel", "POST")
    def cancel_schedule(db, who, body, aid):
        row = edit_article(db, who, aid)
        entry = receipt(db, aid)
        if not entry or entry["id"] != body.get("scheduleId"):
            raise Problem(409, "schedule_changed", "排程已变更，请刷新后重试")
        if entry["state"] == "cancelled":
            return {**result(db, aid), "scheduled": entry}
        check_revision(body, row)
        if entry["state"] != "pending":
            raise Problem(409, "already_delivered", "定时发布已经执行")
        cancel_pending(db, aid, "author_cancelled")
        db.execute(
            "UPDATE knowledge_articles SET revision=revision+1 WHERE id=?", (aid,)
        )
        audit(db, who, "schedule.cancel", aid)
        return {**result(db, aid), "scheduled": receipt(db, aid)}

    @endpoint("/articles/<aid>/versions")
    def versions(db, who, body, aid):
        edit_article(db, who, aid)
        limit, offset = bounds()
        rows = db.all(
            "SELECT version,title,created_at AS ts FROM knowledge_versions WHERE article=? "
            "ORDER BY version DESC LIMIT ? OFFSET ?",
            (aid, limit, offset),
        )
        return {
            "items": [
                {"version": r["version"], "title": r["title"], "createdAt": r["ts"]}
                for r in rows
            ]
        }

    @endpoint("/articles/<aid>/versions/<int:version>")
    def version_detail(db, who, body, aid, version):
        edit_article(db, who, aid)
        row = db.one(
            "SELECT document FROM knowledge_versions WHERE article=? AND version=?",
            (aid, version),
        )
        if not row:
            missing()
        return {"document": json.loads(row["document"]), "version": version}

    @endpoint("/articles/<aid>/rollback", "POST")
    def rollback(db, who, body, aid):
        admin(who)
        row = edit_article(db, who, aid)
        check_revision(body, row)
        if row["status"] == "archived":
            raise Problem(409, "archived", "请先恢复文章")
        version = body.get("version")
        if type(version) is not int:
            invalid("version", "需要历史版本号")
        old = db.one(
            "SELECT document FROM knowledge_versions WHERE article=? AND version=?",
            (aid, version),
        )
        if not old:
            missing()
        return publish(
            db,
            who,
            aid,
            row,
            validate_document(json.loads(old["document"]), aid),
            row["scope"],
            "rollback",
        )

    @endpoint("/articles/<aid>/<any(withdraw,archive,restore,review):action>", "POST")
    def transition(db, who, body, aid, action):
        row = edit_article(db, who, aid)
        check_revision(body, row)
        pending = receipt(db, aid)
        cancel_pending(db, aid, action)
        if action == "review":
            if row["status"] in {"archived", "review"}:
                raise Problem(409, "state", "当前状态无法送审")
            db.execute(
                "UPDATE knowledge_articles SET status='review',revision=revision+1,updated_at=? WHERE id=?",
                (now(), aid),
            )
            audit(db, who, action, aid)
            return result(db, aid)
        else:
            if (action == "restore") != (row["status"] == "archived") or (
                action == "withdraw"
                and not row["public_version"]
                and not (pending and pending["state"] == "pending")
            ):
                raise Problem(409, "state", "当前状态不能进行此操作")
            status = {
                "withdraw": "withdrawn",
                "archive": "archived",
                "restore": "draft",
            }[action]
        db.execute(
            "UPDATE knowledge_articles SET status=?,public_version=0,share='',recommended=0,"
            "revision=revision+1,updated_at=? WHERE id=?",
            (status, now(), aid),
        )
        audit(db, who, action, aid)
        return result(db, aid)

    @endpoint("/articles/<aid>")
    @endpoint("/articles/<aid>/access")
    @endpoint("/articles/<aid>/export")
    def article(db, who, body, aid):
        content = not request.path.endswith("/access")
        row = published(db, who, aid, content=content)
        response = {
            "id": aid,
            "version": row["public_version"],
            "revision": row["revision"]
            if g.console and editor(db, who, row)
            else row["public_version"],
            "status": released_status(row),
            "scope": row["scope"],
            "share": row["share"] if row["scope"] == "public" else "",
            "canEdit": bool(g.console and editor(db, who, row)),
            "publishedAt": row["published_at"],
            "updatedAt": row["released_at"],
            **activity(db, who, aid),
        }
        if content:
            doc = json.loads(row["document"])
            if request.path.endswith("/export") and request.args.get(
                "format", "json"
            ) in {"json", "md", "kmd", "markdown"}:
                append_exchange(db, aid, doc)
            response["document"] = doc
        return response

    register_discovery(endpoint)
    register_notebook(endpoint)
    register_lists(endpoint)
    register_interaction(endpoint)
    register_catalog(endpoint)
    register_assets(endpoint)
    return app


def register_lists(endpoint):
    @endpoint("/articles")
    def articles(db, who, body):
        require(who)
        view = request.args.get("view", "latest")
        limit, offset = bounds()
        if view not in {
            "latest",
            "recent",
            "popular",
            "recommended",
            "bookmarks",
            "history",
            "drafts",
            "archived",
            "review",
        }:
            invalid("view", "未知的列表类型")
        drafts = view in {"drafts", "archived", "review"}
        if drafts:
            if not can_create(db, who):
                deny()
            predicate = "a.class_id=? AND (?=1 OR a.owner=?)"
            params = [who.class_id, int(who.admin), who.sid]
            if view == "drafts":
                predicate += " AND a.status<>'archived'"
            else:
                predicate += " AND a.status=?"
                params.append(view)
            card_col, search, category, collection, tags = (
                "a.draft_card",
                "a.draft_search",
                "a.draft_category",
                "a.draft_collection",
                "a.draft_tags",
            )
        else:
            predicate, params = visibility(who)
            card_col, search, category, collection, tags = (
                "v.card",
                "v.search_text",
                "v.category",
                "v.collection",
                "v.tags",
            )
        join = (
            " FROM knowledge_articles a LEFT JOIN knowledge_versions v ON v.article=a.id AND v.version=a.public_version "
            "LEFT JOIN knowledge_activity u ON u.article=a.id AND u.sid=? "
        )
        params = [who.account_key, *params]
        for name, column in (("category", category), ("collection", collection)):
            value = request.args.get(name, "")
            if value:
                predicate += f" AND {column}=?"
                params.append(value[:160])
        for name, column in (("q", search), ("tag", tags)):
            value = request.args.get(name, "").strip().casefold()[:300]
            if value:
                value = value.replace("!", "!!").replace("%", "!%").replace("_", "!_")
                if name == "tag":
                    value = "\n" + value + "\n"
                predicate += f" AND {column} LIKE ? ESCAPE '!'"
                params.append("%" + value + "%")
        predicate += {
            "bookmarks": " AND u.bookmarked=1",
            "history": " AND u.last_read<>''",
            "recommended": " AND a.recommended=1",
        }.get(view, "")
        order = ("a.updated_at" if drafts else "v.created_at") + " DESC,a.id"
        if view == "latest":
            order = "published_at DESC,a.id"
        if view == "history":
            order = "u.last_read DESC,a.id"
        if view == "popular":
            order = (
                "(SELECT count(*) FROM knowledge_activity z WHERE z.article=a.id AND z.last_read<>'') DESC,"
                + order
            )
        total = db.one("SELECT count(*) AS n" + join + "WHERE " + predicate, params)[
            "n"
        ]
        rows = db.all(
            f"SELECT {card_col} AS card,a.status,a.revision,a.public_version,a.updated_at,a.recommended,"
            "(SELECT created_at FROM knowledge_versions f WHERE f.article=a.id AND f.version=1) AS published_at,"
            "v.created_at AS released_at,u.liked,u.bookmarked,u.progress"
            + join
            + "WHERE "
            + predicate
            + " ORDER BY "
            + order
            + " LIMIT ? OFFSET ?",
            [*params, limit, offset],
        )
        return {
            "items": [
                {
                    **json.loads(r["card"]),
                    "status": r["status"] if drafts else released_status(r),
                    "version": r["public_version"],
                    "revision": r["revision"] if drafts else r["public_version"],
                    "recommended": bool(r["recommended"]),
                    "bookmarked": bool(r["bookmarked"]),
                    "liked": bool(r["liked"]),
                    "progress": r["progress"] or 0,
                    "publishedAt": r["published_at"],
                    "updatedAt": r["updated_at"] if drafts else r["released_at"],
                }
                for r in rows
            ],
            "total": total,
        }


def register_interaction(endpoint):
    @endpoint("/articles/<aid>/<any(bookmark,like):kind>", "PUT")
    def toggle(db, who, body, aid, kind):
        published(db, who, aid)
        enabled = boolean(body, "enabled")
        field = {"bookmark": "bookmarked", "like": "liked"}[kind]
        db.execute(
            f"INSERT INTO knowledge_activity(article,sid,{field}) VALUES(?,?,?) ON CONFLICT(article,sid)"
            f" DO UPDATE SET {field}=excluded.{field}",
            (aid, who.account_key, enabled),
        )
        return activity(db, who, aid)

    @endpoint("/articles/<aid>/read", "POST")
    def record_read(db, who, body, aid):
        publication = published(db, who, aid)
        progress = body.get("progress", 0)
        if type(progress) not in (int, float) or not 0 <= progress <= 1:
            invalid("progress", "阅读进度范围为 0–1")
        db.execute(
            "INSERT INTO knowledge_activity(article,sid,progress,last_read) VALUES(?,?,?,?) "
            "ON CONFLICT(article,sid) DO UPDATE SET progress=CASE WHEN excluded.progress>knowledge_activity.progress "
            "THEN excluded.progress ELSE knowledge_activity.progress END,last_read=excluded.last_read",
            (aid, who.account_key, progress, now()),
        )
        if "positionRevision" in body:
            revision = body["positionRevision"]
            if (
                type(revision) is not int
                or revision < 0
                or body.get("version") != publication["public_version"]
            ):
                raise Problem(409, "position_changed", "阅读版本已变化")
            block = body.get("blockId", "")
            if block:
                identifier(block, "blockId")
            elif block != "":
                invalid("blockId", "阅读位置无效")
            params = (aid, who.account_key, progress, block, publication["public_version"])
            if revision == 0:
                saved = db.execute(
                    "INSERT INTO knowledge_positions(article,sid,position,block_id,version,revision) "
                    "VALUES(?,?,?,?,?,1) ON CONFLICT DO NOTHING",
                    params,
                )
            else:
                saved = db.execute(
                    "UPDATE knowledge_positions SET position=?,block_id=?,version=?,revision=revision+1 "
                    "WHERE article=? AND sid=? AND revision=?",
                    (*params[2:], *params[:2], revision),
                )
            if saved.rowcount != 1:
                raise Problem(409, "position_changed", "另一设备已更新阅读位置")
        return activity(db, who, aid)

    @endpoint("/articles/<aid>/corrections", "POST")
    def write_feedback(db, who, body, aid):
        published(db, who, aid)
        text = string(body.get("text"), "text", 4000, True)
        fid = uuid4().hex
        db.execute(
            "INSERT INTO knowledge_feedback(id,article,sid,author_name,kind,body,created_at) VALUES(?,?,?,?,?,?,?)",
            (fid, aid, who.sid, who.name, "corrections", text.strip(), now()),
        )
        return {"id": fid}

    @endpoint("/articles/<aid>/stats")
    def stats(db, who, body, aid):
        edit_article(db, who, aid)
        row = db.one(
            "SELECT count(CASE WHEN last_read<>'' THEN 1 END) AS readers,coalesce(sum(bookmarked),0) "
            "AS bookmarks,coalesce(sum(liked),0) AS likes FROM knowledge_activity WHERE article=?",
            (aid,),
        )
        return dict(row)

    @endpoint("/articles/<aid>/recommend", "POST")
    def recommend(db, who, body, aid):
        admin(who)
        row = edit_article(db, who, aid)
        if not row["public_version"]:
            raise Problem(409, "state", "只能推荐在架文章")
        enabled = boolean(body, "enabled")
        db.execute(
            "UPDATE knowledge_articles SET recommended=? WHERE id=?", (enabled, aid)
        )
        audit(db, who, "recommend" if enabled else "unrecommend", aid)
        return {"recommended": bool(enabled)}

    @endpoint("/admin/feedback")
    def feedback(db, who, body):
        admin(who)
        limit, offset = bounds()
        rows = db.all(
            "SELECT f.* FROM knowledge_feedback f JOIN knowledge_articles a ON a.id=f.article "
            "WHERE a.class_id=? AND f.kind='corrections' ORDER BY f.created_at DESC LIMIT ? OFFSET ?",
            (who.class_id, limit, offset),
        )
        return {
            "items": [
                {
                    "id": r["id"],
                    "article": r["article"],
                    "kind": r["kind"],
                    "author": r["author_name"],
                    "text": r["body"],
                    "createdAt": r["created_at"],
                    "resolved": bool(r["resolved"]),
                    "hidden": bool(r["hidden"]),
                }
                for r in rows
            ]
        }

    @endpoint("/admin/feedback/<fid>", "PATCH")
    def moderate(db, who, body, fid):
        admin(who)
        row = db.one(
            "SELECT f.* FROM knowledge_feedback f JOIN knowledge_articles a ON a.id=f.article "
            "WHERE f.id=? AND a.class_id=? AND f.kind='corrections'",
            (fid, who.class_id),
        )
        if not row:
            missing()
        for field in ("resolved", "hidden"):
            if field in body:
                db.execute(
                    f"UPDATE knowledge_feedback SET {field}=? WHERE id=?",
                    (boolean(body, field), fid),
                )
        audit(db, who, "moderate", row["article"])
        return {"id": fid}


def admin(who):
    if not require(who).admin:
        deny()


def register_catalog(endpoint):
    kinds = "<any(categories,collections,templates):kind>"

    @endpoint("/catalog/" + kinds)
    def catalog(db, who, body, kind):
        require(who)
        all_items = request.args.get("all") == "1"
        if all_items:
            admin(who)
        extra = "" if all_items else " AND enabled=1 AND (owner='' OR owner=?)"
        rows = db.all(
            "SELECT * FROM knowledge_catalog WHERE kind=? AND class_id=?"
            + extra
            + " ORDER BY name,id",
            (kind, who.class_id) if all_items else (kind, who.class_id, who.sid),
        )
        items = [
            {
                "id": r["id"],
                "name": r["name"],
                "enabled": bool(r["enabled"]),
                "shared": not bool(r["owner"]),
                "document": json.loads(r["document"]),
            }
            for r in rows
        ]
        if not all_items and kind in {"categories", "collections"}:
            predicate, params = visibility(who)
            field = "category" if kind == "categories" else "collection"
            inferred = db.all(
                f"SELECT DISTINCT v.{field} AS name FROM knowledge_articles a JOIN knowledge_versions v"
                f" ON a.id=v.article AND a.public_version=v.version WHERE {predicate} AND v.{field}<>''"
                " AND NOT EXISTS(SELECT 1 FROM knowledge_catalog c WHERE c.kind=? AND c.class_id=? "
                f"AND c.name=v.{field}) ORDER BY name LIMIT 100",
                [*params, kind, who.class_id],
            )
            items.extend(
                {"id": None, "name": r["name"], "enabled": True} for r in inferred
            )
        return {"items": items}

    @endpoint("/catalog/" + kinds + "/<cid>", "PUT")
    def update_catalog(db, who, body, kind, cid):
        if kind == "templates":
            if not can_create(db, who):
                deny()
        else:
            admin(who)
        identifier(cid, "id")
        name = string(body.get("name"), "name", 160, True)
        enabled = boolean(body, "enabled")
        document = (
            validate_document(body.get("document")) if kind == "templates" else None
        )
        if document and document.get("assets"):
            invalid("assets", "共享模板仅支持自包含内容，请先移除文章私有资源")
        if db.postgres:
            db.execute(
                "SELECT pg_advisory_xact_lock(hashtextextended(?,2))",
                (who.class_id + "|" + kind + "|" + cid,),
            )
        old = db.one(
            "SELECT owner FROM knowledge_catalog WHERE class_id=? AND kind=? AND id=?",
            (who.class_id, kind, cid),
        )
        if old and not who.admin and old["owner"] != who.sid:
            deny()
        owner = old["owner"] if old else ("" if who.admin else who.sid)
        if who.admin and body.get("shared") is True:
            owner = ""
        if document and enabled and not owner:
            check_components(db, who, document)
        db.execute(
            "INSERT INTO knowledge_catalog(kind,id,class_id,name,enabled,document,owner) VALUES(?,?,?,?,?,?,?) "
            "ON CONFLICT(class_id,kind,id) DO UPDATE SET name=excluded.name,enabled=excluded.enabled,"
            "document=excluded.document,owner=excluded.owner",
            (kind, cid, who.class_id, name, enabled, encode(document), owner),
        )
        audit(db, who, "catalog." + kind + "." + cid)
        return {"id": cid, "enabled": bool(enabled)}

    @endpoint("/admin/creators")
    def creators(db, who, body):
        admin(who)
        return {
            "items": [
                dict(r)
                for r in db.all(
                    "SELECT sid FROM knowledge_creators WHERE class_id=? ORDER BY sid",
                    (who.class_id,),
                )
            ]
        }

    @endpoint("/admin/creators/<sid>", "PUT")
    def grant(db, who, body, sid):
        admin(who)
        identifier(sid, "sid")
        enabled = boolean(body, "enabled")
        lock_creator(db, who.class_id, sid, exclusive=True)
        if enabled:
            db.execute(
                "INSERT INTO knowledge_creators VALUES(?,?) ON CONFLICT DO NOTHING",
                (sid, who.class_id),
            )
        else:
            db.execute(
                "DELETE FROM knowledge_creators WHERE sid=? AND class_id=?",
                (sid, who.class_id),
            )
            cancel_creator(db, who.class_id, sid)
        audit(db, who, "creator." + ("grant." if enabled else "revoke.") + sid)
        return {"sid": sid, "enabled": bool(enabled)}

    @endpoint("/admin/audit")
    def log(db, who, body):
        admin(who)
        limit, offset = bounds()
        return {
            "items": [
                dict(r)
                for r in db.all(
                    "SELECT article,actor,action,created_at AS time FROM knowledge_audit "
                    "WHERE class_id=? ORDER BY created_at DESC,id LIMIT ? OFFSET ?",
                    (who.class_id, limit, offset),
                )
            ]
        }


def register_assets(endpoint):
    @endpoint("/articles/<aid>/assets", "POST")
    def upload(db, who, body, aid):
        edit_article(db, who, aid)
        payload = image_payload(body)
        item = put_asset(db, aid, uuid4().hex, payload, now())
        audit(db, who, "asset.upload", aid)
        return item

    @endpoint("/articles/<aid>/assets")
    def assets(db, who, body, aid):
        edit_article(db, who, aid)
        return {
            "items": [
                dict(r)
                for r in db.all(
                    "SELECT id,name,mime,size FROM knowledge_assets WHERE article=? "
                    "ORDER BY created_at,id",
                    (aid,),
                )
            ]
        }

    @endpoint("/articles/<aid>/assets/<key>")
    def asset(db, who, body, aid, key):
        row = fetch_article(db, aid)
        if not g.console or not editor(db, who, row):
            release = published(db, who, aid, content=True)
            if key not in asset_ids(
                json.loads(release["document"]).get("assets", []), "assets"
            ):
                missing()
        row = db.one(
            "SELECT mime,content FROM knowledge_assets WHERE article=? AND id=?",
            (aid, key),
        )
        if not row:
            missing()
        return Response(
            bytes(row["content"]),
            mimetype=row["mime"],
            headers={
                "Content-Security-Policy": "default-src 'none'; sandbox",
                "Cross-Origin-Resource-Policy": "same-origin",
            },
        )

    @endpoint("/articles/<aid>/assets/<key>", "DELETE")
    def remove_asset(db, who, body, aid, key):
        row = edit_article(db, who, aid)
        if not db.one(
            "SELECT 1 FROM knowledge_assets WHERE article=? AND id=?", (aid, key)
        ):
            missing()
        # Any retained revision can be recovered. Check each row with bounded memory.
        queries = [
            "SELECT draft AS document FROM knowledge_articles WHERE id=?",
            "SELECT document FROM knowledge_versions WHERE article=?",
            "SELECT document FROM knowledge_draft_history WHERE article=?",
        ]
        for query in queries:
            for snapshot in db.execute(query, (row["id"],)):
                if key in asset_ids(
                    json.loads(snapshot["document"]).get("assets", []), "assets"
                ):
                    raise Problem(409, "asset_in_use", "此资源仍被文章或历史版本引用")
        db.execute("DELETE FROM knowledge_assets WHERE id=? AND article=?", (key, aid))
        audit(db, who, "asset.delete", aid)
        return {"id": key, "deleted": True}
