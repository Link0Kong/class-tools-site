"""在新建的临时 PostgreSQL 中验证教务任务，身份与加密函数采用测试替身。"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import os
import base64
import socket
import subprocess
import time
import shutil

import psycopg


class QueryContract(unittest.TestCase):
    def test_owner_lease_expiry_and_throttle(self):
        binary = Path(os.environ["PG_BIN"]) if "PG_BIN" in os.environ else Path(shutil.which("initdb") or "initdb").parent
        with TemporaryDirectory(prefix="jw-sql-") as tmp:
            data = Path(tmp) / "data"
            with socket.socket() as sock:
                sock.bind(("127.0.0.1", 0))
                port = sock.getsockname()[1]
            subprocess.run([str(binary / "initdb"), "-D", str(data), "-U", "postgres", "-A", "trust",
                            "--no-locale", "-E", "UTF8"], check=True, stdout=subprocess.DEVNULL)
            dsn = f"postgresql://postgres@127.0.0.1:{port}/postgres"
            with (Path(tmp) / "server.log").open("wb") as log:
                proc = subprocess.Popen([str(binary / "postgres"), "-D", str(data), "-h", "127.0.0.1", "-p", str(port)],
                                        stdout=log, stderr=log)
                try:
                    for _ in range(100):
                        if proc.poll() is not None:
                            raise RuntimeError("临时数据库启动失败")
                        try:
                            with psycopg.connect(dsn, connect_timeout=1):
                                break
                        except psycopg.OperationalError:
                            time.sleep(.1)
                    self.check(dsn)
                finally:
                    if proc.poll() is None:
                        subprocess.run([str(binary / "pg_ctl"), "-D", str(data), "-m", "fast", "-w", "stop"],
                                       stdout=subprocess.DEVNULL, check=False)
                    proc.wait(timeout=15)

    def check(self, dsn):
        migration = (Path(__file__).resolve().parents[1] / "cloudbase/2026-12-10_jw_query.sql").read_text("utf-8")
        with psycopg.connect(dsn, autocommit=True) as db:
            db.execute("""
                create role anon;
                create function auth_sid() returns text language sql as
                    $$select current_setting('qa.sid',true)$$;
                create function auth_ok() returns boolean language sql as
                    $$select auth_sid() in ('9999000001','9999000002','9999000003')$$;
                create function auth_admin() returns boolean language sql as $$select auth_sid()='9999000003'$$;
                create table agent_keys(id text primary key,pubkey text,seen_at bigint);
                insert into agent_keys values('tt_login','qa',extract(epoch from now())*1000);
                create function dearmor(text) returns bytea language sql as $$select 'qa-key'::bytea$$;
                create function pgp_pub_encrypt(text,bytea) returns bytea language sql as $$select convert_to($1,'UTF8')$$;
            """)
            db.execute(migration)
            db.execute(migration)
            scoped = (Path(__file__).resolve().parents[1] / "cloudbase/2026-12-12_jw_selected.sql").read_text("utf-8")
            db.execute(scoped)
            db.execute(scoped)

            def identity(sid):
                db.execute("set role anon")
                db.execute("select set_config('qa.sid',%s,false)", (sid,))

            def scalar(sql, args=()):
                return db.execute(sql, args).fetchone()[0]

            def start():
                return scalar("select jw_query_start('synthetic')")

            def status(job):
                return scalar("select jw_query_status(%s)", (job,))

            identity("")
            self.assertEqual(start()["reason"], "auth")
            select = "select jw_query_start_selected('synthetic', %s::text[])"
            self.assertEqual(scalar(select, (["exams"],))["reason"], "auth")
            identity("9999000002")
            for bad in [[], None, [None], ["all"], ["grades", "other_url"], ["grades", "rooms"], ["rooms"]]:
                self.assertEqual(scalar(select, (bad,))["reason"], "scope")
            self.assertEqual(scalar(select, (["exams"],))["reason"], "worker")
            self.assertIsNone(scalar("select jw_query_claim_scoped()"))
            identity("9999000003")
            self.assertIsNone(scalar("select jw_query_claim_scoped()"))
            identity("9999000002")
            selected = scalar(select, (["grades", "exams", "grades"],))["job_id"]
            self.assertEqual(start()["reason"], "busy")
            identity("9999000003")
            self.assertIsNone(scalar("select jw_query_claim()"))
            grant = scalar("select jw_query_claim_scoped()")
            self.assertEqual(grant["id"], selected)
            self.assertEqual(grant["scope"], {"sections":["exams", "grades"]})
            lease_id = base64.b64decode(grant["cipher"]).decode().split(":")[0]
            self.assertTrue(scalar("select jw_query_finish(%s,%s,null,'school')", (selected,lease_id)))
            identity("9999000002")
            room = "select jw_query_start_selected('synthetic',array['rooms'],'2026-12-16',%s,%s)"
            self.assertEqual(scalar(room, (6,5))["reason"], "scope")
            self.assertTrue(scalar(room, (5,6))["ok"])
            identity("9999000003")
            self.assertEqual(scalar("select jw_query_claim_scoped()")["scope"],
                             {"sections":["rooms"],"day":"2026-12-16","first":5,"last":6})
            identity("9999000001")
            job = start()["job_id"]
            self.assertEqual(start(), {"ok": False, "reason": "busy"})
            self.assertEqual(status(job)["status"], "pending")
            with self.assertRaises(psycopg.errors.InsufficientPrivilege):
                db.execute("select * from private.jw_query_jobs")
            self.assertIsNone(scalar("select jw_query_claim()"))

            def claim(_):
                with psycopg.connect(dsn, autocommit=True) as other:
                    other.execute("set role anon")
                    other.execute("select set_config('qa.sid','9999000003',false)")
                    return other.execute("select jw_query_claim()").fetchone()[0]

            with ThreadPoolExecutor(2) as pool:
                leases = [v for v in pool.map(claim, range(2)) if v]
            self.assertEqual(len(leases), 1)
            lease = leases[0]
            self.assertEqual(lease["sid"], "9999000001")
            self.assertNotIn("result", lease)
            self.assertNotIn("lease", lease)
            receipt, password = base64.b64decode(lease["cipher"]).decode("utf-8").split(":", 1)
            self.assertEqual(password, "synthetic")
            finish = "select jw_query_finish(%s,%s,%s::jsonb,'')"
            args = (job, receipt, '{"version":1,"sections":[]}')
            self.assertFalse(scalar(finish, args))
            identity("9999000003")
            self.assertFalse(status(job)["ok"])
            self.assertFalse(scalar(finish, (job, "00000000-0000-0000-0000-000000000001", args[2])))
            self.assertTrue(scalar(finish, args))
            self.assertFalse(scalar(finish, args))
            identity("9999000002")
            self.assertFalse(status(job)["ok"])
            identity("9999000001")
            self.assertEqual(status(job)["result"]["version"], 1)

            db.execute("reset role")
            db.execute("update private.jw_query_jobs set expires_at=now()-interval '1 second' where id=%s", (job,))
            identity("9999000001")
            self.assertEqual(status(job)["reason"], "expired")
            identity("9999000003")
            self.assertIsNone(scalar("select jw_query_claim()"))
            db.execute("reset role")
            self.assertTrue(scalar("select result is null and cipher is null and lease is null from private.jw_query_jobs where id=%s", (job,)))
            db.execute("insert into private.jw_query_jobs(sid,state) select '9999000001','done' from generate_series(1,2)")
            identity("9999000001")
            self.assertEqual(start()["reason"], "rate")


if __name__ == "__main__":
    unittest.main()
