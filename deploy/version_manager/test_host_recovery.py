"""Offline Windows host reconnection checks. Only operate on generated fixture files."""
import hashlib
import os
import shutil
import sqlite3
import subprocess
import tempfile
import unittest
from pathlib import Path

from ledger import SCHEMA

HERE = Path(__file__).resolve().parent / "windows"
CSC = Path(r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe")


@unittest.skipUnless(os.name == "nt" and CSC.is_file(), "Windows .NET Framework compiler required")
class Recovery(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.work = tempfile.TemporaryDirectory(prefix="ct-host-check-")
        cls.addClassCleanup(cls.work.cleanup)
        folder = Path(cls.work.name)
        shared = [HERE / "HostRecovery.cs", HERE / "RetainedLedger.cs"]
        pin = folder / "Payload.cs"
        pin.write_text('internal class Payload { public const string Hash="fixture"; }', encoding="ascii")
        for name, other in (("Setup", [HERE / "Setup.cs", pin]), ("Upgrade", [HERE / "Upgrade.cs"]),
                            ("Checks", [HERE / "tests/HostRecoveryChecks.cs"])):
            subprocess.run([str(CSC), "/nologo", "/codepage:65001", "/platform:x64",
                            "/target:" + ("exe" if name == "Checks" else "winexe"),
                            "/reference:System.Windows.Forms.dll", "/reference:System.IO.Compression.FileSystem.dll",
                            "/out:" + str(folder / (name + ".exe")), *map(str, shared + other)], check=True)
        cls.exe = folder / "Checks.exe"

    def setUp(self):
        temp = tempfile.TemporaryDirectory(dir=self.work.name)
        self.addCleanup(temp.cleanup)
        self.source = Path(temp.name) / "source"
        self.stage = Path(temp.name) / "stage"
        self.source.mkdir()
        self.stage.mkdir()
        self.db = self.source / "versions.sqlite3"

    def run_check(self, *args, ok=True):
        result = subprocess.run([self.exe, *args], capture_output=True)
        self.assertEqual(0 if ok else 1, result.returncode, result.stderr)

    def populate(self):
        db = sqlite3.connect(self.db)
        db.executescript(SCHEMA + "\nPRAGMA user_version=2;")
        return db

    def test_routes_identity_acl(self):
        self.run_check("gates")

    def test_reparse(self):
        link = self.source.parent / "junction"
        subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-Command",
                        "New-Item -ItemType Junction -Path $env:CT_TEST_LINK -Target $env:CT_TEST_SOURCE | Out-Null"],
                       env={**os.environ, "CT_TEST_LINK": str(link), "CT_TEST_SOURCE": str(self.source)}, check=True)
        self.run_check("reject-link", link)

    def test_wal_commits_and_originals(self):
        seed = self.source.parent / "seed.sqlite3"
        with sqlite3.connect(seed) as db:
            db.executescript("PRAGMA journal_mode=WAL; PRAGMA wal_autocheckpoint=0;")
            db.executescript(SCHEMA + "\nPRAGMA user_version=2;")
            db.execute("PRAGMA wal_checkpoint(TRUNCATE)")
            db.execute("INSERT INTO requests VALUES ('example', 'digest', 'receipt')")
            db.commit()
            for suffix in ("", "-wal", "-shm"):
                shutil.copyfile(str(seed) + suffix, str(self.db) + suffix)
        db.close()

        def hashes():
            return {path.name: hashlib.sha256(path.read_bytes()).hexdigest() for path in self.source.iterdir()}

        before = hashes()
        self.run_check("copy", self.source, self.stage)
        self.assertEqual(before, hashes())
        copy = sqlite3.connect(self.stage / self.db.name)
        try:
            self.assertEqual([("receipt",)], copy.execute("SELECT result FROM requests").fetchall())
        finally:
            copy.close()

    def test_live_writer(self):
        self.populate().close()
        self.run_check("locked", self.source, self.stage)

    def test_damaged_file(self):
        self.db.write_bytes(b"SQLite format 3\0broken")
        self.run_check("copy", self.source, self.stage, ok=False)

    def test_unrelated_sqlite(self):
        with sqlite3.connect(self.db) as db:
            db.executescript("CREATE TABLE other(id); PRAGMA user_version=2;")
        db.close()
        self.run_check("copy", self.source, self.stage, ok=False)

    def test_broken_foreign_key(self):
        db = self.populate()
        db.execute("INSERT INTO links VALUES ('missing', 'demo', 'example')")
        db.commit()
        db.close()
        self.run_check("copy", self.source, self.stage, ok=False)


if __name__ == "__main__":
    unittest.main()
