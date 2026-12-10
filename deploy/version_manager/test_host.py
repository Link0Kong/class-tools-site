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
    def test_upgrade_keeps_pending_snapshots_and_rolls_back_both_copies(self):
        import os
        import sqlite3
        from contextlib import closing
        from windows import upgrade
        with tempfile.TemporaryDirectory() as tmp:
            suite=Path(tmp)/"suite"
            root=suite/"Release"
            stage=root/"updates/check"
            vm=root/"deploy/version_manager"
            desktop=suite/"tools/web/deploy/version_manager"
            for folder in (stage/"modules",stage/"desktop",vm,desktop):
                folder.mkdir(parents=True)
            dbpath=Path(tmp)/"versions.sqlite3"
            with closing(sqlite3.connect(dbpath)) as db:
                db.execute("CREATE TABLE snapshots(state TEXT)")
                db.execute("INSERT INTO snapshots VALUES('awaiting_operator')")
                db.commit()
            old={"console":{"name":"console","channels":["delivery"],"sources":[]}}
            new={"console":{**old["console"],"sources":[{"repo":"service-console","paths":["."]}]}}
            policy={"admin_mirrors":["console"],"windows_admin":{"projects":["console"]}}
            for path,data in ((vm/"projects.json",old),(vm/"policy.json",policy),(stage/"catalog.json",new),
                              (stage/"inputs.json",{"refresh_console_sources":True,"remotes":{"service-console":{}}})):
                path.write_text(json.dumps(data),"utf8")
            (vm/"delivery_inputs.py").write_bytes(b"old host")
            (desktop/"delivery_inputs.py").write_bytes(b"old desktop")
            (stage/"modules/delivery_inputs.py").write_bytes(b"new")
            (stage/"desktop/client.py").write_bytes(b"new client")
            (stage/"ClassTools.Approval.exe").write_bytes(b"fixture")
            with patch.multiple(upgrade,ROOT=root,VM=vm,DB=dbpath), patch.object(upgrade,"service") as service, \
                    patch.object(upgrade,"replace_file",side_effect=os.replace), \
                    patch.object(upgrade,"install_native_console",return_value=False), \
                    patch.object(upgrade.subprocess,"run"), patch.object(upgrade.subprocess,"check_output",return_value=b"STOPPED"), \
                    patch.object(upgrade,"ready",side_effect=OSError("fixture startup failed")):
                with self.assertRaisesRegex(ValueError,"正在交付"):
                    upgrade.install(stage)
                service.assert_not_called()
                with closing(sqlite3.connect(dbpath)) as db:
                    db.execute("UPDATE snapshots SET state='published'")
                    db.commit()
                with self.assertRaisesRegex(OSError,"fixture startup failed"):
                    upgrade.install(stage)
                self.assertEqual((desktop/"delivery_inputs.py").read_bytes(),b"old desktop")
                self.assertEqual((vm/"delivery_inputs.py").read_bytes(),b"old host")
                self.assertEqual(json.loads((vm/"policy.json").read_bytes()),policy)
                self.assertFalse((desktop/"client.py").exists())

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
