-- 在 2026-12-10_jw_query.sql 之后执行。未指定范围的历史客户端继续使用 jw_query_start。
begin;
alter table private.jw_query_jobs add column if not exists scope jsonb;
create table if not exists private.jw_query_worker (
  singleton boolean primary key default true check (singleton),
  seen_at timestamptz not null
);
revoke all on private.jw_query_worker from public, anon;

-- 同一事务中复用原来的身份、并发、限频、加密和回执逻辑。范围不允许携带地址或账号。
create or replace function public.jw_query_start_selected(
  p_pwd text, p_sections text[], p_day date default null, p_first integer default null, p_last integer default null
) returns jsonb language plpgsql security definer set search_path=pg_catalog,public,private,pg_temp as $$
declare
  selected text[];
  job jsonb;
  request jsonb;
begin
  if public.auth_ok() is not true or nullif(public.auth_sid(),'') is null then
    return jsonb_build_object('ok',false,'reason','auth');
  end if;
  if coalesce(cardinality(p_sections),0) not between 1 and 64 or array_ndims(p_sections)<>1
     or exists (select 1 from unnest(p_sections) t(k) where k is null or (k not in
       ('grades','exams','timetable','enroll','notices','plan','delayed','social','other','rooms',
        'my_enrollment','credit_progress','level_scores','makeup_exams','profile','graduation',
        'retakes','textbooks','attendance','practice','changes','recognition','certificates',
        'evaluation','competitions') and k !~ '^personal_[a-f0-9]{12}$')) then
    return jsonb_build_object('ok',false,'reason','scope');
  end if;
  selected := array(select distinct k from unnest(p_sections) t(k) order by k);
  request := jsonb_build_object('sections',selected);
  if 'rooms'=any(selected) then
    if cardinality(selected)<>1 or p_day is null or p_day not between date '2000-01-01' and date '2100-12-31'
       or p_first is null or p_last is null or p_first<1 or p_last>24 or p_first>p_last then
      return jsonb_build_object('ok',false,'reason','scope');
    end if;
    request := request || jsonb_build_object('day',p_day,'first',p_first,'last',p_last);
  elsif p_day is not null or p_first is not null or p_last is not null then
    return jsonb_build_object('ok',false,'reason','scope');
  end if;
  if not exists (select 1 from private.jw_query_worker where seen_at>now()-interval '3 minutes') then
    return jsonb_build_object('ok',false,'reason','worker');
  end if;
  job := public.jw_query_start(p_pwd);
  if job->>'ok'='true' then
    update private.jw_query_jobs set scope=request where id=(job->>'job_id')::uuid;
    if not found then raise exception 'query job missing'; end if;
  end if;
  return job;
end $$;

-- 旧采集端只领取无范围任务，避免将单查扩大为全量。新端原子领取两种任务。
create or replace function private.jw_take(scoped boolean) returns jsonb
language plpgsql security definer set search_path=pg_catalog,public,private,pg_temp as $$
declare j private.jw_query_jobs%rowtype;
begin
  if public.auth_admin() is not true then return null; end if;
  if scoped then
    insert into private.jw_query_worker(singleton,seen_at) values(true,now())
    on conflict(singleton) do update set seen_at=excluded.seen_at
      where private.jw_query_worker.seen_at<now()-interval '30 seconds';
  end if;
  delete from private.jw_query_jobs where created_at<=now()-interval '1 hour';
  update private.jw_query_jobs set cipher=null,result=null,lease=null,reason=null,scope=null,state='expired'
    where expires_at<=now() and state<>'expired';
  select * into j from private.jw_query_jobs where state='pending' and expires_at>now()
    and (scoped or scope is null) order by created_at limit 1 for update skip locked;
  if not found then return null; end if;
  update private.jw_query_jobs set state='claimed',cipher=null where id=j.id;
  return jsonb_build_object('id',j.id,'sid',j.sid,'cipher',j.cipher) ||
    case when j.scope is null then '{}'::jsonb else jsonb_build_object('scope',j.scope) end;
end $$;
revoke all on function private.jw_take(boolean) from public, anon;
create or replace function public.jw_query_claim() returns jsonb
language sql security definer set search_path=pg_catalog,public,private,pg_temp as $$select private.jw_take(false)$$;
create or replace function public.jw_query_claim_scoped() returns jsonb
language sql security definer set search_path=pg_catalog,public,private,pg_temp as $$select private.jw_take(true)$$;
revoke all on function public.jw_query_start_selected(text,text[],date,integer,integer),
 public.jw_query_claim(),public.jw_query_claim_scoped() from public;
grant execute on function public.jw_query_start_selected(text,text[],date,integer,integer),
 public.jw_query_claim(),public.jw_query_claim_scoped() to anon;
notify pgrst,'reload schema';
commit;
