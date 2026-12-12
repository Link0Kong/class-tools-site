"""Operator-managed registry containing only SHA-256 device fingerprints."""

import hashlib
import hmac
import json
import re
from pathlib import Path

from flask import request


def registered_console(path):
    def accepts(digest):
        if not path or not re.fullmatch(r"[0-9a-f]{64}", digest or ""):
            return False
        try:
            entries = json.loads(Path(path).read_text(encoding="utf-8-sig"))
        except (OSError, ValueError):
            return False
        return isinstance(entries, list) and any(
            isinstance(entry, str)
            and re.fullmatch(r"[0-9a-f]{64}", entry)
            and hmac.compare_digest(entry, digest)
            for entry in entries
        )

    def verify(value):
        if not re.fullmatch(r"[0-9a-f]{64}", value or ""):
            return None
        digest = hashlib.sha256(bytes.fromhex(value)).hexdigest()
        return digest if accepts(digest) else None

    verify.accepts = accepts
    return verify


def member_request(endpoint):
    if endpoint == "articles":
        return request.args.get("view") not in {"drafts", "archived", "review"}
    if endpoint == "catalog":
        return request.view_args.get("kind") != "templates" and request.args.get("all") != "1"
    return endpoint in {
        "me",
        "compatibility",
        "article",
        "export_job",
        "asset",
        "toggle",
        "record_read",
        "write_feedback",
        "feed",
        "preferences",
        "save_preferences",
        "dismiss",
        "notebook",
        "save_note",
        "own_notes",
        "export_notes",
    }
