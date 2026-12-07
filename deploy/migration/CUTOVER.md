# 切流 Runbook：CloudBase → ECS 自建后端（P4）

> 前置：P0 导出、P1 ECS PG/PostgREST、P2 staging 验证、P3 客户端/管线就绪。
> **本文件由 Lead 执行；任何一步失败按 §7 回滚。**
> **2026-11-30 更新**：CloudBase 回滚档已移除；§4 的 `--to cloudbase` 回滚不再可用。生产恢复用 ECS PostgreSQL 备份 + Caddy 备份目录。
> 关键约束：迁移窗口内 CloudBase 保持在线（回滚依赖它）；测试只用测试账号；数据文件走私有 OSS + 短签名 URL。

> **执行记录（2026-11-28 11:39 CST，已完成）**：快照 `C:\briefdesk\data\cloudbase_migration\cutover-20261128`
> （36 表 / 34,648 行 / 57.4 MiB gzip，`verify_export` PASS）→ `class_tools_cut`（`HASH_OK 36`、`verify OK 36`、
> `smoke` 全 PASS）→ `ecs_cutover.py switch --to selfhosted --confirm`（备份
> `/var/www/tool_backup/20261128-113858/Caddyfile.old`）→ `post_cutover.py apply --confirm` A1–A7 全 PASS
> （18 行健康数据、`prod_mode=selfhosted`）。CloudBase 三个定时触发器已删除、函数本体保留；本机管线
> `CLASS_CB_BASE` 已指向 ECS。回滚见 §4，CloudBase 2026-12-10 到期前有效。

2026-11-29 将 21 条历史手工测试通知在 ECS 和旧版客户端直连的 CloudBase 上归档。用测试身份核验
`class_notices_meta`、轻量签名和旧列表查询都已排除这批记录，其他可见通知内容一致。恢复归档前快照时，
可重跑 [归档 SQL](2026-11-29_archive_notice_fixtures.sql)。SQL 按历史 ID、时间戳和正文指纹匹配。

## 0. 前置检查（切流前一天）

- [ ] staging `/v1/rdb/rest-next/` 合同回归全绿（RPC/RLS/读写/性能），且用测试账号在网页 `?api=next` 真实登录成功。
- [x] 小程序/安卓新版已构建并可在真机/开发工具连 `https://tool.furina.fun/v1/rdb/rest/` 或 staging（**2026-11-23 域名 HTTPS 已就绪**；客户端 REST 档位仍 cloudbase，切流时按 §5 切换）。
- [x] `tool.furina.fun` 备案已通过（闽ICP备2026042939号-2）、DNS 已恢复（A → 121.196.47.2）、ECS HTTPS 已启用并签发 Let's Encrypt 证书（`deploy/ecs_site.py apply`）——**2026-11-23 已完成**。
- [ ] 本机管线环境变量已就绪（`CLASS_CB_BASE` 切换脚本/说明），ECS 云函数替代 timer 已部署但**未启用**。
- [ ] 最新全量导出产物 + `verify_export` 全绿；ECS 备份任务在跑；CloudBase 仍在线。
- [ ] `python deploy\migration\preflight_cutover.py --drift --check-remotes` 无 FAIL（DNS/ICP WARN 为已知门槛）；确认数据漂移表与最新快照。

## 1. 切流窗口（建议 5–10 分钟，低峰；提前在群里通知）

> **推荐用编排命令**（2026-11-18 已演练）：
> `python deploy\migration\cutover_run.py rehearsal --artifact <快照目录> --skip-snapshot`（安全演练）
> `python deploy\migration\cutover_run.py execute --artifact <快照目录> --skip-snapshot --confirm-cutover`（真正切流）
> `python deploy\migration\cutover_run.py rollback --confirm`（回滚）。
> 下面 §1 是等价的手工步骤（编排失败时按手工回退）。

### 1.0 四端发版（切流前先做；这一步本身不改数据）

> **状态（2026-11-28）**：四端源码已切 `selfhosted`——小程序 `5c5053e`（2.1.3 **已发布**）、安卓 `23888f4`
> （vc145/beta62）、鸿蒙 `aa84f24`（1.0.9）、Windows `cc21a4d`（0.1.1）。**P4 已于 2026-11-28 完成**；
> 仍未升级的旧版客户端继续直连 CloudBase，2026-12-10 到期前需完成存量升级。

> 客户端的 REST 地址是**编译常量**，没有远程开关：先发版（`selfhosted` 指向 `https://tool.furina.fun/v1/rdb/rest/`），
> 因为切流前这条路径仍由 Caddy 反代到 CloudBase，**新版在切流前连的还是 CloudBase，零风险**；
> 切流瞬间同一条 URL 指向自建库，新版自动生效。**未升级的旧版**会继续直连 CloudBase，切流后读到旧数据
> （写操作也会落在 CloudBase）→ 观察期结束前尽量让同学升级，这是唯一的数据分叉来源。

| 端 | 开关 | 位置 |
|---|---|---|
| 网页 | 无需发版（同源 `/v1/rdb/rest/*`，Caddy 一切即生效） | — |
| 小程序 | `ACTIVE_REST_PROFILE = 'selfhosted'` | `mp-class-tools/utils/cloud-config.js` |
| 安卓 | `ct.restProfile=selfhosted`（或构建时 `--project-prop`） | `android-class-tools/gradle.properties`（默认值在 `app/build.gradle.kts`） |
| 鸿蒙 | `CloudConfig.REST_BASE` → `https://tool.furina.fun/v1/rdb/rest/` | `harmony-class-tools/entry/src/main/ets/config/CloudConfig.ets` |
| Windows | `ApiConfig.BaseUrl` | `windows-class-tools/src/ClassTools.Data/ApiConfig.cs` |

- 四端都构建/上传完成后，再进入下面第 1 步（冻结 + 最终快照）。
- 小程序服务器域名需含 `https://tool.furina.fun`（request + downloadFile），2026-11-23 备案后已可用。

1. **宣布冻结**：请在班群/任意入口通知「接下来 5 分钟别提交作业/投票/抽签」。
2. **最终快照**（CloudBase 只读）：
   ```
   cd %USERPROFILE%\.openclaw\workspace\web
   python deploy\migration\export_schema.py --out C:\briefdesk\data\cloudbase_migration\cutover
   python deploy\migration\export_data.py  --out C:\briefdesk\data\cloudbase_migration\cutover
   python deploy\migration\verify_export.py --dir C:\briefdesk\data\cloudbase_migration\cutover
   ```
3. **导入到 `class_tools_cut`（全新库，不影响 staging）**：
   ```
   python deploy\ecs_pg.py import --db class_tools_cut --artifact C:\briefdesk\data\cloudbase_migration\cutover --reset
   python deploy\ecs_pg.py verify --db class_tools_cut --expect C:\briefdesk\data\cloudbase_migration\cutover\manifest.json
   python deploy\ecs_pg.py apply-sql --db class_tools_cut --file deploy\migration\2026-11-18_notice_meta_lite.sql
   python deploy\ecs_pg.py apply-sql --db class_tools_cut --file deploy\migration\2026-11-18_notice_meta_cache.sql
   ```
   校验：34 表行数/哈希一致；函数/策略/触发器/索引计数一致；序列值正确；
   应用本地优化 SQL 后 `class_notices_meta` 输出与 CloudBase 现有实现逐字节一致（staging 已验证 sha 相同），
   且延迟从 221–250ms 降到 75–95ms（ECS 环回，125 行 / 313KB）。
4. **切换 PostgREST 指向 cut DB**（1 秒重启）：
   ```
   python deploy\ecs_pg.py switch-db --db class_tools_cut
   ```
   健康：`curl http://127.0.0.1/v1/rdb/rest-next/`（staging 先验）。
5. **切换生产路由**（改 Caddy：`/v1/rdb/rest/*` → 127.0.0.1:3000，保留 header_up -Authorization；同时删/保留 rest-next）：
   ```
   python deploy\ecs_cutover.py switch --to local
   python deploy\ecs_cutover.py status
   ```
   备份：脚本先把当前 `/etc/caddy/Caddyfile` 复制到 `/opt/class-tools/backup/caddy-<ts>.Caddyfile`。
6. **三端验证（测试账号）**：
   - 网页：`https://tool.furina.fun/?api=next` 或域名 → 登录/通知/作业/投票/抽签/电费 → 写一条测试 marks 再清理。
   - 小程序/安卓（若已发布新域名版）：登录 + 读通知 + 提交一次测试投票/撤销。
   - 本机管线：`CLASS_CB_BASE=https://tool.furina.fun/v1/rdb/rest/ python sync_notices_cloud.py --dry-run` 类只读检查。
7. **启用 ECS 定时任务**（power/xgj/health）：`python deploy\ecs_cron.py enable`；确认首轮成功（journal）。
8. **观察 30–60 分钟**：API 5xx、PostgREST 日志、PG 连接数、磁盘、附件/PPT 下载、健康行 `cloudbase` 变成 ok。

## 2. 切换后

> **推荐执行**：`python deploy\migration\post_cutover.py apply --confirm`（校验生产自建 200/members 70 → ECS jobs
> 重装 live 后端 → 启用 timer → 触发 health_probe → 生产 service_health 18 行且 cloudbase 行含 PG 指标 → 打印附件外置/CloudBase 下线提醒）。
> 切流前可用 `post_cutover.py rehearsal` 在 staging 安全演练（已实测 PASS，finally 自动禁用 timer）。


- **附件外置启用（用户已授权的迁移第②步）**：确认三端新版已发布（网页已兼容 URL 形态）后，在本机 `C:\briefdesk\secrets\cloud.env`
  设 `NOTICE_ATTACH_EXTERNALIZE=1` + `ATT_BASE_URL=https://tool.furina.fun`，跑一次 `python scripts\sync_notices_cloud.py` 回填存量附件
  （data URI → ECS 签名 `/att/` URL；失败 fail-open 保留 data URI）。回滚：去掉 env 后重跑一次（已外置的 URL 仍可读，回滚不清存量）。
  演练证据：`deploy/migration/e2e_attach_staging.py` 8/8 PASS（staging）。


- CloudBase **不再作回滚窗口**：旧版客户端到期前仍可能直连；2026-12-10 后自动失效，生产恢复只用 ECS 备份。
- 关闭 CloudBase 云函数定时器（`tcb fn trigger delete ...`），避免双写；保留 DB 备份作人工查验。
- 关闭/回收 OSS 上不再需要的测试资产；确认私有 staging 桶已删。
- 更新 `AGENTS.md`/`HANDOFF.md`/`CLOUDBASE.md`：新后端为真源，记录 runbook 与版本。
- 备份/监控：每日 `pg_dump` 保留 14 天 + `ecs_pg.py offsite --keep 8` 私有 OSS 异地备份；`ecs_pg.py monitor` timer 每 10 分钟巡检（详见 `deploy/ECS_DEPLOY.md §9`）。
- 备份演练：从 `pg_dump` 恢复到临时库并校验。

## 3. 数据一致性策略

- 采用 **全新库 `class_tools_cut` + 切换 db-uri**，避免增量同步；切换瞬间之后的写只进新库。
- 时间线：T0 冻结通知 → T1 导出（约 2–5 分钟，25MB 正文）→ T2 导入（1–3 分钟）→ T3 切 PostgREST（秒级）→ T4 切 Caddy 路由 → T5 三端验证。
- 冻结窗口内的少量提交风险：如果 T1 之后 CloudBase 仍有写，需在 T3 前再跑一次导出/导入（或接受丢失并补偿）；建议 T1 前明确通知。
- `class_sessions` 会一起迁移 → 现有 token 继续有效（用户无需重新登录）；如会话表导出失败，则用户重新登录一次即可。

## 4. 回滚（已退役）

2026-11-30 起 CloudBase 回滚档已移除；不再支持 `ecs_cutover.py rollback` 切回 CloudBase。

生产恢复使用：
- ECS PostgreSQL 备份：`class-tools-pg-backup.timer` 的 dump（`/opt/class-tools/backup/pg/`），按 `pg_restore` 流程恢复当前库；
- Caddy：从 `/var/www/tool_backup/<TS>/Caddyfile.old` 恢复并 `systemctl reload caddy`；
- 未升级旧版客户端仍直连 CloudBase 的，2026-12-10 到期后失效，只能升级。

- 回滚后 CloudBase 不再是生产真源；本步切流前未停用的 CloudBase 只作人工查验。

## 5. 验收清单（切流完成判定）

- [ ] Caddy `/v1/rdb/rest/*` → 127.0.0.1:3000；`header_up -Authorization` 生效。
- [ ] 匿名/坏 token → 空/401（RLS 生效）；测试账号可读写。
- [ ] 34 表行数/哈希 = manifest；`class_sessions` 旧 token 可用。
- [ ] 网页三端冒烟通过；延迟指标：本机→ECS API P50 < 30ms（对比 CloudBase 80–120ms）。
- [ ] ECS 定时任务首轮成功；健康行 `cloudbase` ok、`cloud_*` 行有 ECS timer 心跳。
- [ ] 备份：`pg_dump` 成功且可从备份恢复校验；`ecs_pg.py offsite` 已上传首份私有 OSS 备份。
- [ ] 监控：`ecs_pg.py monitor` = MONITOR_OK；`class-tools-pg-monitor.timer` active；日志无连续 WARN。
- [ ] 仓库提交并双远端推送（site/index/脚本/文档）。

## 5.1 P4 演练（不切流，2026-11-18 已跑通：40.7MiB 快照 / 导入 4.5min / VERIFY_OK 34 表 / meta sha 一致）

在真正切流前，用**生产只读快照**在 `class_tools_cut` 演练一遍完整 P4（不动生产 Caddy）：

```bat
set DIR=C:\briefdesk\data\cloudbase_migration\p4-rehearsal
python deploy\migration\export_schema.py --out %DIR%
python deploy\migration\export_data.py  --out %DIR%
python deploy\migration\verify_export.py --out %DIR%
python deploy\ecs_pg.py import --db class_tools_cut --artifact %DIR% --reset
python deploy\ecs_pg.py verify --db class_tools_cut --expect %DIR%\manifest.json
python deploy\ecs_pg.py apply-sql --db class_tools_cut --file deploy\migration\2026-11-18_notice_meta_lite.sql
python deploy\ecs_pg.py apply-sql --db class_tools_cut --file deploy\migration\2026-11-18_notice_meta_cache.sql
python deploy\ecs_pg.py switch-db --db class_tools_cut
python deploy\ecs_pg.py smoke                 :: 测试账号 staging 契约冒烟
python deploy\ecs_pg.py probe                 :: db-uri=class_tools_cut
python deploy\ecs_pg.py switch-db --db class_tools   :: 演练完切回 staging 库
```
- 期望：导入 HASH_OK 34/34、verify TABLES_OK 34/34、smoke 全 PASS、staging `/v1/rdb/rest-next/` 200；
  2026-11-18 实测：导入 4.5min、72MB、HASH_OK 34/34、VERIFY_OK 34、meta sha `20a0346a…` 一致；lite 优化后 87ms、缓存优化后 6–9ms；
- `switch-db` 只改 PostgREST 指向的库（秒级重启），不碰 Caddy；演练后切回 `class_tools` 即恢复原状；
- 生产切流窗口仍按 §1 执行（cut DB 演练通过后再加 Caddy 切换）。

## 6. 已知风险

| 风险 | 缓解 |
|---|---|
| 备案/域名未就绪 → 小程序/安卓无法切新域名 | **已解除（2026-11-23）**；历史做法：先完成 staging + 网页，等备案后一次性发布并切流 |
| 冻结窗口内有写丢失 | 提前通知；T1 后再补一次导出/upsert；或延长观察 |
| PostgREST 与 CloudBase 行为差异（错误格式/Prefer/限流） | staging 用三端真实请求回归；保留 CloudBase 回滚 |
| 单机 PG 故障 | 每日 pg_dump + ECS 快照；必要时用备份库恢复 |
| CloudBase 到期 2026-12-10 | 切流必须在此之前完成；若延期先续费一个月 |
