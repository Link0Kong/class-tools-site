-- 本人教务查询。课表导入 RPC 与公共课表沿用原契约。
begin;
create schema if not exists private;
create table if not exists private.jw_query_jobs (
  id uuid primary key default gen_random_uuid(),
  sid text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '10 minutes',
  state text not null default 'pending',
  cipher text,
  lease uuid,
  result jsonb,
  reason text
);
revoke all on private.jw_query_jobs from public, anon;
create index if not exists jw_query_owner on private.jw_query_jobs(sid, created_at desc);
create index if not exists jw_query_pending on private.jw_query_jobs(created_at) where state='pending';

create or replace function public.jw_query_start(p_pwd text) returns jsonb
language plpgsql security definer set search_path=pg_catalog,public,private,pg_temp as $$
declare
  owner_id text := public.auth_sid();
  pub text;
  job uuid;
  used int;
  encrypted text;
  receipt uuid := gen_random_uuid();
begin
  if public.auth_ok() is not true or nullif(owner_id,'') is null then
    return jsonb_build_object('ok',false,'reason','auth');
  end if;
  if coalesce(length(p_pwd),0) not between 1 and 128 then
    return jsonb_build_object('ok',false,'reason','pwd');
  end if;
  perform pg_advisory_xact_lock(hashtext('jw_query'),hashtext(owner_id));
  select id into job from private.jw_query_jobs where sid=owner_id
    and state in ('pending','claimed') and expires_at>now() order by created_at desc limit 1;
  if found then return jsonb_build_object('ok',false,'reason','busy'); end if;
  select count(*) into used from private.jw_query_jobs where sid=owner_id
    and created_at>now()-interval '1 hour';
  if used>=3 then return jsonb_build_object('ok',false,'reason','rate'); end if;
  select pubkey into pub from public.agent_keys where id='tt_login'
    and seen_at>extract(epoch from now())*1000-180000;
  if nullif(pub,'') is null then return jsonb_build_object('ok',false,'reason','agent_offline'); end if;
  begin
    encrypted := encode(pgp_pub_encrypt(receipt::text || ':' || p_pwd,dearmor(pub)),'base64');
  exception when others then return jsonb_build_object('ok',false,'reason','encrypt');
  end;
  insert into private.jw_query_jobs(sid,cipher,lease) values(owner_id,encrypted,receipt) returning id into job;
  return jsonb_build_object('ok',true,'job_id',job);
end $$;

create or replace function public.jw_query_status(p_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog,public,private,pg_temp as $$
declare j private.jw_query_jobs%rowtype;
begin
  if public.auth_ok() is not true then return jsonb_build_object('ok',false,'reason','auth'); end if;
  select * into j from private.jw_query_jobs where id=p_id and sid=public.auth_sid();
  if not found or j.expires_at<=now() then
    return jsonb_build_object('ok',false,'reason','expired');
  end if;
  return jsonb_build_object('ok',true,'status',j.state,'reason',j.reason,'result',j.result);
end $$;

create or replace function public.jw_query_claim() returns jsonb
language plpgsql security definer set search_path=pg_catalog,public,private,pg_temp as $$
declare j private.jw_query_jobs%rowtype;
begin
  if public.auth_admin() is not true then return null; end if;
  delete from private.jw_query_jobs where created_at<=now()-interval '1 hour';
  update private.jw_query_jobs set cipher=null,result=null,lease=null,reason=null,state='expired'
    where expires_at<=now() and state<>'expired';
  select * into j from private.jw_query_jobs where state='pending' and expires_at>now()
    order by created_at limit 1 for update skip locked;
  if not found then return null; end if;
  update private.jw_query_jobs set state='claimed',cipher=null where id=j.id;
  return jsonb_build_object('id',j.id,'sid',j.sid,'cipher',j.cipher);
end $$;

create or replace function public.jw_query_finish(p_id uuid,p_lease uuid,p_result jsonb,p_reason text)
returns boolean language plpgsql security definer set search_path=pg_catalog,public,private,pg_temp as $$
begin
  if public.auth_admin() is not true then return false; end if;
  update private.jw_query_jobs set result=p_result,
    state=case when p_result is null then 'failed' else 'done' end,
    reason=case when p_reason in ('login','school','verification') then p_reason else null end,
    lease=null, expires_at=now()+interval '10 minutes'
    where id=p_id and lease=p_lease and state='claimed' and expires_at>now();
  return found;
end $$;
revoke all on function public.jw_query_start(text),public.jw_query_status(uuid),
  public.jw_query_claim(),public.jw_query_finish(uuid,uuid,jsonb,text) from public;
grant execute on function public.jw_query_start(text),public.jw_query_status(uuid),
  public.jw_query_claim(),public.jw_query_finish(uuid,uuid,jsonb,text) to anon;
notify pgrst,'reload schema';
commit;
