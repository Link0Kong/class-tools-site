"""Personal notes. Published article authorization and ownership are independent."""

import json

from .protocol import Problem, identifier, invalid


def has_notebook(blocks, key):
    for block in blocks:
        if block.get("id") == key and block.get("type") == "lab-notebook" and block.get("version") == 1:
            return True
        if block.get("version") != 1 or block.get("type") not in {
            "tabs",
            "comparison",
            "columns",
            "collapse",
            "cards",
            "callout",
        }:
            continue
        for panel in block.get("props", {}).get("items", []):
            if isinstance(panel, dict) and has_notebook(panel.get("blocks", []), key):
                return True
    return False


def register_notebook(endpoint):
    from .app import now, published, require, bounds

    def fields(row):
        return {
            "article": row["article"],
            "block": row["block"],
            "text": row["body"],
            "revision": row["revision"],
            "updatedAt": row["updated_at"],
        }

    @endpoint("/notes")
    def own_notes(db, who, body):
        owner = require(who).account_key
        limit, offset = bounds()
        rows = db.all(
            "SELECT * FROM knowledge_notes WHERE sid=? AND body<>'' "
            "ORDER BY updated_at DESC,article,block LIMIT ? OFFSET ?",
            (owner, limit, offset),
        )
        n = db.one("SELECT count(*) AS n FROM knowledge_notes WHERE sid=? AND body<>''", (owner,))["n"]
        return {"items": [fields(row) for row in rows], "total": n}

    @endpoint("/notes/export")
    def export_notes(db, who, body):
        rows = db.all(
            "SELECT * FROM knowledge_notes WHERE sid=? AND body<>'' ORDER BY updated_at DESC,article,block",
            (require(who).account_key,),
        )
        return {"items": [fields(row) for row in rows]}

    @endpoint("/notes/<aid>/<block>")
    def notebook(db, who, body, aid, block):
        row = db.one(
            "SELECT * FROM knowledge_notes WHERE sid=? AND article=? AND block=?",
            (require(who).account_key, aid, block),
        )
        return fields(row) if row else {"article": aid, "block": block, "revision": 0, "text": ""}

    @endpoint("/notes/<aid>/<block>", "PUT")
    def save_note(db, who, body, aid, block):
        owner = require(who).account_key
        identifier(block, "block")
        revision, text = body.get("baseRevision"), body.get("text")
        if type(revision) is not int or revision < 0 or not isinstance(text, str) or len(text) > 12000:
            invalid("text", "记录最多 12000 字，需要有效的原修订号")
        if text or revision == 0:
            publication = published(db, who, aid, True)
            if not has_notebook(json.loads(publication["document"])["blocks"], block):
                invalid("block", "发布版本未包含这个实验记录组件")
        if revision == 0:
            op = db.execute(
                "INSERT INTO knowledge_notes VALUES(?,?,?,?,1,?) ON CONFLICT DO NOTHING",
                (owner, aid, block, text, now()),
            )
        else:
            op = db.execute(
                "UPDATE knowledge_notes SET body=?,revision=revision+1,updated_at=? "
                "WHERE sid=? AND article=? AND block=? AND revision=?",
                (text, now(), owner, aid, block, revision),
            )
        if op.rowcount != 1:
            raise Problem(409, "note_conflict", "另一设备已更新记录，请载入后合并")
        return notebook(db, who, {}, aid, block)
