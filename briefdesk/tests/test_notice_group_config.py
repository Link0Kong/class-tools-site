from pathlib import Path
import sys
import unittest
from unittest.mock import Mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from notice_group_config import read_or_seed


class NoticeGroupConfigTest(unittest.TestCase):
    def setUp(self):
        self.seed = {"rev": 0, "groups": [{"gid": "fixture-room"}]}
        self.owner = {"rev": 3, "groups": []}

    def read(self, request, seed=None, write=True):
        return read_or_seed(request, lambda: self.seed if seed is None else seed, lambda: "fixture-time", write=write)

    def test_confirmed_empty_configuration_is_preserved(self):
        request = Mock(return_value=(200, [{"value": self.owner}]))
        self.assertEqual(self.read(request), self.owner)
        self.assertEqual(request.call_count, 1)

    def test_empty_seed_and_preview_make_no_write(self):
        request = Mock(return_value=(200, []))
        with self.assertRaises(ValueError):
            self.read(request, {"groups": []})
        self.assertEqual(self.read(request, write=False), self.seed)
        self.assertTrue(all(len(call.args) == 1 for call in request.call_args_list))

    def test_first_writer_and_concurrent_editor(self):
        for status, confirmed in ((201, self.seed), (409, self.owner)):
            with self.subTest(status=status):
                request = Mock(side_effect=[(200, []), (status, None), (200, [{"value": confirmed}])])
                self.assertEqual(self.read(request), confirmed)
                self.assertEqual([args.args[-1] for args in request.call_args_list if len(args.args) > 1], ["POST"])

    def test_failed_write_or_readback_does_not_supply_a_local_replacement(self):
        for replies in ([(200, []), (503, None)], [(200, []), (201, None), (200, [])],
                        [(200, None)], [(200, [{"value": {}}])]):
            with self.subTest(replies=replies), self.assertRaises((RuntimeError, ValueError)):
                self.read(Mock(side_effect=replies))
