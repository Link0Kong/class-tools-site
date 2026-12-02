"""Developer command entry points never have production signing or channel authority."""
import json
import os
import sys
import time
from pathlib import Path


def deny(operation):
    root = Path(__file__).resolve().parents[2]
    project = "server"
    if operation.startswith("android"):
        project = "android"
    elif operation.startswith("showcase"):
        project = "showcase"
    elif operation in {"sync_tools", "sync_legal", "ecs_site"}:
        project = "web"
    try:
        sys.path.insert(0, str(Path(__file__).resolve().parent / "version_manager"))
        from ledger import audit, db_open, writing
        db = db_open(root / "briefdesk/data/service-console/version-management")
        try:
            with writing(db):
                audit(db, "legacy-cli", "denied", project, {"operation": operation, "pid": os.getpid()})
        finally:
            db.close()
    except Exception:
        # A detached checkout can still deny the operation if the workspace ledger is offline.
        try:
            directory = Path.home() / "AppData/Local/ClassTools/ServiceConsole"
            directory.mkdir(parents=True, exist_ok=True)
            with (directory / "release-denials.jsonl").open("a", encoding="utf8") as stream:
                print(json.dumps({"at": int(time.time()), "operation": operation, "result": "denied"}), file=stream)
        except OSError:
            pass
    raise SystemExit("发布门禁拒绝 " + operation + "。请从控制端版本管理提交独立授权。")
