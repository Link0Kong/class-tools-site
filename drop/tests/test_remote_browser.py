"""Ephemeral signaling authorization and expiry. No production account or network."""
from pathlib import Path
import importlib.util
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("qa_remote_signaling", Path(__file__).resolve().parents[2] / "deploy" / "drop_app.py")
app = importlib.util.module_from_spec(spec)
spec.loader.exec_module(app)


class RemoteSignalingTests(unittest.TestCase):
    def setUp(self):
        self.now = 1000
        self.directory = app.RemoteDirectory(lambda: self.now)
        self.sid = "qa-owner"
        self.host = self.call("register", name="测试电脑", files=True, network="浏览器估计")
        self.device = self.host["id"]

    def call(self, action, sid=None, **body):
        return self.directory.call(sid or self.sid, action, body)

    def denied(self, status, action, **kwargs):
        with self.assertRaises(app.HttpError) as ctx:
            self.call(action, **kwargs)
        self.assertEqual(ctx.exception.status, status)

    def test_owner_and_separate_host_peer_authority(self):
        self.assertEqual(self.call("list", sid="other")["devices"], [])
        for action in ("status", "ice", "poll", "offer", "stop"):
            self.denied(404, action, sid="other", device=self.device, key=self.host["key"])
        self.denied(403, "offer", device=self.device, kind="screen", sdp="v=0")
        offer = self.call("offer", device=self.device, kind="files", sdp="v=0\r\n")
        host = dict(device=self.device, key=self.host["key"])
        peer = dict(device=self.device, **offer)
        self.denied(403, "poll", **peer)
        self.denied(403, "answer", **peer)
        self.denied(403, "receive", peer=peer["peer"], **host)
        self.assertEqual(self.call("poll", **host)["offers"][0]["peer"], offer["peer"])
        self.call("answer", peer=offer["peer"], sdp="v=0\r\nanswer", **host)
        self.assertEqual(self.call("receive", **peer)["sdp"], "v=0\r\nanswer")
        self.assertEqual(self.call("poll", **host)["offers"], [])
        self.call("close", **peer)
        self.denied(410, "receive", **peer)
        self.call("stop", **host)
        self.assertEqual(self.call("list")["devices"], [])

    def test_expiry_offline_sample_and_retirement(self):
        self.now += self.directory.lease
        self.assertEqual(self.call("list")["devices"][0]["availability"], "offline")
        self.assertEqual(self.call("status", device=self.device)["sample"]["sampledAt"], 1000000)
        self.denied(410, "poll", device=self.device, key=self.host["key"])
        self.now += self.directory.history
        self.assertEqual(self.call("list")["devices"], [])

    def test_screen_denial_and_invalid_oversized_offer(self):
        h = self.call("register", name="仅屏幕", screen=True, write=True)
        self.assertEqual(self.call("list")["devices"][1]["permissions"], ["status.read", "screen.view"])
        self.denied(400, "offer", device=h["id"], kind="screen", sdp="v=0" + "a"*32000)
        reply = self.call("offer", device=h["id"], kind="screen", sdp="v=0")
        self.call("answer", device=h["id"], peer=reply["peer"], key=h["key"], deny=True)
        self.assertEqual(self.call("receive", device=h["id"], **reply)["state"], "denied")

    def test_ice_uses_configured_infrastructure_and_expiring_credentials(self):
        with patch.dict(app.os.environ, {"DROP_REMOTE_STUN_URL":"", "DROP_REMOTE_TURN_URL":"", "DROP_REMOTE_TURN_SECRET":""}):
            self.assertEqual(app._remote_ice(), [])
        with patch.dict(app.os.environ, {"DROP_REMOTE_STUN_URL":"stun:example.invalid", "DROP_REMOTE_TURN_URL":"turns:example.invalid", "DROP_REMOTE_TURN_SECRET":"fixture-only"}):
            servers = app._remote_ice()
            self.assertEqual(len(servers), 2)
            self.assertNotEqual(servers[1]["credential"], "fixture-only")
            self.assertGreater(int(servers[1]["username"].split(":")[0]), app.time.time())
