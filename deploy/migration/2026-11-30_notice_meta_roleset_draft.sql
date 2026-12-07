-- 2026-11-30 · DRAFT（草稿，未应用）通知 meta RPC：逐项鉴权 → 集合式鉴权（perf-audit cloud-11）
--
-- !!! 本文件是「迁移草稿」，不是已批准迁移，禁止直接对生产执行。!!!
-- 必须在 staging 复制库上完成「输出逐字节一致 + 四端通知页回归」后，
-- 由授权人按 deploy/migration/CUTOVER.md 的变更流程执行（登记为 pendingProduction）。
--
-- 现状（只读审计 + 本文件核对）：
--   * 读路径：private.notice_meta_cache 存整份 payload（2026-11-18_notice_meta_cache.sql），
--     class_notices_meta() 每次请求 cross join lateral jsonb_array_elements 展开全部约 160 行，
--     对每一项调用 public.notice_audience_visible(item->>'audience')；
--   * notice_audience_visible() 内部又会调用 auth_is_admin / auth_is_committee / auth_is_league /
--     auth_in_audience / auth_seat / auth_sid，每次调用都是一次 private.class_sessions（token PK）
--     相等/联表查询 → 单次刷新重复数千次函数调用与索引查找（162 行 × 3 次左右）。
--   * 输出契约：jsonb 数组，按 ts asc, id asc；四端只消费该 JSON，不依赖实现。
--
-- 本草稿做法（不改表结构、不改输出顺序，只换函数体）：
--   在 RPC 开头**一次性**解析当前身份：auth_ok / auth_is_admin / auth_is_committee /
--   auth_is_league / auth_sid / auth_seat 以及 class_audience 集合；
--   然后对 payload 每项只用纯 JSONB/text 比较做可见性判断，不再对每项调用鉴权函数。
--   可见性分支与原 notice_audience_visible() 逐条对齐（见下方 mapping 注释），
--   输出仍是同一 jsonb_agg(item order by n)，因此结果集与顺序不变（jsonb 序列化确定）。
--
-- 为什么只做 RPC（cloud-11），不一起改 76 条 RLS（cloud-12）：
--   RLS 是安全边界，语义错误会越权/误拒，必须逐策略 staging EXPLAIN + 负例回归；
--   评估与迁移顺序见 deploy/migration/2026-11-30_set_auth_eval.md。本文件不包含 RLS 改动。
--
-- 回滚：重新执行 2026-11-18_notice_meta_cache.sql 中的 class_notices_meta() 定义即可
--   （文件末尾附「旧实现」原样函数体，可直接复制执行）。
--
-- 应用（授权后，staging → 生产；两个库都可重复执行）：
--   python deploy\ecs_pg.py apply-sql --file deploy\migration\2026-11-30_notice_meta_roleset_draft.sql \
--       --db class_tools --dry-run      # 先评审远端脚本
--   python deploy\ecs_pg.py apply-sql --file deploy\migration\2026-11-30_notice_meta_roleset_draft.sql \
--       --db class_tools                # staging
--   # 生产：apply-sql --db class_tools_cut（低峰 + 已授权）
-- 不要设置 BEGIN/COMMIT（本文件为单条 CREATE OR REPLACE，autocommit 即可）。

-- ---------------------------------------------------------------------------
-- §1 新实现：一次身份解析 + 纯 JSON 判断
--     mapping（与 notice_audience_visible 分支一一对应）：
--       coalesce(audience,'all')='all'                 -> 第一分支（所有人）
--       auth_is_admin()                                -> v_admin（管理员全可见，含 audience='admin'）
--       audience='committee'                           -> v_committee
--       audience='league'                              -> v_league
--       audience LIKE 'set:%'                          -> substring(audience from 5) = ANY(v_audiences)
--       audience LIKE 'seats:%'                        -> 座位号串包含 v_seat
--       ELSE                                           -> audience = 'sid:' || coalesce(v_sid,'')
--     注意：branch 3/4/5 的布尔函数调用结果在单条 STABLE 语句内不变（token 会话是只读输入），
--     因此提前到语句开头求值不改变语义。
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.class_notices_meta()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $fn$
DECLARE
  v_admin     boolean;
  v_committee boolean;
  v_league    boolean;
  v_sid       text;
  v_seat      integer;
  v_audiences text[];
BEGIN
  -- 与原实现一致：未通过 auth_ok 的请求直接 42501（PostgREST → 401）
  IF NOT public.auth_ok() THEN
    RAISE EXCEPTION 'unauthorized' USING errcode = '42501';
  END IF;

  -- 每请求只解析一次身份（原实现：每展开一个 audience 都重复调用）
  v_admin     := public.auth_is_admin();
  v_committee := public.auth_is_committee();
  v_league    := public.auth_is_league();
  v_sid       := public.auth_sid();
  v_seat      := public.auth_seat();
  SELECT coalesce(array_agg(a.audience), '{}'::text[])
    INTO v_audiences
    FROM private.class_audience a
   WHERE a.sid = v_sid;

  RETURN coalesce((
    SELECT jsonb_agg(item ORDER BY n)
      FROM private.notice_meta_cache c
      CROSS JOIN LATERAL jsonb_array_elements(c.payload) WITH ORDINALITY AS items(item, n)
     WHERE c.id = 1
       AND (
            v_admin
         OR coalesce(item->>'audience', 'all') = 'all'
         OR (item->>'audience' = 'committee' AND v_committee)
         OR (item->>'audience' = 'league' AND v_league)
         OR (item->>'audience' LIKE 'set:%'
             AND substring(item->>'audience' FROM 5) = ANY(v_audiences))
         OR (item->>'audience' LIKE 'seats:%'
             AND (',' || substring(item->>'audience' FROM 7) || ',')
                 LIKE '%,' || coalesce(v_seat::text, '-1') || ',%')
         OR (item->>'audience' = 'sid:' || coalesce(v_sid, ''))
       )
  ), '[]'::jsonb);
END;
$fn$;

ALTER FUNCTION public.class_notices_meta() OWNER TO class_tools_owner;
REVOKE ALL ON FUNCTION public.class_notices_meta() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.class_notices_meta() TO anon;
GRANT EXECUTE ON FUNCTION public.class_notices_meta() TO authenticated;
GRANT EXECUTE ON FUNCTION public.class_notices_meta() TO service_role;

ANALYZE private.notice_meta_cache;

-- ---------------------------------------------------------------------------
-- §2 staging 输出一致性验证（必须做，且只用官方测试身份；不要在聊天/日志里贴真实 token）
-- ---------------------------------------------------------------------------
-- 2.1 记录旧实现输出指纹（应用本草稿之前执行一次，保存结果）；
--     应用后用同一 token 再算一次，md5 必须完全一致：
--
--   -- 1) 用测试账号（tools/tests/_test_account.py 的 9999 段身份）走登录 RPC 拿到测试 token；
--   -- 2) 在 staging 库的 psql 里模拟 PostgREST 请求头（token 用变量，不要写进文件/聊天）：
--   SET request.headers = '{"x-class-token":"<TEST_TOKEN>"}';
--   SELECT md5(public.class_notices_meta()::text) AS meta_sha,
--          jsonb_array_length(public.class_notices_meta()) AS rows;
--   3) 对比应用前后 meta_sha 与 rows；不一致立即回滚。
--
-- 2.2 再用 PostgREST 端到端比对（更接近真实客户端）：
--   curl -s -H "X-Class-Token: <TEST_TOKEN>" https://tool.furina.fun/v1/rdb/rest-next/rpc/class_notices_meta \
--     | sha256sum      # staging 前后各一次，要求一致
--
-- 2.3 四端回归：网页通知页/小程序通知页/安卓通知页/Windows 通知页各刷新一次，
--     检查列表条数、已读/隐藏/管理员可见性、附件显示正常。
--
-- 2.4 性能验证（可选）：应用前后各跑 20 次，记录 P50；并对比
--   SELECT calls, mean_exec_time FROM pg_stat_statements WHERE query ILIKE '%class_notices_meta%';
--   预期函数调用次数与平均耗时下降（cloud-11 预估 -5～15ms/次刷新）。
--
-- ---------------------------------------------------------------------------
-- §3 回滚（把旧实现原样写回；旧实现来自 2026-11-18_notice_meta_cache.sql，未改动）
-- ---------------------------------------------------------------------------
-- 手工执行下面整段即可回滚（staging/生产同口径；仅函数体变化）：
--
-- CREATE OR REPLACE FUNCTION public.class_notices_meta()
-- RETURNS jsonb
-- LANGUAGE plpgsql
-- STABLE
-- SECURITY DEFINER
-- SET search_path TO 'public', 'pg_temp'
-- AS $$
-- begin
--   if not public.auth_ok() then
--     raise exception 'unauthorized' using errcode = '42501';
--   end if;
--   return coalesce((
--     select jsonb_agg(item order by n)
--     from private.notice_meta_cache c
--     cross join lateral jsonb_array_elements(c.payload) with ordinality as items(item, n)
--     where c.id = 1 and public.notice_audience_visible(item->>'audience')
--   ), '[]'::jsonb);
-- end;
-- $$;
--
-- ALTER FUNCTION public.class_notices_meta() OWNER TO class_tools_owner;
-- (回滚后建议重跑 2.1 的指纹比对，确认回到旧输出。)
