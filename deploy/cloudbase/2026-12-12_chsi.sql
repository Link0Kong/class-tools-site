-- Private encrypted archive. Account login alone cannot read the data, overwrite or remove it.
begin;
create schema if not exists private;
create table if not exists private.chsi_archive (
  owner_id text primary key, revision uuid not null default gen_random_uuid(),
  unlock_epoch uuid not null default gen_random_uuid(),
  proof_hash bytea not null, envelope jsonb not null, body text not null,
  originals text, share_files boolean not null default false, changed_at timestamptz not null default now()
);
alter table private.chsi_archive add column if not exists unlock_epoch uuid not null default gen_random_uuid();
create table if not exists private.chsi_pair (
  owner_id text primary key references private.chsi_archive(owner_id) on delete cascade,
  ticket text not null, expires_at timestamptz not null, sealed text
);
revoke all on private.chsi_archive,private.chsi_pair from public,anon;

create or replace function public.chsi_store(p_request jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,public,pg_temp as $$
declare
  who text := public.auth_sid();
  op text := p_request->>'op';
  proof text := p_request->>'proof';
  ticket_id text := p_request->>'ticket';
  verified bytea;
  current_doc private.chsi_archive%rowtype;
  payload text;
  new_revision uuid := gen_random_uuid();
  header jsonb := p_request->'header';
  file_mode text := p_request->>'files';
begin
  if public.auth_ok() is not true or nullif(who,'') is null then
    return '{"error":"auth"}';
  end if;
  if octet_length(p_request::text)>16777216 then return '{"error":"limit"}'; end if;
  perform pg_advisory_xact_lock(hashtext('chsi/v1'),hashtext(who));
  select * into current_doc from private.chsi_archive where owner_id=who;
  if op='header' then
    return jsonb_build_object('header',current_doc.envelope,'rev',current_doc.revision);
  end if;
  if op in ('pair','approve','claim') then
    if current_doc.owner_id is null or coalesce(ticket_id,'') !~ '^[0-9a-f]{64}$' then return '{"error":"expired"}'; end if;
    delete from private.chsi_pair where expires_at <= now();
    if op='pair' then
      insert into private.chsi_pair(owner_id,ticket,expires_at) values(who,ticket_id,now()+interval '2 minutes')
      on conflict(owner_id) do update set ticket=excluded.ticket,expires_at=excluded.expires_at,sealed=null;
      return '{"ok":true}';
    elsif op='claim' then
      delete from private.chsi_pair where owner_id=who and ticket=ticket_id and sealed is not null
        returning sealed into payload;
      if payload is not null then return jsonb_build_object('sealed',payload); end if;
      if exists(select from private.chsi_pair where owner_id=who and ticket=ticket_id) then return '{"pending":true}'; end if;
      return '{"error":"expired"}';
    end if;
  end if;
  if coalesce(proof,'') !~ '^[0-9a-f]{64}$' then return '{"error":"locked"}'; end if;
  verified:=sha256(convert_to(proof,'UTF8'));
  if current_doc.owner_id is not null then
    if verified is distinct from current_doc.proof_hash then return '{"error":"locked"}'; end if;
    if p_request->>'rev' is not null and current_doc.unlock_epoch::text is distinct from p_request->>'epoch'
      then return '{"error":"locked"}'; end if;
    if op='read' then
      return jsonb_build_object('rev',current_doc.revision,'epoch',current_doc.unlock_epoch,'header',current_doc.envelope,'body',current_doc.body,
        'originals',case when current_doc.share_files then current_doc.originals else null end,
        'enabled',current_doc.share_files,'kept',current_doc.originals is not null);
    end if;
    if op='originals' then return jsonb_build_object('originals',current_doc.originals); end if;
    if op='approve' then
      if coalesce(length(p_request->>'sealed'),0) not between 80 and 512 then return '{"error":"expired"}'; end if;
      update private.chsi_pair set sealed=p_request->>'sealed' where owner_id=who and ticket=ticket_id and sealed is null;
      if not found then return '{"error":"expired"}'; end if;
      return '{"ok":true}';
    end if;
    if current_doc.revision::text is distinct from p_request->>'rev' then return '{"error":"conflict"}'; end if;
    if op='delete' then
      delete from private.chsi_archive where owner_id=who;
      return '{"ok":true}';
    end if;
    if op='pause' then
      update private.chsi_archive set revision=new_revision,unlock_epoch=gen_random_uuid() where owner_id=who;
      delete from private.chsi_pair where owner_id=who;
      return '{"ok":true}';
    end if;
  elsif op is distinct from 'write' or p_request->>'rev' is not null then
    return '{"error":"conflict"}';
  end if;
  if op is distinct from 'write' or coalesce(file_mode,'') not in ('keep','replace','clear','paused')
    or jsonb_typeof(header) is distinct from 'object' or octet_length(header::text)>1024
    or coalesce(length(header->>'salt'),0)<>24 or coalesce(length(header->>'password'),0)<>96
    or coalesce(length(header->>'recovery'),0)<>96 or coalesce(length(p_request->>'body'),0) not between 60 and 4194304
    or (file_mode in ('replace','paused') and coalesce(length(p_request->>'originals'),0) not between 56 and 12000000)
    then return '{"error":"limit"}'; end if;
  insert into private.chsi_archive(owner_id,revision,proof_hash,envelope,body,originals,share_files)
    values(who,new_revision,verified,header,p_request->>'body',
      case when file_mode in ('replace','paused') then p_request->>'originals' when file_mode='keep' then current_doc.originals end,file_mode='replace')
    on conflict(owner_id) do update set revision=excluded.revision,envelope=excluded.envelope,body=excluded.body,
      originals=excluded.originals,share_files=excluded.share_files,changed_at=now()
    returning unlock_epoch into current_doc.unlock_epoch;
  return jsonb_build_object('rev',new_revision,'epoch',current_doc.unlock_epoch);
end $$;
revoke all on function public.chsi_store(jsonb) from public;
grant execute on function public.chsi_store(jsonb) to anon;
-- No portal credentials, client-selected identity or arbitrary URL. A site-approved
-- adapter must check a current grant for this account before returning records.
create or replace function public.chsi_official() returns jsonb
language plpgsql security definer set search_path=pg_catalog,public,pg_temp as $$
declare
  who text := public.auth_sid();
  result jsonb;
begin
  if public.auth_ok() is not true or nullif(who,'') is null then return '{"error":"auth"}'; end if;
  if to_regprocedure('private.chsi_authorized_records(text)') is null then
    return '{"authorized":false,"reason":"unavailable"}';
  end if;
  execute 'select private.chsi_authorized_records($1)' into result using who;
  if result->>'authorized'='true' and jsonb_typeof(result->'records')='array' then
    return jsonb_build_object('authorized',true,'records',result->'records');
  end if;
  return '{"authorized":false,"reason":"authorization_required"}';
end $$;
revoke all on function public.chsi_official() from public;
grant execute on function public.chsi_official() to anon;
notify pgrst,'reload schema';
commit;
