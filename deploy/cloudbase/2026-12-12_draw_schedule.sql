-- Apply after 2026-11-12_draw_proof.sql. No UPDATE of existing proofs.
BEGIN;
CREATE TABLE IF NOT EXISTS private.draw_schedule (
 id text PRIMARY KEY CHECK (id ~ '^d[0-9a-z]{8,31}$'),
 sid text NOT NULL, is_test boolean NOT NULL,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 due_at timestamptz NOT NULL, cancelled_at timestamptz,
 state text NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting','drawn','cancelled','error')),
 params jsonb NOT NULL, pool jsonb NOT NULL, labels jsonb NOT NULL, source_id text,
 attempts integer NOT NULL DEFAULT 0, retry_at timestamptz
);
CREATE INDEX IF NOT EXISTS draw_pending ON private.draw_schedule(due_at) WHERE state IN ('waiting','error');
CREATE INDEX IF NOT EXISTS draw_source ON private.draw_schedule(source_id);
ALTER TABLE private.draw_schedule ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.draw_schedule FROM PUBLIC, anon;

-- Same uint32 arithmetic as Math.imul, avoiding signed bigint overflow.
CREATE OR REPLACE FUNCTION private.draw_v1(seed text, pool jsonb, n int, dup boolean)
RETURNS jsonb LANGUAGE plpgsql IMMUTABLE STRICT SET search_path=pg_catalog AS $$
DECLARE
 s bigint:=('x'||left(seed,8))::bit(32)::bigint;
 a int[]:=ARRAY(SELECT value::int FROM jsonb_array_elements_text(pool));
 res int[]:='{}'; len int:=cardinality(a); t bigint; m int; k int; tmp int;
BEGIN
 FOR i IN 1..(CASE WHEN dup THEN n ELSE len-1 END) LOOP
  s:=(s+1831565813)&4294967295;
  t:=mod((s#(s>>15))::numeric*(s|1),4294967296)::bigint;
  t:=t#((t+mod((t#(t>>7))::numeric*(t|61),4294967296)::bigint)&4294967295);
  m:=CASE WHEN dup THEN len ELSE len-i+1 END;
  k:=1+(((t#(t>>14))*m)>>32);
  IF dup THEN res:=array_append(res,a[k]);
  ELSE tmp:=a[m]; a[m]:=a[k]; a[k]:=tmp; END IF;
 END LOOP;
 RETURN to_jsonb(CASE WHEN dup THEN res ELSE a[1:n] END);
END $$;
REVOKE ALL ON FUNCTION private.draw_v1(text,jsonb,int,boolean) FROM PUBLIC,anon;

-- Normalized proof parameters, reserved IDs and read-only scheduled rounds.
CREATE OR REPLACE FUNCTION public.draw_norm_params(p_params jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $fn$
DECLARE
  v_arr    jsonb;
  v_lo_txt text;
  v_hi_txt text;
  v_count  text;
  v_dup    boolean := false;
  v_sort   text;
  v_excl_n int;
  v_i      int;
  v_e      text;
  v_seen   int[] := '{}';
  v_excl   jsonb;
  v_roster text;
  v_names  text;
BEGIN
  IF coalesce(jsonb_typeof(p_params), '') <> 'object' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
  END IF;
  -- range：[lo,hi] 两个整数 0..99999，lo<=hi
  IF p_params ? 'title' AND (jsonb_typeof(p_params->'title') <> 'string'
    OR char_length(btrim(p_params->>'title'))>40 OR p_params->>'title' ~ '[[:cntrl:]]') THEN
    RETURN jsonb_build_object('ok',false,'reason','抽签名称限 40 字且不能换行');
  END IF;
  IF NOT (p_params ? 'range') THEN
    RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
  END IF;
  v_arr := p_params->'range';
  IF coalesce(jsonb_typeof(v_arr), '') <> 'array' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
  END IF;
  IF jsonb_array_length(v_arr) <> 2 THEN
    RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
  END IF;
  v_lo_txt := (v_arr->0)::text;
  v_hi_txt := (v_arr->1)::text;
  IF v_lo_txt !~ '^[0-9]{1,5}$' OR v_hi_txt !~ '^[0-9]{1,5}$' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
  END IF;
  IF (v_lo_txt)::int > 99999 OR (v_hi_txt)::int > 99999 OR (v_lo_txt)::int > (v_hi_txt)::int THEN
    RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
  END IF;
  -- count：1..1000
  IF NOT (p_params ? 'count') THEN
    RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
  END IF;
  v_count := (p_params->'count')::text;
  IF v_count !~ '^[0-9]{1,4}$' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
  END IF;
  IF (v_count)::int < 1 OR (v_count)::int > 1000 THEN
    RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
  END IF;
  -- dup：boolean（缺省 false）
  IF p_params ? 'dup' THEN
    IF coalesce(jsonb_typeof(p_params->'dup'), '') <> 'boolean' THEN
      RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
    END IF;
    v_dup := (p_params->>'dup')::boolean;
  END IF;
  -- sort：draw|num|desc|rand（缺省 draw）
  IF p_params ? 'sort' THEN
    IF coalesce(jsonb_typeof(p_params->'sort'), '') <> 'string' THEN
      RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
    END IF;
    v_sort := p_params->>'sort';
    IF v_sort NOT IN ('draw', 'num', 'desc', 'rand') THEN
      RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
    END IF;
  END IF;
  -- excl：整数数组 ≤200（去重升序；缺省 []）
  IF p_params ? 'excl' THEN
    IF coalesce(jsonb_typeof(p_params->'excl'), '') <> 'array' THEN
      RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
    END IF;
    v_excl_n := jsonb_array_length(p_params->'excl');
    IF v_excl_n > 200 THEN
      RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
    END IF;
    FOR v_i IN 0..v_excl_n - 1 LOOP
      v_e := (p_params->'excl'->v_i)::text;
      IF v_e !~ '^[0-9]{1,5}$' THEN
        RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
      END IF;
      IF (v_e)::int > 99999 THEN
        RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
      END IF;
      IF NOT ((v_e)::int = ANY(v_seen)) THEN
        v_seen := v_seen || (v_e)::int;
      END IF;
    END LOOP;
  END IF;
  SELECT coalesce(jsonb_agg(x ORDER BY x), '[]'::jsonb) INTO v_excl FROM unnest(v_seen) AS x;
  -- rosterN 0..70（缺省 0）；namesN 0..300（缺省 0）
  IF p_params ? 'rosterN' THEN
    v_roster := (p_params->'rosterN')::text;
    IF v_roster !~ '^[0-9]{1,3}$' THEN
      RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
    END IF;
    IF (v_roster)::int > 70 THEN
      RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
    END IF;
  END IF;
  IF p_params ? 'namesN' THEN
    v_names := (p_params->'namesN')::text;
    IF v_names !~ '^[0-9]{1,3}$' THEN
      RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
    END IF;
    IF (v_names)::int > 300 THEN
      RETURN jsonb_build_object('ok', false, 'reason', '参数不合法');
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'params', jsonb_build_object(
    'range',   jsonb_build_array((v_lo_txt)::int, (v_hi_txt)::int),
    'count',   (v_count)::int,
    'dup',     v_dup,
    'excl',    v_excl,
    'sort',    coalesce(v_sort, 'draw'),
    'rosterN', coalesce((v_roster)::int, 0),
    'namesN',  coalesce((v_names)::int, 0)
  ) || CASE WHEN p_params ? 'title' THEN jsonb_build_object('title',coalesce(nullif(btrim(p_params->>'title'),''),'随机抽签')) ELSE '{}'::jsonb END);
END;
$fn$;

CREATE OR REPLACE FUNCTION public.draw_record_create(
  p_id text, p_params jsonb, p_pool jsonb, p_result jsonb, p_labels jsonb,
  p_seed text, p_algo text DEFAULT 'draw-v1'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $fn$
DECLARE
  v_sid      text;
  v_is_test  boolean;
  v_chk      jsonb;
  v_params   jsonb;
  v_pool     jsonb;
  v_result   jsonb;
  v_labels   jsonb;
  v_algo     text;
  v_count    int;
  v_dup      boolean;
  v_at       timestamptz;
  v_ms       bigint;
  v_day      date;
  v_seq      int;
  v_prev     text;
  v_canon    text;
  v_hash     text;
  v_view     jsonb;
BEGIN
  IF NOT public.auth_ok() THEN
    RETURN jsonb_build_object('ok', false, 'reason', '身份已失效，请重新进入班级');
  END IF;
  v_sid := coalesce(public.auth_sid(), '');
  IF v_sid = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '身份已失效，请重新进入班级');
  END IF;
  v_is_test := (v_sid = '3260799999' OR v_sid ~ '^9999[0-9]{6}$');
  -- id 格式（与 CHECK 一致；先校验避免把格式错误变成 SQL 异常）
  IF p_id IS NULL OR p_id !~ '^d[0-9a-z]{8,31}$' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '记录编号不合法');
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('draw.id'),hashtext(p_id));
  IF EXISTS (SELECT FROM private.draw_schedule WHERE id=p_id) THEN
    RETURN jsonb_build_object('ok',false,'reason','编号已用于预约');
  END IF;
  -- 幂等：同 id 已存在且 sid 相同 → 返回已存记录（契约 §1.3-1：仍带顶层 today_count/today_mine）
  IF EXISTS (SELECT 1 FROM public.draw_records r WHERE r.id = p_id) THEN
    IF EXISTS (SELECT 1 FROM public.draw_records r WHERE r.id = p_id AND r.sid = v_sid) THEN
      v_view := public.draw_record_get(p_id);
      IF NOT coalesce((v_view->>'ok')::boolean, false) THEN
        RETURN jsonb_build_object('ok', false, 'reason', '记录不存在');
      END IF;
      RETURN jsonb_build_object(
        'ok', true,
        'today_count', (v_view->'record'->>'today_count')::int,
        'today_mine', (v_view->'record'->>'today_mine')::int,
        'record', v_view->'record'
      );
    END IF;
    RETURN jsonb_build_object('ok', false, 'reason', '记录编号冲突');
  END IF;
  -- seed / algo
  IF p_seed IS NULL OR p_seed !~ '^[0-9a-f]{16}$' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '种子不合法');
  END IF;
  v_algo := coalesce(p_algo, 'draw-v1');
  IF v_algo <> 'draw-v1' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '算法不合法');
  END IF;
  -- params（白名单归一）/ pool / result / labels
  v_chk := public.draw_norm_params(p_params);
  IF NOT coalesce((v_chk->>'ok')::boolean, false) THEN
    RETURN v_chk;
  END IF;
  v_params := v_chk->'params';
  v_chk := public.draw_norm_pool(p_pool);
  IF NOT coalesce((v_chk->>'ok')::boolean, false) THEN
    RETURN v_chk;
  END IF;
  v_pool := v_chk->'pool';
  v_count := (v_params->>'count')::int;
  v_dup := (v_params->>'dup')::boolean;
  v_chk := public.draw_norm_result(p_result, v_pool, v_count, v_dup);
  IF NOT coalesce((v_chk->>'ok')::boolean, false) THEN
    RETURN v_chk;
  END IF;
  v_result := v_chk->'result';
  v_chk := public.draw_norm_labels(p_labels, v_result);
  IF NOT coalesce((v_chk->>'ok')::boolean, false) THEN
    RETURN v_chk;
  END IF;
  v_labels := v_chk->'labels';
  -- 事务串行化取号（当天 seq_day）+ 同 is_test 口径 prev_hash 链
  PERFORM pg_advisory_xact_lock(hashtext('public.draw_records'));
  v_at := clock_timestamp();
  v_ms := (extract(epoch FROM v_at) * 1000)::bigint;
  v_day := (v_at AT TIME ZONE 'Asia/Shanghai')::date;
  SELECT count(*)::int + 1 INTO v_seq
  FROM public.draw_records r WHERE r.day = v_day AND r.is_test = v_is_test;
  SELECT r.hash INTO v_prev
  FROM public.draw_records r
  WHERE r.is_test = v_is_test
  ORDER BY r.at DESC, r.id DESC
  LIMIT 1;
  v_prev := coalesce(v_prev, '');
  v_canon := concat_ws(E'\n', 'v1', p_id, v_ms::text, v_day::text, v_seq::text,
                       v_algo, p_seed, v_prev, v_params::text, v_pool::text,
                       v_result::text, v_labels::text);
  v_hash := encode(digest(v_canon, 'sha256'), 'hex');
  INSERT INTO public.draw_records (
    id, sid, is_test, at, created_ms, day, seq_day, params, pool, result,
    labels, seed, algo, prev_hash, hash
  ) VALUES (
    p_id, v_sid, v_is_test, v_at, v_ms, v_day, v_seq, v_params, v_pool, v_result,
    v_labels, p_seed, v_algo, v_prev, v_hash
  )
  ON CONFLICT (id) DO NOTHING;
  IF NOT FOUND THEN
    -- 并发下同 id 已被另一事务写入（极少见）：按幂等/冲突返回，不覆盖任何已存证记录
    IF EXISTS (SELECT 1 FROM public.draw_records r WHERE r.id = p_id AND r.sid = v_sid) THEN
      v_view := public.draw_record_get(p_id);
      IF NOT coalesce((v_view->>'ok')::boolean, false) THEN
        RETURN jsonb_build_object('ok', false, 'reason', '记录不存在');
      END IF;
      RETURN jsonb_build_object(
        'ok', true,
        'today_count', (v_view->'record'->>'today_count')::int,
        'today_mine', (v_view->'record'->>'today_mine')::int,
        'record', v_view->'record'
      );
    END IF;
    RETURN jsonb_build_object('ok', false, 'reason', '记录编号冲突');
  END IF;
  -- 公开视图（§1.3-3）作为 record 返回；today_count/today_mine 同时提到顶层
  v_view := public.draw_record_get(p_id);
  IF NOT coalesce((v_view->>'ok')::boolean, false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', '存证失败，请重试');
  END IF;
  RETURN jsonb_build_object(
    'ok', true,
    'today_count', (v_view->'record'->>'today_count')::int,
    'today_mine', (v_view->'record'->>'today_mine')::int,
    'record', v_view->'record'
  );
EXCEPTION WHEN others THEN
  RETURN jsonb_build_object('ok', false, 'reason', '存证失败，请重试');
END;
$fn$;

CREATE OR REPLACE FUNCTION public.draw_event_append(
  p_id text, p_kind text, p_n integer DEFAULT NULL,
  p_added integer DEFAULT NULL, p_note text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $fn$
DECLARE
  v_sid      text;
  v_rec      public.draw_records%ROWTYPE;
  v_kind     text;
  v_note     text;
  v_seq      int;
  v_prev     text;
  v_at       timestamptz;
  v_ms       bigint;
  v_canon    text;
  v_hash     text;
  v_count    int;
BEGIN
  IF NOT public.auth_ok() THEN
    RETURN jsonb_build_object('ok', false, 'reason', '身份已失效，请重新进入班级');
  END IF;
  v_sid := coalesce(public.auth_sid(), '');
  IF v_sid = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '身份已失效，请重新进入班级');
  END IF;
  -- 行锁：同一记录的并发事件串行化（seq 与 hash 链安全）
  SELECT * INTO v_rec
  FROM public.draw_records r
  WHERE r.id = p_id AND r.sid = v_sid
  FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', '记录不存在');
  END IF;
  IF v_rec.params ? 'due' THEN
    RETURN jsonb_build_object('ok', false, 'reason','预约抽签结果只读');
  END IF;
  v_kind := lower(btrim(coalesce(p_kind, '')));
  IF v_kind NOT IN ('remove', 'refill', 'sort', 'reset') THEN
    RETURN jsonb_build_object('ok', false, 'reason', '事件类型不合法');
  END IF;
  v_note := left(coalesce(p_note, ''), 120);
  v_at := clock_timestamp();
  v_ms := (extract(epoch FROM v_at) * 1000)::bigint;
  SELECT coalesce(max(e.seq), 0)::int + 1 INTO v_seq
  FROM public.draw_events e WHERE e.record_id = p_id;
  SELECT e.hash INTO v_prev
  FROM public.draw_events e WHERE e.record_id = p_id
  ORDER BY e.seq DESC LIMIT 1;
  v_prev := coalesce(v_prev, v_rec.hash);
  v_canon := concat_ws(E'\n', 'e1', p_id, v_seq::text, v_kind,
                       coalesce(p_n::text, ''), coalesce(p_added::text, ''),
                       v_note, v_ms::text, v_prev);
  v_hash := encode(digest(v_canon, 'sha256'), 'hex');
  INSERT INTO public.draw_events (record_id, seq, kind, n, added, note, at, created_ms, prev_hash, hash)
  VALUES (p_id, v_seq, v_kind, p_n, p_added, v_note, v_at, v_ms, v_prev, v_hash);
  v_count := v_seq;
  RETURN jsonb_build_object(
    'ok', true,
    'event', jsonb_build_object(
      'seq', v_seq, 'kind', v_kind, 'n', p_n, 'added', p_added,
      'note', v_note, 'at', v_ms, 'hash', v_hash, 'prev_hash', v_prev
    ),
    'event_count', v_count
  );
EXCEPTION WHEN others THEN
  RETURN jsonb_build_object('ok', false, 'reason', '事件写入失败，请重试');
END;
$fn$;

CREATE OR REPLACE FUNCTION public.draw_test_purge(p_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $fn$
DECLARE
  v_sid     text;
  v_is_test boolean;
  v_deleted int := 0;
BEGIN
  IF NOT public.auth_ok() THEN
    RETURN jsonb_build_object('ok', false, 'reason', '身份已失效，请重新进入班级');
  END IF;
  v_sid := coalesce(public.auth_sid(), '');
  IF v_sid = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '身份已失效，请重新进入班级');
  END IF;
  v_is_test := (v_sid = '3260799999' OR v_sid ~ '^9999[0-9]{6}$');
  IF NOT v_is_test THEN
    RETURN jsonb_build_object('ok', false, 'reason', '仅测试身份可清理');
  END IF;
  DELETE FROM private.draw_schedule WHERE sid=v_sid AND is_test AND id=p_id;
  DELETE FROM public.draw_records r
  WHERE r.id = p_id AND r.is_test = true AND r.sid = v_sid;
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'deleted', v_deleted);
EXCEPTION WHEN others THEN
  RETURN jsonb_build_object('ok', false, 'reason', '清理失败，请重试');
END;
$fn$;

CREATE OR REPLACE FUNCTION public.draw_test_clear()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $fn$
DECLARE
  v_sid     text;
  v_is_test boolean;
  v_deleted int := 0;
BEGIN
  IF NOT public.auth_ok() THEN
    RETURN jsonb_build_object('ok', false, 'reason', '身份已失效，请重新进入班级');
  END IF;
  v_sid := coalesce(public.auth_sid(), '');
  IF v_sid = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', '身份已失效，请重新进入班级');
  END IF;
  v_is_test := (v_sid = '3260799999' OR v_sid ~ '^9999[0-9]{6}$');
  IF NOT v_is_test THEN
    RETURN jsonb_build_object('ok', false, 'reason', '仅测试身份可清理');
  END IF;
  DELETE FROM private.draw_schedule WHERE sid=v_sid AND is_test;
  DELETE FROM public.draw_records r
  WHERE r.is_test = true AND r.sid = v_sid;
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'deleted', v_deleted);
EXCEPTION WHEN others THEN
  RETURN jsonb_build_object('ok', false, 'reason', '清理失败，请重试');
END;
$fn$;

CREATE OR REPLACE FUNCTION private.draw_member()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public,private AS $$
 SELECT CASE WHEN public.auth_ok() THEN nullif(public.auth_sid(),'') END
$$;
CREATE OR REPLACE FUNCTION private.draw_test(s text)
RETURNS boolean LANGUAGE sql IMMUTABLE AS $$ SELECT s='3260799999' OR s ~ '^9999[0-9]{6}$' $$;
CREATE OR REPLACE FUNCTION private.draw_public(d private.draw_schedule, viewer text)
RETURNS jsonb LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT jsonb_build_object('id',d.id,'state',d.state,'params',d.params,'pool',d.pool,
  'labels',d.labels,'is_mine',d.sid=viewer,'source',d.source_id,
  'op_name',coalesce((SELECT name FROM private.class_ids WHERE sid=d.sid LIMIT 1),''),
  'created',(extract(epoch FROM d.created_at)*1000)::bigint,
  'due',(extract(epoch FROM d.due_at)*1000)::bigint,
  'cancelled',(extract(epoch FROM d.cancelled_at)*1000)::bigint,
  'copies',coalesce((SELECT jsonb_agg(id ORDER BY created_at) FROM private.draw_schedule
    WHERE source_id=d.id AND is_test=d.is_test),'[]'))
$$;
REVOKE ALL ON FUNCTION private.draw_public(private.draw_schedule,text),private.draw_test(text),private.draw_member() FROM PUBLIC,anon;

CREATE OR REPLACE FUNCTION public.draw_schedule_get(p_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,private AS $$
DECLARE viewer text:=private.draw_member(); d private.draw_schedule; payload jsonb;
BEGIN
 IF viewer IS NULL THEN RETURN jsonb_build_object('ok',false,'reason','请登录班级后查看'); END IF;
 SELECT * INTO d FROM private.draw_schedule WHERE id=p_id AND is_test=private.draw_test(viewer);
 IF NOT FOUND OR d.state='drawn' THEN
  payload:=public.draw_record_get(p_id);
 ELSE payload:=jsonb_build_object('ok',true); END IF;
 RETURN payload||jsonb_build_object('now',(extract(epoch FROM clock_timestamp())*1000)::bigint,
   'schedule',CASE WHEN d.id IS NOT NULL THEN private.draw_public(d,viewer) END);
END $$;

CREATE OR REPLACE FUNCTION public.draw_schedule_list(p_state text DEFAULT '',p_offset integer DEFAULT 0)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,private AS $$
DECLARE viewer text:=private.draw_member(); rows_json jsonb;
BEGIN
 IF viewer IS NULL THEN RETURN jsonb_build_object('ok',false,'reason','请登录班级后查看'); END IF;
 SELECT coalesce(jsonb_agg(x.item),'[]') INTO rows_json FROM (
  SELECT private.draw_public(d,viewer)-'pool'-'labels'-'copies' AS item
  FROM private.draw_schedule d WHERE is_test=private.draw_test(viewer) AND (p_state='' OR state=p_state)
  ORDER BY CASE WHEN state='waiting' THEN due_at END ASC NULLS LAST, due_at DESC,id
  LIMIT 50 OFFSET greatest(0,p_offset)
 ) x;
 RETURN jsonb_build_object('ok',true,'schedules',rows_json,'now',(extract(epoch FROM clock_timestamp())*1000)::bigint);
END $$;

CREATE OR REPLACE FUNCTION public.draw_schedule_create(p_id text,p_due bigint,p_params jsonb,p_pool jsonb,p_labels jsonb,p_source text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,private AS $$
DECLARE viewer text:=private.draw_member(); test boolean:=private.draw_test(viewer);
 params jsonb; pool jsonb; labels jsonb; due timestamptz; old private.draw_schedule; total int;
BEGIN
 IF viewer IS NULL THEN RETURN jsonb_build_object('ok',false,'reason','请先登录班级'); END IF;
 IF p_id IS NULL OR p_id !~ '^d[0-9a-z]{8,31}$' OR p_due IS NULL OR p_due%60000<>0 THEN
  RETURN jsonb_build_object('ok',false,'reason','预约编号或时间无效'); END IF;
 due:=to_timestamp(p_due/1000);
 params:=public.draw_norm_params(p_params)->'params';
 pool:=public.draw_norm_pool(p_pool)->'pool';
 labels:=public.draw_norm_labels(p_labels,pool)->'labels';
 total:=jsonb_array_length(pool);
 IF params IS NULL OR pool IS NULL OR labels IS NULL OR (params->>'count')::int>total AND NOT (params->>'dup')::boolean
  OR EXISTS (SELECT 1 FROM jsonb_array_elements_text(pool) x WHERE x::int NOT BETWEEN (params#>>'{range,0}')::int AND (params#>>'{range,1}')::int
     OR params->'excl' @> to_jsonb(x::int))
  OR ((params->>'rosterN')::int>0 AND total> (params->>'rosterN')::int)
  OR ((params->>'rosterN')::int=0 AND total<>(params#>>'{range,1}')::int-(params#>>'{range,0}')::int+1-
    (SELECT count(*) FROM jsonb_array_elements_text(params->'excl') x WHERE x::int BETWEEN (params#>>'{range,0}')::int AND (params#>>'{range,1}')::int))
 THEN RETURN jsonb_build_object('ok',false,'reason','请检查名称、候选范围、排除项和抽取个数'); END IF;
 params:=params||jsonb_build_object('due',p_due,'namesN',jsonb_array_length(labels),'title',coalesce(params->>'title','随机抽签'));
 IF p_source IS NOT NULL AND NOT EXISTS (SELECT 1 FROM private.draw_schedule WHERE id=p_source AND is_test=test) THEN
  RETURN jsonb_build_object('ok',false,'reason','原预约不可用'); END IF;
 PERFORM pg_advisory_xact_lock(hashtext('draw.id'),hashtext(p_id));
 SELECT * INTO old FROM private.draw_schedule WHERE id=p_id;
 IF FOUND AND old.sid=viewer AND old.params=params AND old.pool=pool AND old.labels=labels AND old.source_id IS NOT DISTINCT FROM p_source THEN
  RETURN public.draw_schedule_get(p_id); END IF;
 IF old.id IS NOT NULL OR EXISTS(SELECT FROM public.draw_records WHERE id=p_id) THEN
  RETURN jsonb_build_object('ok',false,'reason','编号冲突，请重新预约'); END IF;
 IF due<=clock_timestamp() THEN RETURN jsonb_build_object('ok',false,'reason','请选择未来的北京时间'); END IF;
 INSERT INTO private.draw_schedule(id,sid,is_test,due_at,params,pool,labels,source_id)
 VALUES(p_id,viewer,test,due,params,pool,labels,p_source);
 RETURN public.draw_schedule_get(p_id);
EXCEPTION WHEN others THEN RETURN jsonb_build_object('ok',false,'reason','预约失败，请核对配置后重试');
END $$;

CREATE OR REPLACE FUNCTION public.draw_schedule_cancel(p_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,private AS $$
DECLARE viewer text:=private.draw_member(); d private.draw_schedule;
BEGIN
 SELECT * INTO d FROM private.draw_schedule WHERE id=p_id AND sid=viewer FOR UPDATE;
 IF NOT FOUND OR d.state NOT IN ('waiting','cancelled') OR (d.state='waiting' AND d.due_at<=clock_timestamp()) THEN
  RETURN jsonb_build_object('ok',false,'reason','仅发起人可以在开奖前取消'); END IF;
 UPDATE private.draw_schedule SET state='cancelled',cancelled_at=clock_timestamp() WHERE id=p_id AND state='waiting';
 RETURN public.draw_schedule_get(p_id);
END $$;

-- One transaction per poll. No user session emulation and no public execution grant.
CREATE OR REPLACE FUNCTION private.draw_due()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,private AS $$
DECLARE d private.draw_schedule; seed text; result jsonb; labels jsonb; params jsonb;
 ts timestamptz; ms bigint; day_cn date; seq int; prev text; canon text; done int:=0; failed int:=0;
BEGIN
 FOR d IN SELECT * FROM private.draw_schedule s WHERE s.state IN ('waiting','error')
   AND s.due_at<=statement_timestamp() AND (s.retry_at IS NULL OR s.retry_at<=statement_timestamp())
   ORDER BY s.due_at,s.id LIMIT 50 FOR UPDATE SKIP LOCKED LOOP
  BEGIN
   seed:=encode(public.gen_random_bytes(8),'hex');
   params:=d.params||jsonb_build_object('scheduledAt',(extract(epoch FROM d.created_at)*1000)::bigint,'source',d.source_id);
   result:=private.draw_v1(seed,d.pool,(params->>'count')::int,(params->>'dup')::boolean);
   SELECT coalesce(jsonb_agg(x ORDER BY (x->>'n')::int),'[]') INTO labels FROM jsonb_array_elements(d.labels) x WHERE result @> (x->'n');
   PERFORM pg_advisory_xact_lock(hashtext('public.draw_records'));
   ts:=clock_timestamp(); ms:=(extract(epoch FROM ts)*1000)::bigint; day_cn:=(ts AT TIME ZONE 'Asia/Shanghai')::date;
   SELECT count(*)+1 INTO seq FROM public.draw_records r WHERE r.day=day_cn AND r.is_test=d.is_test;
   SELECT coalesce((SELECT hash FROM public.draw_records r WHERE r.is_test=d.is_test ORDER BY at DESC,id DESC LIMIT 1),'') INTO prev;
   canon:=concat_ws(E'\n','v1',d.id,ms,day_cn,seq,'draw-v1',seed,prev,params::text,d.pool::text,result::text,labels::text);
   INSERT INTO public.draw_records(id,sid,is_test,at,created_ms,day,seq_day,params,pool,result,labels,seed,algo,prev_hash,hash)
   VALUES(d.id,d.sid,d.is_test,ts,ms,day_cn,seq,params,d.pool,result,labels,seed,'draw-v1',prev,encode(public.digest(canon,'sha256'),'hex'));
   UPDATE private.draw_schedule SET state='drawn',retry_at=NULL WHERE id=d.id;
   done:=done+1;
  EXCEPTION WHEN others THEN
   UPDATE private.draw_schedule SET state='error',attempts=attempts+1,retry_at=clock_timestamp()+make_interval(secs=>least(300,10*(attempts+1))) WHERE id=d.id;
   RAISE WARNING 'draw_due failed SQLSTATE %',SQLSTATE;
   failed:=failed+1;
  END;
 END LOOP;
 RETURN jsonb_build_object('completed',done,'failed',failed);
END $$;
REVOKE ALL ON FUNCTION private.draw_due() FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.draw_schedule_get(text),public.draw_schedule_list(text,integer),public.draw_schedule_cancel(text),public.draw_schedule_create(text,bigint,jsonb,jsonb,jsonb,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.draw_schedule_get(text),public.draw_schedule_list(text,integer),public.draw_schedule_cancel(text),public.draw_schedule_create(text,bigint,jsonb,jsonb,jsonb,text) TO anon;
NOTIFY pgrst,'reload schema';
COMMIT;
