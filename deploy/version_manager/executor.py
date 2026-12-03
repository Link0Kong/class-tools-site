"""Optional protected Windows executor. Install and provision under a separate OS identity."""
import hashlib
import hmac
import json
import os
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from ledger import audit, canonical, db_open, writing
from manager import Manager

INSTALL=Path(r"C:\Program Files\ClassTools Release\deploy\version_manager")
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
        from autodelivery import tick
        from delivery_inputs import receive
        m=manager()
        try:
            with writing(m.db):
                m.life.recover_interrupted()
            units=list(projects)
            offset=0
            next_scan=time.monotonic()
            while not stop.is_set():
                if m.life.run_one():
                    continue
                if units and time.monotonic()>=next_scan:
                    key=units[offset % len(units)]
                    receive(m,key)
                    with writing(m.db): m.scan(key)
                    tick(m.life,key)
                    offset+=1
                    next_scan=time.monotonic()+max(1,45//len(units))
                stop.wait(0.5)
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
                if self.path!="/v1/request" or not auth.startswith("Bearer ") or not identity:
                    with writing(m.db): audit(m.db,"unknown","denied","",{"reason":"transport"})
                    self.send(403,{"error":"请求鉴权失败"})
                    return
                self.connection.settimeout(15)
                size=int(self.headers.get("Content-Length",0))
                if not 0<size<=1048576: raise ValueError("请求长度无效")
                req=json.loads(self.rfile.read(size))
                self.send(200,{"result":m.dispatch(req,identity["name"],identity["role"])})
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
