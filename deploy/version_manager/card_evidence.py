"""Verify the independently prepared migration and compatibility evidence for this card revision."""
import json
from pathlib import Path
from xml.etree import ElementTree
from adapters import file_hash

ENTRY = "home-context-editorial-v3-20261202"
HEAD = "38299012b7e345cd368efce4cb2c0ebc72fa37ec"
BASE = "9533c8989970d4d68af44d97824f43453f09e5cf"
FILES = {"deploy/home_context_app.py":"home_context_app.py",
         "deploy/task_ai_app.py":"task_ai_app.py",
         "deploy/home_context_editorial.py":"home_context_editorial.py",
         "deploy/home_context_catalog.jsonl":"home_context_catalog.jsonl",
         "deploy/home_context/card_channel.json":"card_channel.json",
         "deploy/home_context/class-tools-home-context-daily.service":"class-tools-home-context-daily.service"}
SOURCE_ONLY = ["deploy/ecs_home_context.py","deploy/home_context/README.md","deploy/home_context/install_on_ecs.py",
               *["deploy/home_context/review-20261202/"+n for n in ("FIRST-DAY.md","REPORT.md","SAMPLES.md","review-summary.json")],
               *["deploy/tests/home_context_clients/"+n for n in ("android.ps1","harmony.mjs","prepare.py","reader.kt")],
               "deploy/tests/replay_home_context.py","deploy/tests/test_home_context.py"]
REQUIRED = {"test_channel_contract_and_soft_composition","test_24_hour_cross_midnight_filter_and_legacy_views",
            "test_migrates_published_state_and_preserves_withdrawal_history",
            "test_schema8_uses_actual_legacy_end_and_fails_closed_on_damage","test_compatibility_projection_and_catalog_aliases"}

def checked_file(item):
    path = Path(item["path"])
    if not path.is_absolute() or file_hash(path)!=item["sha256"]:
        raise ValueError("顶部卡片测试证据的摘要不匹配")
    return path

def verify_scope(key, entries, heads, bases, config, root=None):
    evidence = config.get("card_evidence", {})
    target = heads.get("web")
    if root and key=="server" and target and target!=HEAD:
        from sources import git
        git(root/"web","merge-base","--is-ancestor",HEAD,target)
        # Check runtime files, regression fixtures, replay and installer against the tested revision.
        inputs = [*FILES,*(p for p in SOURCE_ONLY if p!="deploy/ecs_home_context.py")]
        if not git(root/"web","diff","--name-only",HEAD,target,"--",*inputs):
            target=HEAD
    if (key!="server" or len(entries)!=1 or entries[0]["id"]!=ENTRY
            or entries[0]["fields"].get("dependencies") or target!=HEAD or bases.get("web")!=BASE
            or entries[0]["links"]!=[{"repo":"web","sha":HEAD}]
            or any(sha!=bases.get(repo) for repo,sha in heads.items() if repo!="web")
            or config.get("files")!={"web":list(FILES)} or evidence.get("tested_commit")!=HEAD):
        raise ValueError("跨端兼容或迁移需要专用验证适配器及对应源码的测试证据")
    try:
        cases = ElementTree.parse(checked_file(evidence["junit"])).findall(".//testcase")
        names = {c.get("name") for c in cases}
        if len(cases)!=17 or len(names)!=17 or not REQUIRED<=names or any(len(c) for c in cases):
            raise ValueError("顶部卡片迁移或兼容用例未全部通过")
        replay=json.loads(checked_file(evidence["replay"]).read_bytes())
        metrics=replay["metrics"]
        if (replay["windows"]!=84 or replay["batches"]!=336 or len(replay["supply"])!=84 or
                any(metrics.get(k,0)!=0 for k in ("degradedWindows","exactReturns","semanticReturns","adjacentWindowShared"))
                or any(s["degraded"] or s["nextCapacityRisk"] for s in replay["supply"])):
            raise ValueError("顶部卡片七日回放未通过")
    except (ElementTree.ParseError,KeyError,TypeError) as exc:
        raise ValueError("顶部卡片验证材料不完整") from exc
    return {"tested_commit":HEAD,"tests":sorted(names),"windows":84,"batches":336,
            "junit":evidence["junit"]["sha256"],"replay":evidence["replay"]["sha256"]}
