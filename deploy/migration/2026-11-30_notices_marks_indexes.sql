-- 2026-11-30 · 通知/标记列表索引补齐（perf-audit cloud-13）
--
-- 背景（只读审计结论，见 perf-audit/_findings/cloud.json cloud-13）：
--   * 切流快照 briefdesk/data/cloudbase_migration/cutover-20261128/schema.sql 中
--     public.notices 只有 notices_pkey(id) 与 notices_audience_idx(audience)；
--     public.marks 只有 marks_pkey(id)，没有 (seat, kind) 二级索引。
--   * 通知列表/缓存重建按 archived=false 过滤并按 ts 排序（migration/2026-11-18_notice_meta_cache.sql），
--     marks 列表按 seat + kind 过滤（前端按本人座位读标记）。
--   * PLAN.md §6 遗留的其它待补索引（power_history(roomverify,ts)、visits(ts)、poll_votes(poll_id)）
--     在切流快照中已存在，无需重复创建；本文件只补真正缺失的两条。
--
-- 前置（建议顺序）：
--   1) 先按 cloud-09 启用 pg_stat_statements（deploy\ecs_pg.py pg-stats），用实际统计确认是顺序扫描；
--   2) 在「低峰窗口」（建议 02:00–05:00 Asia/Shanghai）执行；本库当前 notices≈52MB/288 行、
--      marks≈百行级，CONCURRENTLY 预计秒级到分钟级，但仍避免与备份（03:30）重叠；
--   3) 执行前确认磁盘余量（CREATE INDEX CONCURRENTLY 需要额外临时空间，当前 40GB 盘余量约 25GB，充足）。
--
-- 执行方式（两种都可；必须**事务外**执行，不要包 BEGIN/COMMIT）：
--   A. ECS 本机（root）：
--        psql -X -v ON_ERROR_STOP=1 -d class_tools_cut -f 2026-11-30_notices_marks_indexes.sql
--   B. 本机经云助手（逐语句自动提交，不连数据库的本地 dry-run 可加 --dry-run）：
--        python deploy\ecs_pg.py apply-sql --file deploy\migration\2026-11-30_notices_marks_indexes.sql \
--            --db class_tools_cut --dry-run     # 先打印远端脚本评审
--        # 授权后去掉 --dry-run
--   注意：CREATE INDEX CONCURRENTLY 不能运行在事务块内；上面两种方式默认都是 autocommit，
--   但 psql 若加 -1/--single-transaction 会直接报错。
--
-- 幂等：IF NOT EXISTS，可重复执行；已存在的索引不会重建。
-- 失败处理：CONCURRENTLY 失败可能留下 indisvalid=false 的无效索引（不影响查询/写入，但会占空间），
--   用下方「校验」查到后 DROP INDEX CONCURRENTLY 再重跑本文件。
--
-- 风险/回滚：多两条索引带来的写入放大对 notices/marks 可忽略（写极少）；
--   回滚语句在文件末尾（DROP INDEX CONCURRENTLY，同样必须事务外执行）。

-- ---------------------------------------------------------------------------
-- §1 public.notices：通知列表/缓存重建（archived 过滤 + ts 排序）
-- ---------------------------------------------------------------------------
CREATE INDEX CONCURRENTLY IF NOT EXISTS notices_archived_ts_idx
    ON public.notices (archived, ts DESC);

COMMENT ON INDEX public.notices_archived_ts_idx IS
    'perf-audit cloud-13：通知列表 archived 过滤 + ts 排序（2026-11-30）';

-- ---------------------------------------------------------------------------
-- §2 public.marks：本人标记列表（seat + kind 过滤）
--    列类型来自切流快照：seat text、kind text（不是 integer，勿按座号数值建索引）。
-- ---------------------------------------------------------------------------
CREATE INDEX CONCURRENTLY IF NOT EXISTS marks_seat_kind_idx
    ON public.marks (seat, kind);

COMMENT ON INDEX public.marks_seat_kind_idx IS
    'perf-audit cloud-13：marks 按 seat+kind 读本人标记（2026-11-30）';

-- ---------------------------------------------------------------------------
-- §3 统计信息刷新（可选；ANALYZE 可在事务内）
-- ---------------------------------------------------------------------------
ANALYZE public.notices;
ANALYZE public.marks;

-- ---------------------------------------------------------------------------
-- §4 校验（可单独在 psql 执行；全部只读）
-- ---------------------------------------------------------------------------
-- 4.1 索引是否有效（indisvalid 必须为 t）：
--   SELECT c.relname AS index_name, i.indisvalid
--     FROM pg_index i JOIN pg_class c ON c.oid = i.indexrelid
--    WHERE c.relname IN ('notices_archived_ts_idx', 'marks_seat_kind_idx');
-- 4.2 索引大小：
--   SELECT indexrelname, pg_size_pretty(pg_relation_size(indexrelid)) AS size,
--          idx_scan, idx_tup_read
--     FROM pg_stat_user_indexes
--    WHERE indexrelname IN ('notices_archived_ts_idx', 'marks_seat_kind_idx');
-- 4.3 查询计划（应出现 Index Scan / Bitmap Index Scan，而不是 Seq Scan + Sort）：
--   EXPLAIN (ANALYZE, BUFFERS) SELECT id, ts FROM public.notices WHERE archived = false ORDER BY ts ASC, id ASC;
--   EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM public.marks WHERE seat = '1' AND kind = 'done';
-- 4.4 无回归：通知列表、marks 列表在网页/小程序/安卓/Windows 四端刷新正常。
--
-- ---------------------------------------------------------------------------
-- §5 回滚（必须事务外执行；顺序无关，单独执行也可）
-- ---------------------------------------------------------------------------
-- DROP INDEX CONCURRENTLY IF EXISTS public.notices_archived_ts_idx;
-- DROP INDEX CONCURRENTLY IF EXISTS public.marks_seat_kind_idx;
-- 回滚后查询会退回全表扫描/排序，功能不受影响（仅性能回退）。
