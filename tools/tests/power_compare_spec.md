# 电费「同期比较」口径 · 规格（v2，2026-11-29）

> 本规格是**五端共同实现口径**：网页 `web/tools/index.html`（`POWER`）、小程序 `mp-class-tools/utils/power.js`、
> 安卓 `PowerCompareLogic.kt`、鸿蒙 `PowerModels.ets`、Windows `PowerPage`。
> 各端实现函数名可不同，但窗口、取数、有效性、文案必须一致；单测按本规格断言。

---

## 0. 背景（2026-11-29 只读复核，线上真实数据）

复核方式：官方测试账号只读拉 `power_history` → 喂给网页 → 页面显示值 vs 独立重算（`_probe/real_compare_probe2.py`）。
公式本身没有算错（页面 +7% / 重算 +7.2%），但存在三个真问题：

1. **徽标与旁边的数字不是同一时段**：tile「近 24h 用电」是**滚动窗口**，徽标是**自然周期**。
   实测 19:49：tile 3.9 度（滚动 24h），昨日同时段滚动 5.04 度 → 按 tile 口径应为 **-22%**；
   徽标写 **+7%**（今日 00:00→现在 2.98 度 vs 昨日同期 2.78 度）。用户按相邻数字复算必然对不上。
2. **30 天档「较上月同期」实际永不出现**：窗口需要“上月 1 日→上月同日”（31–60 天前），而
   `power_history` 只保留 30 天（`HISTORY_KEEP_DAYS=30`）；且 70 天窗口单请求 `limit=2000`
   在 30 分钟采样下是 3360 行 → 只回**最早** 2000 行，当月数据整段丢失。
3. **覆盖判定太松**：旧 `cmpCoverage` 只要求“窗口内首末点跨度 ≥ 窗口 35%”，不看起点。
   实测今天断采 12h（窗口只覆盖 7.5/19.5h）仍判 0.38 覆盖并显示 **-61%**。

---

## 1. 窗口（不变）

| 档位 | 当前周期 cur | 上一周期 prev |
| --- | --- | --- |
| 24h | 今日 00:00 → 现在 | 昨日 00:00 → 昨日同一时刻 |
| 7d | 本周一 00:00 → 现在 | 上周一 00:00 → 上周同一时刻 |
| 30d | 本月 1 日 00:00 → 现在 | 上月 1 日 00:00 → 上月同一日同时刻（月末钳到月末） |

比较取数窗口（`cmpSource`）：24h→7d；7d 实时房→14d、慢频房→30d；30d→70d。

---

## 2. 取数与保留期（新）

1. **历史保留期 30 → 75 天**（`HISTORY_KEEP_DAYS = 75`）：30 天档的上一周期最远需要 61 天前的数据
   （上月天数 + 本月日号 − 1 ≤ 61），30 天保留期下永远取不到。保留 75 天留出余量。
2. **长窗口分片取数**：单请求 `limit=2000`，30 分钟采样 70 天 = 3360 行。取数窗口 > 30 天时按 **30 天切片**
   （每片 ≤1440 行）分别请求 `ts=gte.<片起>&ts=lt.<片止>`，按时间升序拼接，再按半小时刻度去重
   （同刻度保留离刻度最近的采样）。24h/7d 各档窗口 ≤30 天，仍是单请求。
3. 新增数据从第一次同步起累计；**历史缺口不伪造**（不插值、不回填假数据）。

---

## 3. 有效性守卫（新，五端一致）

比较必须同时满足以下条件，否则**不显示百分比**：

| 项 | 规则 |
| --- | --- |
| 最短窗口 | 24h ≥ 2h；7d ≥ 12h；30d ≥ 48h（窗口太短不硬比） |
| 采样点 | 两侧窗口各 ≥ 2 个采样 |
| 断档容忍 | `gapTol = max(1h, 3 × 中位采样间隔)`（中位数取该档**整个取数窗口**） |
| 起点/终点 | 首点距窗口起点 ≤ gapTol；末点距窗口终点 ≤ gapTol |
| 中间断档 | 窗口内相邻采样间隔不得 > gapTol |
| 用电下限 | 本期 `cur.drop ≥ 0.05 度`；上一周期 `prev.drop ≥ 0.10 度` |

说明：

- 慢频房（13/16 号楼日更）中位间隔约 24h → gapTol ≈ 72h，日更点不会被误判为断采；
  实时房中位 30min → gapTol = 1.5h，同步中断 2h 即隐藏。
- 旧口径的 `cmpCoverage`（35% 跨度）**删除**，由上述规则取代。

---

## 4. 展示（新）

徽标必须自带比较基准，格式：

```
今日 2.98 度 · 较昨日同期 +7%
本周 31.1 度 · 较上周同期 +2%
本月 103.5 度 · 较上月同期 +5%
```

- 名词：24h=今日、7d=本周、30d=本月；度数用 2 位小数（网页/小程序）/ 1 位小数（原生端原有格式）。
- 百分比保留原格式（网页 0 位、安卓 1 位），正数带 `+`，涨跌配色不变。
- 基准部分用次要色（弱化），百分比用涨跌色。
- **不能比较时**：显示弱提示「同期数据不足」（Windows 沿用「同期数据不足，暂不比较」），
  不再整行静默消失。取数仍在进行中时不显示提示（避免闪烁）。
- 比较行的 `title`（网页）继续说明两侧时段。

> 为什么不是改成滚动对比：2026-11-11 产品决定为“自然周期同期”，本次不改口径；改为把“比较的是哪一段”
> 写进徽标，消除“3.9 度 vs +7%”的误读。

---

## 5. 各端落点

| 端 | 窗口/守卫 | 取数分片 | 展示 |
| --- | --- | --- | --- |
| 网页 | `POWER.cmpWindowOk/cmpGapTol/naturalCompare` | `POWER.fetchHist` 分片 | `opt2PowerDelta` + `.pw-cmp-basis` |
| 小程序 | `utils/power.js` 同名函数 | `utils/cloud.js powerHistory` | `pages/power` `tilesOf().cmp` |
| 安卓 | `PowerCompareLogic.kt` | `PowerRepository` 70d | `PowerScreen` 比较行 |
| 鸿蒙 | `PowerModels.ets` `compareWindows` | `PowerRepository` 70d | `PowerScreen.ets compareText()` |
| Windows | `PowerPage.xaml.cs` 比较逻辑 | `PowerRepository` 70d | `CompareText` |

---

## 6. 测试要求

五端都要覆盖：

1. 正常数据：24h/7d/30d 百分比与独立重算一致（±1）。
2. **30 天档**：只有 30 天历史 → 不显示（不硬凑）；≥75 天历史 → 显示且百分比正确（分片请求 3 次）。
3. **断采**：今日 12:00 前无采样（覆盖 0.38）→ 不显示；提示「同期数据不足」。
4. **短窗口**：00:30 的 24h 档、周一 09:00 的 7d 档 → 不显示。
5. **文案**：徽标含「今日/本周/本月 + 度数 + · + 较 X 同期 ±N%」。
6. 慢频房（日更）仍能显示 7d 比较（gapTol 自适应）。

---

## 7. 落地与验收（2026-11-29）

| 端 | 落点 | 验证 |
| --- | --- | --- |
| 网页 | `tools/index.html`：`PW_CMP_*`、`fetchHist`（分片）、`cmpGapTol`/`cmpWindowOk`/`naturalCompare`/`cmpHint`、`opt2PowerDelta` | `v2_power_trend_compare_check` **51/51**；`v2_power_cadence_check` **84/84**；`v2_power_detail_check` **30/30**；`power_check` 155 项 150 过（5 项为既有 userdata 同步失败，HEAD 基线同） |
| 小程序 | `utils/power.js`、`utils/cloud.js`、`pages/power/*` | `v3_power_diag_tests` **71/0**、`appearance_unit_tests` **14/0**、`unit` **618/0**、`sync_contract_test` **35/0**、`staticcheck.py` exit 0 |
| 安卓 | `PowerCompareLogic.kt`、`PowerRepository.kt`、`PowerScreen.kt` | `testDebugUnitTest` **2147/0**（Power 相关 89 例） |
| 鸿蒙 | `PowerModels.ets`（含 `shiftMonth` 月末钳位）、`PowerRepository.ets`、`PowerScreen.ets` | `scripts/test.ps1` **527/0** |
| Windows | `PowerCompare.cs`、`PowerModels.cs`、`PowerRepository.cs`、`PowerPage` | `dotnet test` **205/0**（Power 相关 27 例）；`dotnet build -p:Platform=x64` 0 警告 0 错误 |

- **后端**：`sync_power_cloud.py` 保留期 30 → 75 天；ECS `/opt/class-tools/jobs/power_sync/sync_power_cloud.py` 已单文件上传并 sha256 校验（`d005a76e…`），本地计划任务 `ClassPowerSync` 同一份源码（2026-11-29 21:00 起日志「75 天前采样已清理」）。
- **网页发布**：`index.html` **1,778,434 B · sha256 `b5d8ce34…`** 已上线 OSS+ECS（`sync-index` 后回读 MATCH，gzip 541,775 B）；上线前备份 `tools/_backup/index_online_20261129-2114_prePowerCompare.html`。该文件同时含并行任务（App Links）的未提交改动，且那批改动已在线上，因此网页源码本次未单独提交，避免把其他任务带进提交。
- **线上数据现状**：`power_history` 最早采样 2026-11-05 22:45（建表），30 天档的“上月”要等 12 月整月数据积累；预计 **2027-01 起** 才能显示「较上月同期」，在此之前 30 天档如实显示「同期数据不足」（数据积累的真实状态，不是故障）。
