BEGIN;

CREATE TABLE IF NOT EXISTS public.tt_share_snapshots (
  id text PRIMARY KEY DEFAULT replace(gen_random_uuid()::text, '-', ''),
  owner_sid text NOT NULL,
  snapshot jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '30 days'
);

ALTER TABLE public.tt_share_snapshots ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'tt';

CREATE INDEX IF NOT EXISTS tt_share_owner_created
  ON public.tt_share_snapshots (owner_sid, created_at DESC);
CREATE INDEX IF NOT EXISTS tt_share_expires
  ON public.tt_share_snapshots (expires_at);
ALTER TABLE public.tt_share_snapshots ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tt_share_snapshots FROM PUBLIC, anon;

CREATE OR REPLACE FUNCTION public.tt_share_create(p_snapshot jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public AS $$
DECLARE
  sid text := public.auth_sid();
  item jsonb;
  found_id text;
  expiry timestamptz;
BEGIN
  IF NOT coalesce(public.auth_ok(), false) OR nullif(sid, '') IS NULL THEN
    RETURN jsonb_build_object('error', 'forbidden');
  END IF;
  IF p_snapshot IS NULL OR pg_column_size(p_snapshot) > 90000
    OR jsonb_typeof(p_snapshot) IS DISTINCT FROM 'object'
    OR (p_snapshot - ARRAY['v','term','wk','day','view','source','at','periods','courses']) <> '{}'::jsonb
    OR p_snapshot->>'v' IS DISTINCT FROM '1'
    OR coalesce(p_snapshot->>'term', '!') !~ '^([0-9]{4}-[0-9]{1,2}-[0-9]{1,2})?$'
    OR coalesce(p_snapshot->>'wk', '') !~ '^([1-9]|[12][0-9]|30)?$'
    OR coalesce(p_snapshot->>'day', '') !~ '^[0-6]$'
    OR coalesce(p_snapshot->>'view', '') NOT IN ('day', 'week')
    OR coalesce(p_snapshot->>'source', '') NOT IN ('个人课表', '公共课表', '本机课表', '分享课表')
    OR coalesce(p_snapshot->>'at', '') !~ '^[0-9]{13}$'
    OR coalesce(p_snapshot->>'periods', '') !~ '^1[2-4]$'
    OR jsonb_typeof(p_snapshot->'courses') IS DISTINCT FROM 'array'
  THEN RETURN jsonb_build_object('error', 'invalid'); END IF;
  IF jsonb_array_length(p_snapshot->'courses') > 350 THEN
    RETURN jsonb_build_object('error', 'invalid');
  END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(p_snapshot->'courses') LOOP
    IF jsonb_typeof(item) IS DISTINCT FROM 'object'
      OR (item - ARRAY['name','room','teacher','weeks','parity','day','start','end','ci']) <> '{}'::jsonb
      OR jsonb_typeof(item->'name') IS DISTINCT FROM 'string'
      OR length(item->>'name') NOT BETWEEN 1 AND 240
      OR (item ? 'teacher' AND jsonb_typeof(item->'teacher') IS DISTINCT FROM 'string')
      OR (item ? 'room' AND jsonb_typeof(item->'room') IS DISTINCT FROM 'string')
      OR (item ? 'weeks' AND jsonb_typeof(item->'weeks') IS DISTINCT FROM 'string')
      OR length(coalesce(item->>'teacher', '')) > 120
      OR length(coalesce(item->>'room', '')) > 240
      OR length(coalesce(item->>'weeks', '')) > 120
      OR coalesce(item->>'parity', '') NOT IN ('', 'odd', 'even')
      OR jsonb_typeof(item->'day') IS DISTINCT FROM 'number'
      OR coalesce(item->>'day', '') !~ '^[0-6]$'
      OR jsonb_typeof(item->'start') IS DISTINCT FROM 'number'
      OR coalesce(item->>'start', '') !~ '^([1-9]|1[0-4])$'
      OR jsonb_typeof(item->'end') IS DISTINCT FROM 'number'
      OR coalesce(item->>'end', '') !~ '^([1-9]|1[0-4])$'
      OR jsonb_typeof(item->'ci') IS DISTINCT FROM 'number'
      OR coalesce(item->>'ci', '') !~ '^([0-9]|1[0-5])$'
      OR (p_snapshot->>'view' = 'day' AND (item->>'day') IS DISTINCT FROM (p_snapshot->>'day'))
    THEN RETURN jsonb_build_object('error', 'invalid'); END IF;
    IF (item->>'end')::int < (item->>'start')::int THEN
      RETURN jsonb_build_object('error', 'invalid');
    END IF;
  END LOOP;

  -- Serialize creates per owner so retry deduplication and the write limit remain atomic.
  PERFORM pg_advisory_xact_lock(hashtextextended('tt_share:' || sid, 0));
  SELECT id, expires_at INTO found_id, expiry FROM public.tt_share_snapshots
    WHERE owner_sid = sid AND kind = 'tt' AND snapshot = p_snapshot AND expires_at > now()
    ORDER BY created_at DESC LIMIT 1;
  IF found_id IS NULL THEN
    IF (SELECT count(*) FROM public.tt_share_snapshots
        WHERE owner_sid = sid AND created_at >= now() - interval '1 day') >= 100 THEN
      RETURN jsonb_build_object('error', 'rate');
    END IF;
    INSERT INTO public.tt_share_snapshots (owner_sid, snapshot) VALUES (sid, p_snapshot)
      RETURNING id, expires_at INTO found_id, expiry;
  END IF;
  RETURN jsonb_build_object('ok', true, 'id', found_id, 'expiresAt', expiry);
END;
$$;

CREATE OR REPLACE FUNCTION public.tt_share_get(p_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, public AS $$
DECLARE
  body jsonb;
  expiry timestamptz;
BEGIN
  IF NOT coalesce(public.auth_ok(), false) THEN RETURN jsonb_build_object('error', 'forbidden'); END IF;
  IF p_id IS NULL OR p_id !~ '^[0-9a-f]{32}$' THEN RETURN jsonb_build_object('error', 'missing'); END IF;
  SELECT snapshot, expires_at INTO body, expiry FROM public.tt_share_snapshots WHERE id = p_id AND kind = 'tt';
  IF NOT FOUND THEN RETURN jsonb_build_object('error', 'missing'); END IF;
  IF expiry <= now() THEN RETURN jsonb_build_object('error', 'expired'); END IF;
  RETURN jsonb_build_object('ok', true, 'snapshot', body, 'expiresAt', expiry);
END;
$$;

CREATE OR REPLACE FUNCTION public.result_share_create(p_snapshot jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public AS $$
DECLARE
  sid text := public.auth_sid();
  item jsonb;
  found_id text;
  expiry timestamptz;
BEGIN
  IF NOT coalesce(public.auth_ok(), false) OR nullif(sid, '') IS NULL THEN
    RETURN jsonb_build_object('error', 'forbidden');
  END IF;
  IF p_snapshot IS NULL OR pg_column_size(p_snapshot) > 90000
    OR jsonb_typeof(p_snapshot) IS DISTINCT FROM 'object'
    OR (p_snapshot - ARRAY['title','sub','config','blocks','foot','rec','proof','taskSteps']) <> '{}'::jsonb
    OR jsonb_typeof(p_snapshot->'title') IS DISTINCT FROM 'string'
    OR length(p_snapshot->>'title') NOT BETWEEN 1 AND 500
    OR jsonb_typeof(p_snapshot->'config') IS DISTINCT FROM 'array'
    OR jsonb_typeof(p_snapshot->'blocks') IS DISTINCT FROM 'array'
    OR coalesce(p_snapshot->>'proof', '') !~ '^[a-zA-Z0-9_-]{0,80}$'
  THEN RETURN jsonb_build_object('error', 'invalid'); END IF;
  IF jsonb_array_length(p_snapshot->'config') > 50 OR jsonb_array_length(p_snapshot->'blocks') > 350 THEN
    RETURN jsonb_build_object('error', 'invalid');
  END IF;

  IF p_snapshot ? 'taskSteps' THEN
    IF jsonb_typeof(p_snapshot->'taskSteps') IS DISTINCT FROM 'array' THEN
      RETURN jsonb_build_object('error', 'invalid');
    END IF;
    IF jsonb_array_length(p_snapshot->'taskSteps') > 50
      OR EXISTS (SELECT 1 FROM jsonb_array_elements(p_snapshot->'taskSteps') AS step(value)
                 WHERE jsonb_typeof(value) <> 'string')
    THEN RETURN jsonb_build_object('error', 'invalid'); END IF;
  END IF;

  FOR item IN SELECT value FROM jsonb_array_elements(p_snapshot->'blocks') LOOP
    IF jsonb_typeof(item) IS DISTINCT FROM 'object'
      OR (item - ARRAY['label','lines']) <> '{}'::jsonb
      OR jsonb_typeof(item->'label') IS DISTINCT FROM 'string'
      OR jsonb_typeof(item->'lines') IS DISTINCT FROM 'array'
    THEN RETURN jsonb_build_object('error', 'invalid'); END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(item->'lines') AS line(value)
               WHERE jsonb_typeof(value) <> 'string')
    THEN RETURN jsonb_build_object('error', 'invalid'); END IF;
  END LOOP;

  PERFORM pg_advisory_xact_lock(hashtextextended('tt_share:' || sid, 0));
  SELECT id, expires_at INTO found_id, expiry FROM public.tt_share_snapshots
    WHERE owner_sid = sid AND kind = 'result' AND snapshot = p_snapshot AND expires_at > now()
    ORDER BY created_at DESC LIMIT 1;
  IF found_id IS NULL THEN
    IF (SELECT count(*) FROM public.tt_share_snapshots
        WHERE owner_sid = sid AND created_at >= now() - interval '1 day') >= 100 THEN
      RETURN jsonb_build_object('error', 'rate');
    END IF;
    INSERT INTO public.tt_share_snapshots (owner_sid, snapshot, kind) VALUES (sid, p_snapshot, 'result')
      RETURNING id, expires_at INTO found_id, expiry;
  END IF;
  RETURN jsonb_build_object('ok', true, 'id', found_id, 'expiresAt', expiry);
END;
$$;

CREATE OR REPLACE FUNCTION public.result_share_get(p_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, public AS $$
DECLARE
  body jsonb;
  expiry timestamptz;
BEGIN
  IF NOT coalesce(public.auth_ok(), false) THEN RETURN jsonb_build_object('error', 'forbidden'); END IF;
  IF p_id IS NULL OR p_id !~ '^[0-9a-f]{32}$' THEN RETURN jsonb_build_object('error', 'missing'); END IF;
  SELECT snapshot, expires_at INTO body, expiry FROM public.tt_share_snapshots WHERE id = p_id AND kind = 'result';
  IF NOT FOUND THEN RETURN jsonb_build_object('error', 'missing'); END IF;
  IF expiry <= now() THEN RETURN jsonb_build_object('error', 'expired'); END IF;
  RETURN jsonb_build_object('ok', true, 'snapshot', body, 'expiresAt', expiry);
END;
$$;

REVOKE ALL ON FUNCTION public.tt_share_create(jsonb), public.tt_share_get(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.tt_share_create(jsonb), public.tt_share_get(text) TO anon;
REVOKE ALL ON FUNCTION public.result_share_create(jsonb), public.result_share_get(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.result_share_create(jsonb), public.result_share_get(text) TO anon;
NOTIFY pgrst, 'reload schema';
COMMIT;

