"""Regression checks for scope, replay and integrity of the Windows approval path."""
import json
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import windows_approval as windows
from ledger import canonical, digest, now, uid


class WindowsApproval(unittest.TestCase):
    def test_grant_is_per_snapshot_action_and_channel(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp)
            requests=root/"requests"; requests.mkdir()
            grants=root/"grants"; grants.mkdir()
            life=SimpleNamespace(policy={"windows_admin":{"projects":["server"],"actions":["review","build","publish"],
                                                          "channels":["ecs"]}})
            body={"project":"server","draft":{"version":"0.0.1-beta1","channels":["ecs"]}}
            msg={"project":"server","action":"build","channel":"","nonce":uid(),"expires":now()+200,"snapshot":digest(body)}
            package={"message":msg,"snapshot":body}
            (requests/(msg["nonce"]+".json")).write_text(canonical(package),encoding="utf8")
            with patch.object(windows,"enabled",return_value=True),patch.object(windows,"REQUESTS",requests),patch.object(windows,"GRANTS",grants):
                with self.assertRaises(PermissionError): windows.envelope(life,msg)
                # Only an isolated test directory receives this fixture.
                actor="S-1-5-21-100-101-102-1000"
                (grants/(msg["nonce"]+".json")).write_text(json.dumps({"digest":digest(package),"sid":actor}))
                self.assertEqual(windows.envelope(life,msg)["signer"],"windows:"+actor)
                for changes in ({"action":"publish","channel":"ecs"},{"channel":"oss"},{"expires":now()-1},{"nonce":"../fake"}):
                    with self.subTest(changes=changes),self.assertRaises(PermissionError):
                        windows.envelope(life,{**msg,**changes})
                package["snapshot"]["project"]="android"
                (requests/(msg["nonce"]+".json")).write_text(canonical(package),encoding="utf8")
                with self.assertRaises(PermissionError): windows.envelope(life,msg)

    def test_development_checkout_cannot_issue_windows_approvals(self):
        with tempfile.TemporaryDirectory() as temp:
            life=SimpleNamespace(state=Path(temp),policy={"windows_admin":{"projects":["server"]}})
            self.assertFalse(windows.enabled(life,"server"))
            with self.assertRaises(PermissionError): windows.prepare(life,"server","review","")
