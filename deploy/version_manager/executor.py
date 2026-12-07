"""Optional protected Windows executor. Install and provision under a separate OS identity."""
import hashlib
import hmac
import json
import os
import sqlite3
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from ledger import audit, canonical, db_open, writing
from manager import Manager
from delivery_inputs import PREPARE_LIMIT

INSTALL=Path(r"C:\Program Files\ClassTools Control\Release\deploy\version_manager")
STATE=Path(r"C:\ProgramData\ClassTools Release")
stop=threading.Event()

def serve():
    if os.name!="nt" or Path(__file__).resolve().parent!=INSTALL:
        raise PermissionError("执行器只接受管理员安装的受保护副本")
    import msvcrt
    policy=json.loads((INSTALL/"policy.json").read_text("utf8"))
    projects=json.loads((INSTALL/"projects.json").read_text("utf8"))
    if not policy.get("authority") or not policy.get("clients") or not STATE.is_dir():
        raise ValueError("缺少执行身份、客户端授权或受保护数据目录")
    root=Path(policy["workspace"]).resolve()
    if STATE.is_relative_to(root) or INSTALL.is_relative_to(root):
        raise PermissionError("执行程序和发布账本必须独立于开发工作区")
    lock=(STATE/"worker.lock").open("a+b")
    lock.seek(0)
    msvcrt.locking(lock.fileno(),msvcrt.LK_NBLCK,1)

    def manager():
        return Manager(db_open(STATE),root,STATE,projects,policy)
    def worker():
        from manual_release import tick
        m=manager()
        try:
            with writing(m.db):
                m.life.recover_interrupted()
            while not stop.is_set():
                if m.life.run_one() or tick(m.life):
                    continue
                stop.wait(2)
        finally:
            m.db.close()

    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass
        def send(self,code,obj):
            raw=canonical(obj).encode()
            self.send_response(code)
            self.send_header("Content-Type","application/json; charset=utf-8")
            self.send_header("Cache-Control","no-store")
            self.send_header("Content-Length",str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
        def do_GET(self):
            if self.path!="/v1/public/manifest":
                self.send(404,{"error":"未知接口"})
                return
            m=manager()
            try: self.send(200,m.public_manifest())
            finally: m.db.close()

        def do_POST(self):
            m=manager()
            try:
                auth=self.headers.get("Authorization","")
                value=hashlib.sha256(auth.removeprefix("Bearer ").encode()).hexdigest()
                identity=next((p for p in policy["clients"] if hmac.compare_digest(p["sha256"],value)),None)
                if self.path not in ("/v1/request","/v1/prepare") or not auth.startswith("Bearer ") or not identity:
                    with writing(m.db): audit(m.db,"unknown","denied","",{"reason":"transport"})
                    self.send(403,{"error":"请求鉴权失败"})
                    return
                preparation = self.path=="/v1/prepare"
                if preparation and identity["role"]!="operator":
                    raise PermissionError("源码准备需要桌面操作权限")
                self.connection.settimeout(15)
                size=int(self.headers.get("Content-Length",0))
                if not 0<size<=(PREPARE_LIMIT if preparation else 1048576): raise ValueError("请求长度无效")
                req=json.loads(self.rfile.read(size))
                if preparation and req.get("action")!="channel_preview" and (req.get("action")!="prepare_windows" or
                                    req.get("data",{}).get("operation")!="release"):
                    raise ValueError("源码增量只适用于已接入项目的新发布确认")
                self.send(200,{"result":m.dispatch(req,identity["name"],identity["role"])})
            except sqlite3.OperationalError as exc:
                reason = getattr(exc,"sqlite_errorname","SQLITE_ERROR")
                self.send(503,{"error":"版本账本暂时无法完成操作（"+reason+"）"})
            except PermissionError as exc:
                self.send(403,{"error":str(exc)})
            except Exception as exc:
                self.send(400,{"error":str(exc) if isinstance(exc,(ValueError,KeyError)) else type(exc).__name__})
            finally:
                m.db.close()

    with ThreadingHTTPServer(("127.0.0.1",18763),Handler) as server:
        thread=threading.Thread(target=worker,name="release-executor")
        thread.start()
        try:
            server.serve_forever()
        finally:
            stop.set()
            thread.join()
            lock.close()

if __name__=="__main__":
    serve()
