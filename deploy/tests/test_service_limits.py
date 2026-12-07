"""deploy/service_limits.py（perf-audit cloud-17，8 个 ECS 服务的 systemd 资源上限）单元测试。

只在本机做字符串/结构断言，不连接 ECS、不写任何部署文件。
"""
import os
import sys
import unittest
from pathlib import Path

DEPLOY = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DEPLOY))

import ecs_health  # noqa: E402
import service_limits  # noqa: E402

ENV_PREFIX = "CLASS_LIMIT_"


class ServiceLimitsTest(unittest.TestCase):
    def setUp(self):
        self._saved = {key: os.environ.pop(key)
                       for key in list(os.environ) if key.startswith(ENV_PREFIX)}

    def tearDown(self):
        for key in list(os.environ):
            if key.startswith(ENV_PREFIX):
                del os.environ[key]
        os.environ.update(self._saved)

    def test_eight_services_match_health_probes(self):
        """8 个服务的 unit 名必须与 ecs_health.SERVICE_PROBES 一致（避免两处漂移）。"""
        self.assertEqual(len(service_limits.SERVICE_LIMITS), 8)
        self.assertEqual(len(service_limits.SERVICE_IDS), 8)
        units = sorted(item[1] for item in service_limits.SERVICE_LIMITS)
        probes = sorted(unit for _sid, unit, _port, _path in ecs_health.SERVICE_PROBES)
        self.assertEqual(units, probes)

    def test_defaults_are_conservative(self):
        drop = service_limits.resolve_limits("drop")
        self.assertEqual(drop, {"memory_max": "512M", "cpu_quota": "80%",
                                "timeout_stop_sec": 15, "tasks_max": None})
        map_limits = service_limits.resolve_limits("map")
        self.assertEqual(map_limits["memory_max"], "128M")
        self.assertEqual(map_limits["cpu_quota"], "25%")
        home = service_limits.resolve_limits("home-context")
        self.assertEqual(home["memory_max"], "512M")

    def test_env_override_service_beats_global(self):
        os.environ["CLASS_LIMIT_MEMORY_MAX"] = "1G"
        os.environ["CLASS_LIMIT_DROP_MEMORY_MAX"] = "768M"
        self.assertEqual(service_limits.resolve_limits("drop")["memory_max"], "768M")
        self.assertEqual(service_limits.resolve_limits("map")["memory_max"], "1G")
        os.environ["CLASS_LIMIT_DROP_CPU_QUOTA"] = "100%"
        os.environ["CLASS_LIMIT_DROP_TIMEOUT_STOP_SEC"] = "20"
        drop = service_limits.resolve_limits("drop")
        self.assertEqual(drop["cpu_quota"], "100%")
        self.assertEqual(drop["timeout_stop_sec"], 20)

    def test_explicit_override_beats_env(self):
        os.environ["CLASS_LIMIT_DROP_MEMORY_MAX"] = "768M"
        limits = service_limits.resolve_limits("drop", memory_max="640M")
        self.assertEqual(limits["memory_max"], "640M")

    def test_tasks_max_optional(self):
        self.assertIsNone(service_limits.resolve_limits("att")["tasks_max"])
        os.environ["CLASS_LIMIT_ATT_TASKS_MAX"] = "64"
        self.assertEqual(service_limits.resolve_limits("att")["tasks_max"], 64)
        lines = service_limits.limits_lines("att")
        self.assertIn("TasksMax=64", lines)

    def test_invalid_values_rejected(self):
        for bad in ("512", "12X", "0%", "200%"):
            with self.assertRaises(ValueError):
                service_limits.normalize_memory(bad)
        with self.assertRaises(ValueError):
            service_limits.normalize_cpu_quota("1.5")
        with self.assertRaises(ValueError):
            service_limits.normalize_timeout_stop(0)
        with self.assertRaises(ValueError):
            service_limits.resolve_limits("unknown-service")

    def test_inject_block_is_idempotent_and_in_service_section(self):
        unit = ("[Unit]\nDescription=x\n\n[Service]\nType=simple\nRestart=always\n"
                "\n[Install]\nWantedBy=multi-user.target\n")
        once = service_limits.inject_limits(unit, "drop")
        twice = service_limits.inject_limits(once, "drop")
        self.assertEqual(once, twice, "重复注入必须得到同一内容")
        self.assertEqual(once.count("cloud-17 resource limits"), 2)
        service_at = once.index("[Service]")
        memory_at = once.index("MemoryMax=512M")
        install_at = once.index("[Install]")
        self.assertLess(service_at, memory_at)
        self.assertLess(memory_at, install_at)
        self.assertIn("CPUQuota=80%", once)
        self.assertIn("TimeoutStopSec=15s", once)

    def test_inject_requires_service_section(self):
        with self.assertRaises(ValueError):
            service_limits.inject_limits("[Unit]\nDescription=x\n", "drop")

    def test_render_all_and_dropin(self):
        render = service_limits.format_render("all")
        self.assertEqual(render.count("# >>> cloud-17 resource limits"), 8)
        dropin = service_limits.format_render("board", "dropin")
        self.assertTrue(dropin.startswith("### board"))
        self.assertIn("/etc/systemd/system/briefdesk-board.service.d/99-cloud-17-limits.conf", dropin)
        self.assertIn("[Service]", dropin)
        self.assertIn("MemoryMax=512M", dropin)
        self.assertNotIn("# >>> cloud-17", dropin, "drop-in 不需要托管块注释")
        reset = service_limits.format_render("all", "dropin", reset=True)
        self.assertIn("MemoryMax=infinity", reset)
        self.assertIn("CPUQuota=\n", reset)
        self.assertIn("TimeoutStopSec=90s", reset)

    def test_home_context_static_unit_matches_default_render(self):
        """home-context 的 api.service 静态文件必须与默认注入结果一致（部署时不会意外改内容）。"""
        path = DEPLOY / "home_context" / "class-tools-home-context-api.service"
        raw = path.read_text(encoding="utf-8")
        self.assertEqual(service_limits.inject_limits(raw, "home-context"), raw)

    def test_plan_mentions_rollback_and_is_offline(self):
        text = service_limits.format_plan()
        self.assertIn("cloud-17", text)
        self.assertIn("回滚", text)
        self.assertIn("MemoryMax", text)
        self.assertIn("Python 服务", text)
        # 计划命令不包含任何云助手/网络调用痕迹
        self.assertNotIn("run_script", text)
        self.assertNotIn("import ecs_site", text)


if __name__ == "__main__":
    unittest.main()
