"""deploy/ecs_pg.py 的 PG 可观测性（perf-audit cloud-09）离线测试。

只测 dry-run 输出/生成脚本/provision 参数化，不连接 ECS、不执行任何远端命令。
"""
import ast
import contextlib
import io
import os
import sys
import unittest
from pathlib import Path

DEPLOY = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DEPLOY))

import ecs_pg  # noqa: E402

MIGRATION = DEPLOY / "migration"


def capture(fn, *args, **kwargs):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        code = fn(*args, **kwargs)
    return code, buf.getvalue()


def extract_script(text, end_marker):
    start = text.index("#!/bin/bash")
    return text[start:text.index(end_marker)].rstrip() + "\n"


class PgStatsDryRunTest(unittest.TestCase):
    def test_plan_is_offline_and_actionable(self):
        code, out = capture(ecs_pg.pg_stats_plan)
        self.assertEqual(code, 0)
        self.assertIn("pg_stat_statements.track", out)
        self.assertIn("shared_preload_libraries", out)
        self.assertIn("--apply", out)
        self.assertIn("回滚", out)
        self.assertIn("低峰", out)
        self.assertIn("ECS 操作步骤", out)

    def test_enable_dry_run_prints_resolved_script(self):
        code, out = capture(ecs_pg.pg_stats_enable, apply=False)
        self.assertEqual(code, 0)
        script = extract_script(out, "----- 脚本结束（--apply 才会经云助手执行）-----")
        self.assertTrue(script.startswith("#!/bin/bash"))
        self.assertIn("/etc/postgresql/18/main/conf.d/20-classtools-pg-stats.conf", script)
        # 配置片段由 shell 变量渲染（--apply 时在 ECS 上求出最终值）
        self.assertIn("shared_preload_libraries = '${NEW_PRELOAD}'", script)
        self.assertIn("pg_stat_statements.max = ${STAT_MAX}", script)
        self.assertIn("pg_stat_statements.track = '${STAT_TRACK}'", script)
        self.assertIn("track_io_timing = ${STAT_IO}", script)
        self.assertIn("log_min_duration_statement = ${LOG_MIN_MS}", script)
        # 目标值通过脚本变量传入（默认 all / 5000 / on / 200）
        self.assertIn('STAT_MAX="5000"', script)
        self.assertIn('STAT_TRACK="all"', script)
        self.assertIn('STAT_IO="on"', script)
        self.assertIn('LOG_MIN_MS="200"', script)
        self.assertIn("CREATE EXTENSION IF NOT EXISTS pg_stat_statements", script)
        self.assertIn("PG_STATS_OK", script)
        self.assertIn("postgresql.auto.conf", script)  # 冲突预检
        self.assertIn("回滚", script)
        for marker in ("__PG_MAJOR__", "__STAT_MAX__", "__STAT_TRACK__", "__STAT_IO__",
                       "__LOG_MIN_MS__", "__CONF_FILE__", "__CONF_NAME__", "__STATE_DIR__"):
            self.assertNotIn(marker, script)
        # 默认 dry-run 绝不能出现云助手调用
        self.assertNotIn("run_script", out)

    def test_check_dry_run_prints_readonly_script(self):
        code, out = capture(ecs_pg.pg_stats_check, apply=False)
        self.assertEqual(code, 0)
        script = extract_script(out, "----- 脚本结束 -----")
        self.assertIn("pg_stat_statements", script)
        self.assertIn("PG_STATS_CHECK_OK", script)
        self.assertIn("PG_STATS_CHECK_MISSING", script)
        self.assertNotIn("ALTER SYSTEM", script)
        self.assertNotIn("CREATE EXTENSION", script)

    def test_invalid_options_fail_fast(self):
        for kwargs in ({"track": "bogus"}, {"max_entries": 1},
                       {"track_io_timing": "maybe"}, {"log_min_duration_ms": -1}):
            code, out = capture(ecs_pg.pg_stats_enable, apply=False, **kwargs)
            self.assertEqual(code, 2, kwargs)
            self.assertIn("[x]", out)

    def test_provision_default_keeps_existing_behavior(self):
        script = ecs_pg.build_provision_script()
        self.assertIn("log_min_duration_statement = 1000", script)
        self.assertNotIn("shared_preload_libraries", script)
        self.assertNotIn("CREATE EXTENSION IF NOT EXISTS pg_stat_statements", script)

    def test_provision_enabled_by_switch(self):
        original = ecs_pg.PG_STATS_PROVISION_ENABLED
        ecs_pg.PG_STATS_PROVISION_ENABLED = True
        try:
            script = ecs_pg.build_provision_script()
        finally:
            ecs_pg.PG_STATS_PROVISION_ENABLED = original
        self.assertIn("shared_preload_libraries = 'pg_stat_statements'", script)
        self.assertIn("pg_stat_statements.max = 5000", script)
        self.assertIn("pg_stat_statements.track = 'all'", script)
        self.assertIn("log_min_duration_statement = 200", script)
        self.assertIn("CREATE EXTENSION IF NOT EXISTS pg_stat_statements", script)

    def test_monitor_script_contains_guarded_pg_stats(self):
        script = ecs_pg.MONITOR_SCRIPT
        self.assertIn("pg_stat_statements", script)
        self.assertIn('d["pg_stats"]', script)
        self.assertIn('d["pg_top_queries"]', script)
        self.assertIn("pg_stats=$PGSTATS", script)
        # 内嵌 Python（<<'PY' ... PY）必须可解析
        marker = "<<'PY'\n"
        start = script.index(marker) + len(marker)
        end = script.index("\nPY\n", start)
        ast.parse(script[start:end])


class CloudW2SqlFilesTest(unittest.TestCase):
    """新增 SQL/文档只做内容级断言（不连库、不执行）。"""

    def test_index_migration_is_online_and_reversible(self):
        text = (MIGRATION / "2026-11-30_notices_marks_indexes.sql").read_text(encoding="utf-8")
        self.assertIn("CREATE INDEX CONCURRENTLY IF NOT EXISTS notices_archived_ts_idx", text)
        self.assertIn("ON public.notices (archived, ts DESC)", text)
        self.assertIn("CREATE INDEX CONCURRENTLY IF NOT EXISTS marks_seat_kind_idx", text)
        self.assertIn("ON public.marks (seat, kind)", text)
        self.assertIn("DROP INDEX CONCURRENTLY IF EXISTS public.notices_archived_ts_idx", text)
        self.assertIn("DROP INDEX CONCURRENTLY IF EXISTS public.marks_seat_kind_idx", text)
        self.assertIn("事务外", text)
        self.assertIn("indisvalid", text)
        self.assertIn("低峰", text)
        # CONCURRENTLY 不能包在事务块里：文件不能有裸 begin;
        lowered = "\n".join(line for line in text.lower().splitlines()
                            if not line.strip().startswith("--"))
        self.assertNotIn("begin;", lowered)

    def test_notice_meta_draft_is_marked_draft(self):
        text = (MIGRATION / "2026-11-30_notice_meta_roleset_draft.sql").read_text(encoding="utf-8")
        self.assertIn("DRAFT", text)
        self.assertIn("禁止直接对生产执行", text)
        self.assertIn("CREATE OR REPLACE FUNCTION public.class_notices_meta()", text)
        self.assertIn("v_audiences", text)
        self.assertIn("notice_meta_cache", text)
        self.assertIn("回滚", text)
        self.assertIn("md5(public.class_notices_meta()::text)", text)
        self.assertNotIn("BEGIN;", text)

    def test_set_auth_eval_doc_covers_both_items(self):
        doc = (MIGRATION / "2026-11-30_set_auth_eval.md").read_text(encoding="utf-8")
        self.assertIn("cloud-11", doc)
        self.assertIn("cloud-12", doc)
        self.assertIn("76 条", doc)
        self.assertIn("EXPLAIN", doc)
        self.assertIn("待确认生产", doc)


if __name__ == "__main__":
    unittest.main()
