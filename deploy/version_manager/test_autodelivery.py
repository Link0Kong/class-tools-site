"""Exercise the automatic release path with disposable Git, SQLite and fake channels."""
import unittest
from unittest.mock import patch
import autodelivery
import test_release
from ledger import now


class Automatic(unittest.TestCase):
    def setUp(self):
        self.fixture=test_release.Acceptance()
        self.fixture.setUp()
        self.addCleanup(self.fixture.doCleanups)
        f=self.fixture
        self.life=f.manager.life
        self.life.policy["auto_delivery"]={"id":"fixture-approval","projects":{"server":["one","two"],"android":["one"]}}
        f.commit("change","server")
        entry=f.entries("server")[0]
        self.entry=entry["id"]
        f.req("register",{"id":self.entry,"revision":entry["revision"],"fields":{"test_status":"passed",
              "evidence":"fixture regression","disposition":"pending","public":True,"user_visible":True,"public_text":"更新"}},"server")

    def advance(self):
        self.assertTrue(autodelivery.tick(self.life,"server"))

    def test_source_cutoff_and_duplicate_relay(self):
        f=self.fixture
        self.life.policy["auto_delivery"]["start_heads"]={"src":f.git("rev-parse","HEAD")}
        self.assertFalse(autodelivery.tick(self.life,"server"))
        request={"schema_version":1,"action":"register","project":"server","request_id":"new-entry",
                 "data":{"id":"author-entry","fields":{"title":"关联修复","test_status":"passed","evidence":"fixture"},
                         "links":[{"repo":"src","sha":f.git("rev-parse","HEAD")}]}}
        for _ in range(2): f.req("enqueue_delivery",{"request":request},"server")
        from delivery_inputs import receive
        receive(f.manager,"server")
        row=f.db.execute("SELECT state FROM delivery_inbox").fetchall()
        self.assertEqual([r[0] for r in row],["done"])
        self.assertFalse(autodelivery.tick(self.life,"server"))

    def test_automatic_freeze_build_and_two_independent_channels(self):
        f=self.fixture
        self.advance(); self.advance()
        self.life.run_one()
        self.advance(); self.life.run_one()
        self.assertEqual(len(f.req("history",key="server")),1)
        self.advance(); self.life.run_one()
        self.assertEqual(len(f.req("history",key="server")),2)
        self.assertFalse(autodelivery.tick(self.life,"server"))
        self.assertEqual(f.req("jobs",key="server")[0]["state"],"done")

    def test_android_and_held_entries_never_auto_publish(self):
        self.assertFalse(autodelivery.channels(self.life,"android"))
        self.life.policy["auto_delivery"]["held_entries"]={"server":[self.entry]}
        self.assertFalse(autodelivery.tick(self.life,"server"))
        self.assertFalse(self.life.active("server"))
        self.assertFalse(self.fixture.req("jobs",key="server"))
        msg={"action":"review","project":"server"}
        with self.assertRaises(PermissionError):
            self.fixture.req("authorize",{"message":msg,"signer":autodelivery.ACTOR,"signature":"fake"},"server")

    def test_policy_change_stops_queued_build_and_manual_jobs_are_not_adopted(self):
        self.advance(); self.advance()
        self.life.policy["auto_delivery"]["id"]="replacement"
        self.life.run_one()
        self.assertEqual(self.fixture.req("jobs",key="server")[0]["state"],"failed")
        self.assertFalse(autodelivery.tick(self.life,"server"))

    def test_waiting_for_platform_only_polls_and_never_reuploads(self):
        self.life.policy["auto_delivery"]["projects"]["server"]=["one"]
        self.advance();self.advance();self.life.run_one()
        self.fixture.adapter.wait_review=True
        self.advance();self.life.run_one()
        self.assertFalse(self.fixture.req("history",key="server"))
        with patch("autodelivery.now",return_value=now()+301):
            # Keep challenge and expiry checks on the same simulated clock.
            with patch("lifecycle.now",return_value=now()+301):
                self.advance()
                self.life.run_one()
        self.assertEqual(len(self.fixture.req("history",key="server")),1)
        jobs=self.fixture.req("jobs",key="server")
        self.assertEqual([j["action"] for j in jobs].count("publish"),1)
