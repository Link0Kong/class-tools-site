"""Attended Win32 window signaling, leases and ordered bounded input. No production network."""
import base64
import struct
import unittest
from test_remote_browser import app


class WindowsProtocolTests(unittest.TestCase):
    def setUp(self):
        self.now=2000
        self.server=app.RemoteDirectory(lambda:self.now)
        self.sid="fixture-owner"
        self.h=self.call("register",source="windows-window",name="测试 Windows",screen=True,input=True)
        self.host=dict(device=self.h["id"], key=self.h["key"])
        self.peer=self.call("window/open",device=self.h["id"],mode="view",client="windows")
        self.client=dict(device=self.h["id"],**self.peer)
        self.admin=dict(**self.host,peer=self.peer["peer"])

    def call(self,action,sid=None,**body):
        return self.server.call(sid or self.sid,action,body)

    def fault(self,code,action,**body):
        with self.assertRaises(app.HttpError) as error: self.call(action,**body)
        self.assertEqual(error.exception.status,code)

    def grant(self):
        row=self.call("poll",**self.host)["window"]
        return self.call("window/decide",**self.admin,challenge=row["challenge"],allow=True)

    def frame(self,w=90,h=55):
        # A minimal JPEG marker prefix exercises the gate. The integration test decodes real JPEGs.
        raw=b"\xff\xd8\xff\xc0"+struct.pack(">HBHH",11,8,h,w)+b"\x01\x01\x11\x00\xff\xd9"
        return self.call("window/pump",**self.admin,ack=0,width=w,height=h,jpeg=base64.b64encode(raw).decode())

    def test_scoped_per_role_consent(self):
        self.assertEqual(self.call("capabilities")["windowVersion"],1)
        self.assertEqual(len(self.call("list",sid="another-fixture")["devices"]),0)
        self.fault(404,"window/watch",sid="another-fixture",**self.client,after=0)
        self.fault(403,"window/decide",**self.client,allow=True,challenge="guess")
        self.fault(403,"window/watch",**self.admin,after=0)
        self.fault(409,"window/open",device=self.h["id"],mode="view")
        self.fault(409,"window/pump",**self.admin,ack=0)
        self.assertNotIn("jpeg",self.call("window/watch",**self.client,after=0))
        self.fault(400,"offer",device=self.h["id"],kind="files",sdp="v=0")

    def test_view_upgrade_downgrade_and_stale_approval(self):
        self.grant();self.frame()
        self.fault(403,"window/input",**self.client,geometry=1,batch=1,events=[{"type":"text","text":"x"}])
        a=self.call("window/mode",**self.client,mode="control")
        self.call("window/mode",**self.client,mode="view")
        self.fault(409,"window/decide",**self.admin,challenge=a["challenge"],allow=True)
        self.call("window/mode",**self.client,mode="control");self.grant()
        self.call("window/input",**self.client,geometry=1,batch=1,events=[{"type":"text","text":"中文"}])
        self.call("window/mode",**self.client,mode="view")
        self.assertEqual([e["event"]["type"] for e in self.call("window/pump",**self.admin,ack=0)["events"]],["release"])
        self.call("window/end-host",**self.admin)
        self.fault(410,"window/watch",**self.client,after=0)

    def test_duplicate_gap_resize_and_releases(self):
        self.grant(); self.frame()
        self.call("window/mode",**self.client,mode="control");self.grant()
        body=dict(**self.client,geometry=1,batch=1,events=[{"type":"text","text":"中文"},{"type":"release"}])
        self.call("window/input",**body); self.call("window/input",**body)
        self.fault(409,"window/input",**{**body,"events":[{"type":"text","text":"替换"}]})
        events=self.call("window/pump",**self.admin,ack=0)["events"]
        self.assertEqual([e["event"]["type"] for e in events],["release","text","release"])
        self.assertEqual(self.call("window/pump",**self.admin,ack=events[-1]["id"])["events"],[])
        self.fault(409,"window/input",**{**body,"batch":3})
        self.frame(101,66)
        self.fault(409,"window/input",**{**body,"batch":2})
        self.assertEqual(self.call("window/watch",**self.client,after=1)["geometry"],2)

    def test_lease_expiry_and_frame_gate(self):
        self.grant()
        self.fault(400,"window/pump",**self.admin,ack=0,width=10,height=10,jpeg="/9j/invalid")
        self.frame()
        self.assertNotIn("jpeg",self.call("window/watch",**self.client,after=1))
        self.now+=13
        self.fault(410,"window/watch",**self.client,after=0)
        self.assertIsNone(self.server.hosts[self.h["id"]]["window"])

    def test_payload_validation_is_atomic(self):
        self.grant();self.frame();self.call("window/mode",**self.client,mode="control");self.grant()
        body=dict(**self.client,batch=1,geometry=1)
        for event in [{"type":"key","code":"MetaLeft","action":"down"},{"type":"pointer","action":"move","button":0,"x":1.5,"y":0},
                      {"type":"text","text":"a"*513},{"type":"text","text":"\x00"},{"type":"wheel","dx":float("nan"),"dy":0,"x":0,"y":0}]:
            self.fault(400,"window/input",**body,events=[{"type":"text","text":"discard"},event])
        self.assertFalse(any(e["event"].get("text") for e in self.call("window/pump",**self.admin,ack=0)["events"]))

    def test_sampling_time_is_independent_of_heartbeat(self):
        self.call("poll",**self.host,sample={"cpuPercent":0,"diskFreeBytes":12,"network":"以太网已连接","unused":"ignored"})
        sample=self.call("status",device=self.h["id"])["sample"]
        self.assertEqual(sample,{"cpuPercent":0,"diskFreeBytes":12,"network":"以太网已连接","sampledAt":2000000})
        self.now+=10
        self.call("poll",**self.host,sample={"cpuPercent":110})
        self.now+=91
        self.assertEqual(self.call("list")["devices"][0]["availability"],"offline")
        self.assertEqual(self.call("status",device=self.h["id"])["sample"],sample)

    def test_old_input_does_not_replay_after_host_stall(self):
        self.grant();self.frame();self.call("window/mode",**self.client,mode="control");self.grant()
        self.call("window/input",**self.client,batch=1,geometry=1,events=[{"type":"text","text":"过期输入"}])
        self.now += 3
        events=self.call("window/pump",**self.admin,ack=0)["events"]
        self.assertEqual([e["event"] for e in events],[{"type":"release"}])

    def test_folder_pair_uses_both_roles_and_preserves_the_window(self):
        self.fault(403,"folder-code",**self.client)
        code=self.call("folder-code",**self.host)["code"]
        share=dict(name="授权目录",files=True,write=True,folderCode=code)
        self.fault(403,"register",sid="another-account",**share)
        self.fault(400,"register",screen=True,**share)
        folder=self.call("register",**share)
        self.fault(403,"register",**share)
        self.fault(409,"folder-code",**self.host)
        row,=self.call("list")["devices"]
        self.assertEqual((row["id"],row["fileDevice"]),(self.h["id"],folder["id"]))
        self.assertIn("files.write",row["permissions"])
        self.call("stop",device=folder["id"],key=folder["key"])
        self.assertNotIn("fileDevice",self.call("list")["devices"][0])
        self.assertEqual(self.call("window/watch",**self.client,after=0)["peer"],self.peer["peer"])
        code=self.call("folder-code",**self.host)["code"]
        folder=self.call("register",**{**share,"folderCode":code})
        self.call("stop",**self.host)
        self.fault(404,"poll",device=folder["id"],key=folder["key"])

    def test_folder_code_rotation_and_expiry(self):
        old=self.call("folder-code",**self.host)["code"]
        latest=self.call("folder-code",**self.host)["code"]
        self.fault(403,"register",name="文件",files=True,folderCode=old)
        for _ in range(6):
            self.now+=51;self.call("poll",**self.host)
        self.fault(403,"register",name="文件",files=True,folderCode=latest)

    def test_browser_and_read_only_native_grants(self):
        browser=self.call("register",name="浏览器",screen=True,input=True)
        self.fault(403,"window/open",device=browser["id"],mode="control")
        h=self.call("register",source="windows-window",name="只读电脑",screen=True,input=False)
        self.fault(403,"window/open",device=h["id"],mode="control")
        self.assertEqual(self.call("list")["devices"][-1]["permissions"],["status.read","screen.view"])
