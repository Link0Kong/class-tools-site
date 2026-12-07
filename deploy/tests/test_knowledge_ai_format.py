"""Validate the shipped AI format examples with the real server-side KMD validator."""

import json
import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from knowledge.protocol import validate_document

WEB = Path(__file__).resolve().parents[2]
SPEC = WEB / "tools/knowledge/knowledge-ai-format.md"
MARKER = re.compile(
    r"<!-- validate-(document|component|kmd|schema)(?:: ([a-z0-9 -]+))? -->\n"
    r"(`{3,})([^\n]*)\n([\s\S]*?)\n\3"
)


class KnowledgeAiFormatTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text = SPEC.read_text(encoding="utf-8")

    def examples(self, kind):
        for match in MARKER.finditer(self.text):
            if match.group(1) == kind:
                yield match.group(2) or "", match.group(5)

    def test_document_examples_are_valid(self):
        count = 0
        for _, body in self.examples("document"):
            document = json.loads(body)
            self.assertEqual(document.get("protocolVersion"), 1)
            checked = validate_document(document)
            self.assertTrue(checked["blocks"])
            self.assertEqual(checked["title"], document["title"])
            count += 1
        self.assertGreaterEqual(count, 2)

    def test_component_examples_are_valid(self):
        cover = set()
        count = 0
        for types, body in self.examples("component"):
            names = types.split()
            self.assertTrue(names)
            for name in names:
                component = json.loads(body)
                component["type"] = name
                if isinstance(component.get("id"), str):
                    component["id"] = "server-" + name
                document = {
                    "protocolVersion": 1,
                    "id": "ai-format-example",
                    "title": "AI 格式示例",
                    "blocks": [component],
                }
                checked = validate_document(document)
                self.assertEqual(checked["blocks"][0]["type"], name)
                cover.add(name)
            count += 1
        self.assertGreaterEqual(count, 12)
        self.assertNotIn("sandbox", cover)

    def test_schema_examples_are_objects(self):
        count = 0
        for _, body in self.examples("schema"):
            schema = json.loads(body)
            self.assertEqual(schema.get("type"), "object")
            count += 1
        self.assertGreaterEqual(count, 12)


if __name__ == "__main__":
    unittest.main()
