"""Exercise the real pending card registration with disposable authorities and a loopback service."""
import argparse
import base64
import json
import os
import sqlite3
import subprocess
import sys
import tempfile
import urllib.request
from contextlib import closing
from pathlib import Path
from unittest.mock import patch
from zipfile import ZipFile

from adapters import file_hash
from card_evidence import BASE, ENTRY, FILES, HEAD, SOURCE_ONLY
from ledger import canonical, db_open, digest, uid
from manager import Manager
from sources import git

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
CHILD = """
import json,sys
from pathlib import Path
live,state=map(Path,sys.argv[1:])
sys.path.insert(0,str(live))
import home_context_app as app
from hashlib import sha256
raw=(live/'release.json').read_bytes()
files=json.loads(raw)['files']
assert all(sha256((live/k).read_bytes()).hexdigest()==v for k,v in files.items())
with app.HomeContextServer(('127.0.0.1',0),state/app.BATCH_FILE,None,defaults=live/'card_channel.json') as server:
    print(json.dumps([server.server_port,sha256(raw).hexdigest(),app.REVIEW_VERSION]),flush=True)
    server.serve_forever()
"""

class LocalRuntime:
    def __init__(self, volume, state):
        self.volume,self.state = volume,state
        self.process = None
        self.observations = []
        self.opens = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def stop(self):
        if self.process:
            self.process.kill()
            self.process.communicate(timeout=10)
            self.process = None

    def start(self):
        self.stop()
        ident=(self.volume/"current.id").read_text("ascii").strip()
        live=self.volume/"versions"/ident
        self.process=subprocess.Popen([sys.executable,"-I","-B","-c",CHILD,str(live),str(self.state)],
                                      stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
        import concurrent.futures
        with concurrent.futures.ThreadPoolExecutor(1) as pool:
            try: line=pool.submit(self.process.stdout.readline).result(20)
            except concurrent.futures.TimeoutError:
                self.stop()
                raise ValueError("演练服务启动超时")
        if not line: raise ValueError("演练目录无法启动卡片服务")
        self.port,self.marker,self.version=json.loads(line)

    def endpoint(self, config, request):
        if request["action"]=="reload":
            self.start()
            raise OSError("演练注入：已切换，重载回执丢失")
        for view in ("","?view=channel","?view=library","?view=period"):
            url="http://127.0.0.1:"+str(self.port)+"/home-context/content/v1"+view
            with self.opens.open(url,timeout=15) as response:
                if response.status!=200 or not json.load(response): raise ValueError("卡片回读失败")
        self.observations.append(self.version)
        return {"project":"server","channel":"ecs","marker":self.marker,"healthy":True,
                "evidence":"loopback HTTP 200 x 4 / "+self.version}

def checkout(repo, source, sha, sparse):
    subprocess.run(["git","-c","core.hooksPath=NUL","clone","-q","--template=","--shared","--no-checkout",
                    str(source),str(repo)],check=True)
    git(repo,"sparse-checkout","set","--no-cone",sparse)
    git(repo,"checkout","--detach",sha)

def read_entry():
    dbpath=ROOT/"briefdesk/data/service-console/version-management/versions.sqlite3"
    with closing(sqlite3.connect(dbpath.as_uri()+"?mode=ro",uri=True)) as db:
        row=db.execute("SELECT body FROM entries WHERE project='server' AND id=? AND archived IS NULL",(ENTRY,)).fetchone()
        links=[{"repo":r,"sha":s} for r,s in db.execute("SELECT repo,sha FROM links WHERE entry=?",(ENTRY,))]
    if not row or links!=[{"repo":"web","sha":HEAD}]:
        raise ValueError("找不到对应提交的顶部卡片待发布记录")
    return {"id":ENTRY,"fields":json.loads(row[0]),"links":links}

def qa(folder):
    folder.mkdir()
    with tempfile.TemporaryDirectory() as temp:
        root=Path(temp)
        files=[*FILES,"deploy/tests/test_home_context.py","deploy/tests/replay_home_context.py"]
        for name in files:
            path=root/name
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_bytes(git(ROOT/"web","show",HEAD+":"+name,binary=True))
        subprocess.run([sys.executable,"-I","-B","-m","pytest","-q","-p","no:cacheprovider",
                        str(root/"deploy/tests/test_home_context.py"),"--junitxml",str(folder/"card-tests.xml")],check=True)
        subprocess.run([sys.executable,"-I","-B",str(root/"deploy/tests/replay_home_context.py"),str(root/"output")],check=True)
        (folder/"supply.json").write_bytes((root/"output/supply.json").read_bytes())

def exercise(work, xml, replay):
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
    item=read_entry()
    projects={"server":json.loads((HERE/"projects.json").read_bytes())["server"]}
    bases={s["repo"]:s["start"] for s in projects["server"]["sources"]}
    for repo,base in bases.items():
        checkout(work/repo,ROOT/repo,HEAD if repo=="web" else base,
                 "/deploy/home_context_app.py" if repo=="web" else "/app.json")
    volume=work/"simulated-ecs"
    old=volume/"versions/base"
    old.mkdir(parents=True)
    for name,target in FILES.items():
        if target!="home_context_catalog.jsonl":
            (old/target).write_bytes(git(work/"web","show",BASE+":"+name,binary=True))
    (old/"release.json").write_text(canonical({"files":{p.name:file_hash(p) for p in old.iterdir()}}),encoding="utf8")
    (volume/"current.id").write_text("base",encoding="ascii")
    state=work/"card-state"; state.mkdir()
    runtime=LocalRuntime(volume,state)
    fixture={"path":str(Path(__file__).resolve()),"sha256":file_hash(Path(__file__))}
    config={"files":{"web":list(FILES)},"source_only":{"web":SOURCE_ONLY},
            "card_evidence":{"tested_commit":HEAD,"junit":{"path":str(xml),"sha256":file_hash(xml)},
                             "replay":{"path":str(replay),"sha256":file_hash(replay)}},
            "channels":{"ecs":{"directory":str(volume),"pointer_mode":"file","reload":fixture,"observe":fixture,
                               "routes":{"web/"+name:target for name,target in FILES.items()}}}}
    key=Ed25519PrivateKey.generate()
    policy={"authority":"local-rehearsal-"+uid(),"adapters":{"server":config},
            "baselines":{"server":{"version":"0.0.0","number":0,"heads":bases,"evidence":"isolated fixture",
                                   "channel_markers":{"ecs":file_hash(old/"release.json")}}},
            "keys":{"fixture":{"actions":["review","build","publish","verify_channel"],"projects":["server"],"channels":["ecs"],
                               "public_key":base64.b64encode(key.public_key().public_bytes_raw()).decode()}}}
    with closing(db_open(work/"ledger")) as db:
        manager=Manager(db,work,work/"ledger",projects,policy)
        def call(action,data=None):
            return manager.dispatch({"schema_version":1,"project":"server","action":action,
                                     "request_id":uid(),"data":data or {}},"rehearsal-fixture","operator")
        def decision(action):
            msg=call("challenge",{"operation":action,"channel":"ecs" if action in ("publish","verify_channel") else ""})
            result=call("authorize",{"message":msg,"signer":"fixture","signature":base64.b64encode(key.sign(canonical(msg).encode())).decode()})
            if result["job"]: manager.life.run_one()
            return msg
        call("register",item)
        call("save_draft",{"revision":0,"fields":{"version":"0.0.1-beta1","number":1,"channels":["ecs"],
             "notes":item["fields"]["public_text"],"rollback":"演练保留旧目录及旧数据的备份，核验后恢复。"}})
        report=call("check")
        if report["errors"]: raise ValueError("；".join(report["errors"]))
        try:
            runtime.start()
            with patch("service_channel.endpoint",side_effect=runtime.endpoint):
                review=decision("review")
                assert not manager.life.run_one() and not call("jobs")
                edited=work/"web/deploy/home_context_app.py"
                edited.write_text("# rehearsal change after review",encoding="utf8")
                decision("build")
                artifact=manager.life.artifact(review["snapshot"])
                with ZipFile(work/"ledger/candidates"/artifact["file"]) as z:
                    assert z.read("web/deploy/home_context_app.py")==git(work/"web","show",HEAD+":deploy/home_context_app.py",binary=True)
                assert not call("history") and (volume/"current.id").read_text()=="base"
                decision("publish")
                assert manager.life.active("server")["state"]=="publish_uncertain" and not call("history")
                try: call("challenge",{"operation":"publish","channel":"ecs"})
                except ValueError: pass
                else: raise RuntimeError("丢失回执后不应允许重复写入")
                decision("verify_channel")
                assert len(call("history"))==1 and manager.life.active("server") is None
                assert len(set(runtime.observations))==2
            return {"mode":"local-rehearsal","entry":ENTRY,"commit":HEAD,"snapshot":review["snapshot"],
                    "candidate_sha256":artifact["sha256"],"observed_versions":runtime.observations,
                    "checks":report["snapshot"]["risk_evidence"],"result":"本地四种视图回读通过，切换后丢失回执，经独立回读恢复"}
        finally: runtime.stop()

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output",type=Path,required=True)
    args=parser.parse_args()
    if not __debug__: raise ValueError("演练要求启用断言")
    folder=args.output.resolve()/uid()
    folder.mkdir(parents=True)
    qa(folder/"qa")
    with tempfile.TemporaryDirectory() as temp:
        result=exercise(Path(temp),folder/"qa/card-tests.xml",folder/"qa/supply.json")
    (folder/"result.json").write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf8")
    print("本地演练通过。"+result["result"]+"。\n"+str(folder/"result.json"))

if __name__=="__main__": main()
