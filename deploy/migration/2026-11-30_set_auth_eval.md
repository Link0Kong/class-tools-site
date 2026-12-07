# 通知 meta / RLS「逐项鉴权 → 集合式鉴权」评估与迁移草稿（perf-audit cloud-11 / cloud-12）

> 状态（2026-11-30）：**评估完成；cloud-11 有 SQL 草稿（未应用）；cloud-12 只评估、不产出可执行迁移。**
> 两者都属数据库契约/安全边界变更，必须 staging 验证 + 授权后才可能进生产（见 `ECS_DEPLOY.md` §19 待确认清单）。
> 本文只写只读审计与代码/SQL 分析结论，不含任何真实 token、名单或个人数据。

## 1. 结论摘要

| 项 | 结论 | 本轮产物 |
| --- | --- | --- |
| cloud-11 通知 meta 每次逐项鉴权 | 可在**不改表结构、不改输出契约**的前提下，把每项调用的鉴权函数改为「每请求解析一次身份 + 纯 JSON 判断」；风险中等，需逐字节 sha 对比 + 四端回归。 | SQL 草稿 `2026-11-30_notice_meta_roleset_draft.sql`（未应用） |
| cloud-12 76 条 RLS 逐行求值 | 属安全边界：语义错误会造成越权/误拒，且策略分布在 31 张表；必须在 staging 复制库逐条 EXPLAIN + 负例回归后才能改。本轮**不写可执行迁移**，只给策略与验证协议。 | 本文 §4 + 待确认生产项 |
| 顺序 | 先 cloud-09（pg_stat_statements 拿到真实耗时/调用次数），再 cloud-11（RPC 级），最后 cloud-12（RLS 级）；cloud-12 建议独立窗口与独立评审。 | — |

## 2. 现状证据（只读）

### 2.1 通知 meta 读路径（cloud-11）

- `deploy/migration/2026-11-18_notice_meta_cache.sql`：写时触发器重建 `private.notice_meta_cache` 的整份 payload（一次写语句 75–90ms，写很少）；RPC 只读。
- 该文件的 `class_notices_meta()`：`jsonb_array_elements(c.payload) WITH ORDINALITY` 展开全部行（审计快照约 160–162 行，payload 约 0.3–0.4MB），对**每一项**调用 `public.notice_audience_visible(item->>'audience')`。
- `public.notice_audience_visible(p_audience text)`（`deploy/cloudbase/2026-11-22_notice_groups.sql`，ECS 切流快照同定义）分支：
  `all` → true；`auth_is_admin()` → true；`admin/committee/league` → 对应角色函数；`set:%` → `auth_in_audience(substring(...))`；`seats:%` → `auth_seat()` 字符串命中；`else` → 与 `'sid:' || auth_sid()` 相等。
- 上述每个 `auth_*` 均为 `STABLE SECURITY DEFINER` 的 SQL 函数，核心是：
  `private.class_sessions`（token 为主键）+ 联表 `private.class_ids / class_league / class_audience` 的 `EXISTS` 查询。
  因此一次通知刷新 = 约 160 行 × 2–3 次鉴权函数 × 每次 1–2 个索引查找，属于固定重复成本。

### 2.2 RLS 策略（cloud-12）

- 切流快照 `briefdesk/data/cloudbase_migration/cutover-20261128/schema.sql`：**76 条策略**（75 TO anon + 1 TO PUBLIC）、31 张 RLS 表。
- 策略里鉴权函数出现次数（同一快照、只统计 CREATE POLICY 段）：
  `auth_ok` 59、`auth_admin` 48、`auth_acc` 23、`auth_sid` 22、`auth_is_admin` 7、`auth_is_committee` 4、`auth_is_league` 4、`auth_in_audience` 4、`notice_audience_visible` 5。
- 典型形态：
  - `mk_read USING ((auth_ok() AND (seat = auth_acc())))`（marks 本人行）
  - `nt_read USING ((auth_ok() AND notice_audience_visible(audience)))`（通知可见范围）
  - `vs_read USING ((auth_admin() OR (auth_ok() AND (sid = auth_acc()))))`（visits）
  - `ph_read USING (auth_ok())`（power_history 全表可读，16,319 行）
- 审计判断：表达式未包 `(select ...)`，STABLE 函数**不保证**被提升为单次求值；大表扫描时可能每行重复执行鉴权子查询（当前数据量小，收益有限；随行数增长线性放大）。

## 3. cloud-11 迁移草案（已写 SQL 草稿，未应用）

文件：`deploy/migration/2026-11-30_notice_meta_roleset_draft.sql`（顶部有 DRAFT/禁止直跑声明）。

设计要点：

1. **不改表结构**：`private.notice_meta_cache` 与触发器保持原样，回滚只需恢复函数体；
2. **一次身份解析**：RPC 开头调用 `auth_ok / auth_is_admin / auth_is_committee / auth_is_league / auth_sid / auth_seat` 各一次，并一次性取当前 sid 的 `private.class_audience` 数组；
3. **纯 JSON 判断**：对 payload 每一项只用 `item->>'audience'` 与上面 6 个已解析值比较，覆盖与原函数完全相同的分支（含 `coalesce(audience,'all')`、`seats:` 字符串匹配、`set:` 集合、`sid:` 兜底）；
4. **输出不变**：仍是同一个 `jsonb_agg(item ORDER BY n)`，结果集与顺序不变；jsonb 序列化确定，`md5(...::text)` 可做逐字节对比；
5. **配额不变**：`auth_ok` 不通过仍 `RAISE ... 42501`（PostgREST → 401），函数 owner/权限保持 `class_tools_owner`。

预期收益：单次刷新中鉴权函数调用从「约 160 行 × 2–3 次」降到「每请求 7 次上下」，预估 P50 -5～15ms（审计 cloud-11 口径），CPU 同时下降。

必须验证（草稿文件 §2 有可复制命令）：

- staging 复制库：应用前后 `SET request.headers='{"x-class-token":"<测试 token>"}'` 后 `md5(class_notices_meta()::text)` 与 `jsonb_array_length` 必须一致；
- PostgREST 端到端：staging `rpc/class_notices_meta` 响应 sha256 前后一致；
- 四端通知页刷新回归（条数、已读/隐藏、管理员可见性、附件）；
- 观察 1–2 天，`pg_stat_statements` 中该 RPC `mean_exec_time`/`calls` 对比。

回滚：按草稿文件 §3 把旧函数体原样写回（`CREATE OR REPLACE FUNCTION`），无需数据修复。

风险与边界：输出必须逐字节一致；`private.class_audience` 只按 `v_sid` 取一次，若未来出现在同一请求内切换身份的逻辑则失效（现状不会）；草稿只动函数体，不碰 RLS，因此不影响其它表权限。

## 4. cloud-12 RLS 评估（不写可执行迁移）

### 4.1 为什么不直接改

- 76 条策略分布在 31 张表，涉及 `SELECT/INSERT/UPDATE/DELETE` 与 `USING/WITH CHECK` 两种位置；
- RLS 是**安全边界**：任何语义偏差都会造成越权（写测试账号负例才能发现）或误拒（用户可见故障）；
- 收益与风险不对称：当前数据量（notices 288 行、power_history 16,319 行、visits 909 行）下，每查询 -2～10ms；一旦出错是一次权限事故。

### 4.2 候选改法（仅示意，不是迁移文件）

```sql
-- 示意：把 STABLE 鉴权函数包成 uncorrelated 子查询，促使规划器生成 InitPlan（每语句一次）
-- 改动前先 EXPLAIN 记录 SubPlan loops 基线；改动后应看到 loops≈1 而不是每行一次。
ALTER POLICY ph_read ON public.power_history
  USING ((SELECT public.auth_ok()));
```

注意：`(select fn())` 是已知写法，但**必须用 EXPLAIN (ANALYZE, VERBOSE) 实测 loops**；不同 PG 版本/函数内联/策略位置（USING vs WITH CHECK）表现不同，不能凭经验判断。

建议只改「收益可证」的高频大表读策略（如 `ph_read`、`vs_read`、`rit_read` 一类），其余暂不动，避免为小收益承担 76 条回归成本。

### 4.3 验证协议（staging 复制库，不与 cloud-11 同批上线）

1. **备份**：对目标表执行 `pg_dump --schema-only -t <表>`，并导出策略 DDL：
   `SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check FROM pg_policies ORDER BY 1,2,3;`
   （回滚 = 按备份重建 `DROP POLICY` + `CREATE POLICY`）。
2. **基线 EXPLAIN**：对每张目标表的代表查询记录 `EXPLAIN (ANALYZE, VERBOSE, BUFFERS)`，标注 SubPlan/InitPlan 的 `loops`。
3. **改一条、验一条**：每次只改 1 张表的 1 条策略，立即 EXPLAIN + 功能回归；不做大爆炸式批量改。
4. **RLS 负例矩阵**（只用测试身份，禁真实 token）：
   - 匿名（无 token）：应 401/空；
   - 坏 token：应 401/空；
   - 有效普通成员：只读本人行/可见范围；
   - 管理员：按原策略可写/全见；
   - INSERT/UPDATE 的 `WITH CHECK` 负例：普通成员改他人行必须失败。
5. **端到端**：`python deploy\ecs_pg.py smoke`（测试账号 staging 契约冒烟，含 RLS 负例）+ 四端对应工具页回归。
6. **观察**：上线 24h 看 401/403/5xx 与 `pg_stat_statements` mean 变化；异常立即回滚 DDL。

### 4.4 顺序与授权

- 先 cloud-09（拿到 `pg_stat_statements` 数据，明确哪些策略真的值得改）；
- 再 cloud-11（单一 RPC，验证成本低）；
- cloud-12 单独低峰窗口、独立评审、逐条推进；本轮**不产出可执行迁移**，登记为待确认生产项。

## 5. 待确认生产操作（与 `perf-audit/_fix/cloud-w2.json` 对齐）

| id | 动作 | 风险 | 回滚 |
| --- | --- | --- | --- |
| cloud-11 | 在 staging 验证并应用 `2026-11-30_notice_meta_roleset_draft.sql` 的 RPC 新实现 | 输出不一致/四端通知异常 | 恢复旧函数体（草稿 §3），无需数据修复 |
| cloud-12 | staging 复制库逐条改 RLS `(select auth_*)` 并回归 | 越权/误拒，属安全边界 | 按 `pg_policies` 备份重建策略 |
