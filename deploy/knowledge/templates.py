import json
from pathlib import Path

from .protocol import registry, validate_document


def seed_templates(database, class_id):
    """Run explicitly on a new installation; subsequent runs preserve all administrator edits."""
    items = json.loads(
        Path(__file__).with_name("templates.json").read_text(encoding="utf-8")
    )
    base = next(item["document"] for item in items if item["document"]["metadata"].get("templateKind") == "component")
    for kind, spec in registry().items():
        if spec.get("editor") == "learning":
            doc = {**base, "id": "template-" + kind, "title": spec["label"], "summary": spec["interaction"],
                   "assets": [], "cover": "", "blocks": [{"id": "example", "version": 1, "type": kind,
                                                         "props": spec["defaults"], "alt": spec["label"]}]}
            items.append({"id": kind, "name": spec["label"], "document": doc})
    with database.transaction(write=True) as db:
        for item in items:
            document = validate_document(item["document"])
            db.execute(
                "INSERT INTO knowledge_catalog(kind,id,class_id,name,enabled,document) "
                "VALUES('templates',?,?,?,1,?) ON CONFLICT DO NOTHING",
                (
                    item["id"],
                    class_id,
                    item["name"],
                    json.dumps(document, ensure_ascii=False),
                ),
            )
