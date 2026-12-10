import copy
import json
import sys
import unittest
from pathlib import Path

DEPLOY = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DEPLOY))
from knowledge.protocol import Problem, validate_document
from knowledge.signals import expression_reads
from knowledge.exchange import prepare_exchange

CASES = json.loads((DEPLOY.parent / "tools/tests/kmd-signal-cases.json").read_text("utf8"))


def document(block):
    return {"protocolVersion": 1, "id": "sample", "title": "运动", "blocks": [block]}


class SignalTests(unittest.TestCase):
    def test_order_and_course_compatibility(self):
        block = copy.deepcopy(CASES["block"])
        validate_document(document(block))
        block["props"]["derived"] = dict(reversed(block["props"]["derived"].items()))
        validate_document(document(block))
        for lesson in (DEPLOY.parent / "docs/knowledge-studio/lessons").glob("*.json"):
            with self.subTest(lesson=lesson.stem):
                source = json.loads(lesson.read_text("utf8"))
                normalized, _ = prepare_exchange(source, source["id"])
                validate_document(normalized)

    def test_diagnostics_match_reader(self):
        for case in CASES["invalid"]:
            with self.subTest(case=case):
                block = copy.deepcopy(CASES["block"])
                if "derived" in case:
                    block["props"]["derived"] = case["derived"]
                else:
                    block["props"]["outputs"][0]["expr"] = case["expr"]
                with self.assertRaises(Problem) as error:
                    validate_document(document(block))
                self.assertEqual(error.exception.status, 422)
                self.assertEqual(error.exception.detail["diagnostic"], case["code"])
                self.assertTrue(error.exception.detail["field"].startswith("blocks[0].props."))

    def test_only_declared_identifiers_are_reads(self):
        self.assertEqual(expression_reads("v > 0 ? max(1e2,t) : 'v和t'"), {"v","t"})
        self.assertEqual(expression_reads("true && (sin)(0) >= .5"), set())
        self.assertEqual(expression_reads("a**-2 ^ +b"), {"a","b"})
        self.assertEqual(expression_reads("(max?.(v t));"), {"v","t"})
        for src in ["1+"*40+"1", "v"*513, "a()", "sin(v,)"]:
            with self.subTest(src=src), self.assertRaises(ValueError):
                expression_reads(src)


if __name__ == "__main__":
    unittest.main()
