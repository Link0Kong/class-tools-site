-- 通知协议 V2。依赖 class_ids、notice_audience_visible、notice_lite_body。
-- 迁移不启动退役计时。五端可用并获发布确认后，由发布身份单独写入 starts_at。
begin;
create table if not exists private.n2_channel(
 singleton boolean primary key default true check(singleton), starts_at timestamptz
);
insert into private.n2_channel default values on conflict do nothing;
alter table private.n2_channel add column if not exists worker_sid text;
alter table private.n2_channel add column if not exists dispatch_at timestamptz;
create table if not exists private.n2_cards(
 notice_id text primary key references public.notices(id), blocks jsonb not null default '[]',
 revision bigint not null default 1
);
create table if not exists private.n2_actions(
 id uuid primary key default gen_random_uuid(), notice_id text not null references public.notices(id),
 original text not null, owner_id text not null, audience text not null, title text not null,
 kind text not null check(kind in ('signup','form','receipt','external')),
 spec jsonb not null, deadline bigint not null, revision bigint not null default 1,
 paused boolean not null default false, ai jsonb, correction jsonb, ai_rev bigint not null default 0
);
create index if not exists n2_a_notice on private.n2_actions(notice_id);
create table if not exists private.n2_grants(
 activity uuid references private.n2_actions(id), member_id text references private.class_ids(sid) on delete cascade,
 rights text[] not null, primary key(activity,member_id)
);
create table if not exists private.n2_submissions(
 activity uuid references private.n2_actions(id), member_id text not null, occurrence text not null default '',
 id uuid not null unique default gen_random_uuid(), revision bigint not null default 1,
 answer jsonb not null, state text not null, modified bigint not null, verifier text,
 primary key(activity,member_id,occurrence)
);
create table if not exists private.n2_alias(
 old_id text not null, activity uuid references private.n2_actions(id), primary key(old_id,activity)
);
create table if not exists private.n2_requests(
 member_id text, request_id uuid, fingerprint text not null, result jsonb, primary key(member_id,request_id)
);
create table if not exists private.n2_events(
 id uuid primary key default gen_random_uuid(), notice_id text not null, activity uuid,
 kind text not null, dedup text unique not null, due_at timestamptz not null default clock_timestamp(),
 urgent boolean not null default false
);
create index if not exists n2_event_due on private.n2_events(due_at);
revoke all on private.n2_channel,private.n2_cards,private.n2_actions,private.n2_grants,
 private.n2_submissions,private.n2_alias,private.n2_events,private.n2_requests from public,anon;

create or replace function private.n2_now() returns bigint language sql volatile as $$
 select floor(extract(epoch from clock_timestamp())*1000)::bigint
$$;
create or replace function public.notice_v1_available() returns boolean language sql stable
security definer set search_path=pg_catalog,private,pg_temp as $$
 select coalesce((select starts_at is null or now() < ((starts_at at time zone 'Asia/Shanghai') + interval '1 month') at time zone 'Asia/Shanghai'
 from private.n2_channel where singleton),false)
$$;
-- 旧版本列表失败会尝试直接查表，故同一时刻关闭旧读取策略。同步身份经专用 RPC 读取。
drop policy if exists nt_read on public.notices;
create policy nt_read on public.notices for select to anon using (
 public.auth_ok() and public.notice_v1_available() and (not hidden or public.auth_is_admin()) and public.notice_audience_visible(audience)
);
drop policy if exists n2_retire on public.notices;
create policy n2_retire on public.notices as restrictive for select to anon using(public.notice_v1_available());
drop policy if exists n2_insert on public.notices;
create policy n2_insert on public.notices as restrictive for insert to anon with check
 (public.auth_ok() and public.auth_is_admin() and public.notice_v1_available() and owner is distinct from 'notice-v2');
drop policy if exists n2_update on public.notices;
create policy n2_update on public.notices as restrictive for update to anon using
 (public.auth_ok() and public.auth_is_admin() and public.notice_v1_available() and owner is distinct from 'notice-v2')
 with check (owner is distinct from 'notice-v2');
create or replace function private.n2_group(raw text) returns jsonb language plpgsql immutable as $$
declare prefix constant text:='[[CLASS_NOTICE_V1]]';
begin
 if starts_with(raw,prefix) and jsonb_typeof(substr(raw,length(prefix)+1)::jsonb)='object' then return substr(raw,length(prefix)+1)::jsonb; end if;
 return null;
exception when invalid_text_representation then return null;
end $$;
create or replace function private.n2_override(raw text) returns jsonb language plpgsql immutable as $$
declare v jsonb;
begin
 v:=nullif(raw,'')::jsonb;
 if jsonb_typeof(v)='object' then return v - 'id' - 'items'; end if;
 return '{}';
exception when invalid_text_representation then return '{}';
end $$;
-- 投递和参与资格不使用“管理员可读所有通知”这个特例。
create or replace function private.n2_member(a text, who text) returns boolean language sql stable
set search_path=pg_catalog,private,pg_temp as $$
 select exists(select 1 from private.class_ids m where m.sid=who and
 (coalesce(a,'all')='all' or (a='admin' and m.is_admin) or
 (a='committee' and (coalesce(m.role,'')<>'' or coalesce(m.badge,'') like '%班委%')) or
 (a='league' and exists(select from private.class_league l where l.sid=who)) or
 a='sid:'||who or (a like 'set:%' and exists(select from private.class_audience u where u.sid=who and u.audience=substr(a,5))) or
 (a like 'seats:%' and m.seat::text=any(string_to_array(substr(a,7),',')))))
$$;
create or replace function private.n2_scope(a text) returns text language plpgsql immutable as $$
begin
 if a in ('all','committee','league','admin') or a ~ '^seats:[0-9]+(,[0-9]+)*$' then return a; end if;
 raise exception '请选择有效范围';
end $$;
create or replace function private.n2_rights(a private.n2_actions, who text) returns text[] language sql stable as $$
 select case when a.owner_id=who and public.auth_is_admin() then array['manage','details','stats','export']
 else coalesce((select rights from private.n2_grants where activity=a.id and member_id=who),'{}') end
$$;
create or replace function private.n2_event(n text,k text,key text,a uuid default null,
 due timestamptz default clock_timestamp(),urgent boolean default false)
returns void language sql as $$
 insert into private.n2_events(notice_id,kind,dedup,activity,due_at,urgent)
 values(n,k,key,a,due,urgent) on conflict(dedup) do nothing
$$;
create or replace function private.n2_changed() returns trigger language plpgsql
security definer set search_path=pg_catalog,private,pg_temp as $$
declare g jsonb; before_group jsonb; stamp text;
begin
 if tg_op='INSERT' then
   perform private.n2_event(new.id,'published','new:'||new.id);
   return new;
 end if;
 if new.archived or new.hidden then
   if new.archived then update private.n2_actions set paused=true,revision=revision+1 where notice_id=new.id and not paused; end if;
   return new;
 end if;
 if (new.body,new.override_json,new.title) is distinct from (old.body,old.override_json,old.title) then
   update private.n2_actions set ai=null,ai_rev=ai_rev+1 where notice_id=new.id;
   g:=coalesce(private.n2_group(new.body),'{}')||private.n2_override(new.override_json);
   before_group:=coalesce(private.n2_group(old.body),'{}')||private.n2_override(old.override_json);
   stamp:=new.id||':'||txid_current()::text;
   if (g->'deadline',g->'eventAt',g->'location',g->'courseAnchor',g->'signupWindows')
    is distinct from (before_group->'deadline',before_group->'eventAt',before_group->'location',before_group->'courseAnchor',before_group->'signupWindows') then
     perform private.n2_event(new.id,'changed',stamp,null,clock_timestamp(),true);
   end if;
 end if;
 return new;
end $$;
drop trigger if exists n2_changes on public.notices;
create trigger n2_changes after insert or update on public.notices for each row execute function private.n2_changed();

-- 采集条目也提供模块投影。附件编号保留为原始下标，避免在列表里重复内联二进制。
create or replace function private.n2_blocks(g jsonb,raw text) returns jsonb language sql immutable as $$
 select case when g is null then jsonb_build_array(jsonb_build_object('id','body','type','text','version',1,'text',coalesce(raw,'')))
 else coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
  'id',coalesce(nullif(v->>'id',''),'source-'||idx),'version',1,'type',case v->>'kind'
   when 'img' then 'image' when 'link' then 'link' when 'file' then 'file' when 'table' then 'table' else 'text' end,
  'text',coalesce(nullif(v->>'text',''),v->>'name',v->>'caption',v->>'realTitle','请查看通知原文'),
  'url',case when coalesce(v->>'url',v->>'src') like 'https://%' then coalesce(v->>'url',v->>'src') end,
  'sourceIndex',idx-1,'lazy',v->'lazy')) order by idx)
  from jsonb_array_elements(case when jsonb_typeof(g->'items')='array' then g->'items' else '[]' end)
    with ordinality as items(v,idx)),'[]'::jsonb) end
$$;

-- V2 返回结构化对象。保留采集的原始条目次序，以便按相同序号延迟读取附件。
create or replace function public.notice_v2_rows(p_id text default null,p_device text default null) returns jsonb
language plpgsql stable security definer set search_path=pg_catalog,private,pg_temp as $$
begin
 if public.auth_ok() is not true then raise exception 'unauthorized' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(
   (to_jsonb(n)-'owner'-'edited_by'-'body') ||
   jsonb_build_object('version',2,'noticeId',n.id,'revision',greatest(n.ts,n.edited_at),
     'serverPush',p_device is not null and exists(select from public.push_tokens t,private.n2_channel ch
       where t.sid=public.auth_sid() and t.token=p_device and t.app_version like '%+n2' and ch.dispatch_at<=now()
         and t.provider in ('oppo','vivo','harmony') and private.n2_member(n.audience,t.sid)),
     'summary',coalesce(g.data->>'summary',g.data->>'aiSummary',case when g.data is null then left(n.body,240) else n.title end),
     'payload',g.data,'body',case when g.data is null then n.body else '' end,
     'blocks',coalesce(c.blocks,private.n2_blocks(g.data,n.body)),'activityIds',coalesce(
       (select jsonb_agg(a.id) from private.n2_actions a where a.notice_id=n.id and
        (public.auth_is_admin() or private.n2_member(a.audience,public.auth_sid()) or cardinality(private.n2_rights(a,public.auth_sid()))>0)),'[]'))
    order by n.ts,n.id)
   from public.notices n left join private.n2_cards c on c.notice_id=n.id
   cross join lateral (select private.n2_group(case when p_id is null then public.notice_lite_body(n.body) else n.body end) data) g
   where (p_id is null or n.id=p_id) and not n.archived and (not n.hidden or public.auth_is_admin()) and public.notice_audience_visible(n.audience)),'[]');
end $$;
revoke all on function public.notice_v2_rows(text,text) from public;
grant execute on function public.notice_v2_rows(text,text) to anon;

create or replace function private.n2_spec(s jsonb,k text) returns jsonb language plpgsql as $$
declare f jsonb; seen text[]:='{}';
begin
 if jsonb_typeof(s) is distinct from 'object' or length(s::text)>32000 or
 jsonb_typeof(s->'fields') is distinct from 'array' or jsonb_typeof(s->'slots') is distinct from 'array' or
 jsonb_array_length(s->'fields')>40 or jsonb_array_length(s->'slots')>40 then raise exception '配置不合法'; end if;
 if length(coalesce(s->>'occurrence',''))>80 or (s ? 'opens' and coalesce(s->>'opens','') !~ '^[0-9]{1,15}$') then raise exception '开放时间或期次错误'; end if;
 if k='signup' and jsonb_array_length(s->'slots')=0 then raise exception '请设置场次'; end if;
 if k='external' and jsonb_array_length(s->'fields')<>0 then raise exception '该类型不允许附加问题'; end if;
 if k<>'signup' and jsonb_array_length(s->'slots')<>0 then raise exception '该类型不允许设置场次'; end if;
 if k='form' and jsonb_array_length(s->'fields')=0 then raise exception '请添加表单问题'; end if;
 if k='external' and coalesce(s->>'url','') !~ '^https://[^[:space:]]+$' then raise exception '需要 HTTPS 收集表链接'; end if;
 for f in select value from jsonb_array_elements((s->'fields')||(s->'slots')) loop
   if coalesce(f->>'id','') !~ '^[a-zA-Z0-9_-]{1,60}$' or f->>'id'=any(seen)
      or f->>'id' in ('__proto__','constructor','prototype') or length(trim(coalesce(f->>'label',''))) not between 1 and 160 then raise exception '问题或场次标识、名称无效'; end if;
   seen:=array_append(seen,f->>'id');
 end loop;
 for f in select value from jsonb_array_elements(s->'slots') loop
   if coalesce(f->>'limit','') !~ '^[1-9][0-9]{0,4}$' then raise exception '名额须为正整数'; end if;
 end loop;
 for f in select value from jsonb_array_elements(s->'fields') loop
   if coalesce(f->>'version','1')<>'1' or coalesce(f->>'type','') not in ('text','choice','number','date') or
     (f->>'type'='choice' and (jsonb_typeof(f->'options') is distinct from 'array' or jsonb_array_length(f->'options') not between 1 and 80
     or exists(select from jsonb_array_elements(f->'options') o where jsonb_typeof(o)<>'string' or length(trim(o#>>'{}')) not between 1 and 160)))
     or jsonb_typeof(f->'required') is distinct from 'boolean' then raise exception '问题类型或选项无效'; end if;
 end loop;
 return s;
end $$;

create or replace function private.n2_project(a private.n2_actions, who text, admin boolean)
returns jsonb language plpgsql stable set search_path=pg_catalog,private,pg_temp as $$
declare rights text[]:=private.n2_rights(a,who); sub private.n2_submissions; cap jsonb;
 can_join boolean:=private.n2_member(a.audience,who); n public.notices; req jsonb;
begin
 select * into n from public.notices where id=a.notice_id;
 select * into sub from private.n2_submissions where activity=a.id and member_id=who and occurrence=coalesce(a.spec->>'occurrence','');
 if not (admin or cardinality(rights)>0 or sub.id is not null or (can_join and not n.hidden and not n.archived and not a.paused)) then return null; end if;
 select coalesce(jsonb_object_agg(slot,cnt),'{}') into cap from
  (select answer->>'slot' slot,count(*) cnt from private.n2_submissions where activity=a.id and state<>'withdrawn'
    and answer->>'slot' is not null group by 1) t;
 req:=coalesce(a.correction,a.ai,'{"mode":"unknown"}');
 return jsonb_build_object('interactionId',a.id,'noticeId',a.notice_id,'title',a.title,'kind',a.kind,
  'version',1,'spec',a.spec,'deadline',a.deadline,'revision',a.revision,'requirement',req->>'mode',
  'required',case when req->>'mode'='required' then can_join when req->>'mode'='targeted'
   then can_join and private.n2_member(req->>'target',who) else false end,
  'ai',case when admin then req end,'rights',rights,'canJoin',can_join,'counts',case when a.kind='signup' then cap end,
  'paused',a.paused or n.hidden or n.archived,'mine',case when sub.id is not null then
  jsonb_build_object('status',sub.state,'revision',sub.revision,'answer',sub.answer,'id',sub.id,'modified',sub.modified) end,
  'grants',case when admin then (select coalesce(jsonb_agg(jsonb_build_object('seat',m.seat,'rights',g.rights)),'[]')
   from private.n2_grants g join private.class_ids m on m.sid=g.member_id where g.activity=a.id) end);
end $$;

create or replace function private.n2_submit(a private.n2_actions,who text,p jsonb)
returns jsonb language plpgsql set search_path=pg_catalog,private,pg_temp as $$
declare old private.n2_submissions; occ text:=coalesce(a.spec->>'occurrence',''); f jsonb;
 ans jsonb:=p->'answer'; fields jsonb; val text; maximum int; newstate text; current_ms bigint:=n2_now();
begin
 if exists(select from jsonb_array_elements(a.spec->'fields') question where coalesce(question->>'version','1')<>'1' or
    question->>'type' not in ('text','date','number','choice')) then raise exception '请使用新版网页办理'; end if;
 if current_ms>=a.deadline or current_ms<coalesce((a.spec->>'opens')::bigint,0) then raise exception '尚未开始或已截止'; end if;
 if not n2_member(a.audience,who) then raise exception '无参与资格'; end if;
 select * into old from n2_submissions where activity=a.id and member_id=who and occurrence=occ;
 if (p->>'revision')::bigint is distinct from a.revision or
  (p->>'mineRevision')::bigint is distinct from coalesce(old.revision,0) then raise exception '内容在其他设备上已更新，请刷新后重试'; end if;
 if p->>'op'='withdraw' then
   if old.id is null or old.state='withdrawn' then raise exception '没有有效提交'; end if;
   newstate:='withdrawn'; ans:='{}';
 else
   if a.paused or exists(select from public.notices where id=a.notice_id and (hidden or archived)) then raise exception '当前已暂停'; end if;
   if jsonb_typeof(ans) is distinct from 'object' or length(ans::text)>32000 then raise exception '无效提交'; end if;
   if a.kind='signup' then
     select (value->>'limit')::int into maximum from jsonb_array_elements(a.spec->'slots') where value->>'id'=ans->>'slot';
     if maximum is null then raise exception '请选择有效场次'; end if;
     if (select count(*) from n2_submissions where activity=a.id and occurrence=occ and member_id<>who and state<>'withdrawn'
       and answer->>'slot'=ans->>'slot')>=maximum then raise exception '该场次已满，原报名不变'; end if;
   end if;
   fields:=coalesce(ans->'fields','{}');
   if jsonb_typeof(fields)<>'object' or exists(select from jsonb_object_keys(fields) key where not exists
    (select from jsonb_array_elements(a.spec->'fields') where value->>'id'=key)) then raise exception '表单字段已变更'; end if;
   for f in select value from jsonb_array_elements(a.spec->'fields') loop
     val:=trim(coalesce(fields->>(f->>'id'),''));
     if (f->>'required')::boolean and val='' then raise exception '请填写必填项'; end if;
     if val<>'' and (length(val)>2000 or jsonb_typeof(fields->(f->>'id'))<>'string' or val<>(fields->>(f->>'id')) and f->>'type'='choice'
      or (f->>'type'='choice' and not ((f->'options') ? val))
      or (f->>'type'='number' and val !~ '^-?[0-9]+([.][0-9]+)?$')
      or (f->>'type'='date' and val !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')) then raise exception '请检查填写内容'; end if;
     if f->>'type'='date' and val<>'' then perform val::date; end if;
   end loop;
   ans:=jsonb_build_object('fields',fields,'slot',case when a.kind='signup' then ans->>'slot' end);
   newstate:=case when a.kind='external' then 'self' else 'submitted' end;
 end if;
 insert into n2_submissions(activity,member_id,occurrence,answer,state,modified) values(a.id,who,occ,ans,newstate,current_ms)
 on conflict(activity,member_id,occurrence) do update set revision=n2_submissions.revision+1,answer=excluded.answer,state=excluded.state,modified=excluded.modified,verifier=null;
 return jsonb_build_object('ok',true,'state',newstate);
end $$;

create or replace function private.n2_write(p jsonb,who text,admin boolean) returns jsonb language plpgsql
set search_path=pg_catalog,private,pg_temp as $$
<<n2_write>>
declare op text:=p->>'op'; act private.n2_actions; card public.notices; code text:=p->>'noticeId';
 aid uuid:=(p->>'interactionId')::uuid; title text:=trim(p->>'title'); action_title text:=trim(p->>'actionTitle');
 scope text; spec jsonb; req jsonb; row_item jsonb; rights text[]; body jsonb; blocks jsonb; record_id text;
 target text; oldrev bigint; stamp bigint:=n2_now(); publish boolean:=op='publish'; k text:=p->>'kind';
 deadline bigint:=(p->>'deadline')::bigint; event_kind text; block_item jsonb;
begin
 if op in ('publish','attach','grant','verify','relink','hide','correct','editNotice') and not admin then raise exception '需要管理员权限'; end if;
 if publish or op='editNotice' then
   blocks:=p->'blocks'; scope:=n2_scope(p->>'audience');
   if coalesce(length(title),0) not between 1 and 120 or jsonb_typeof(blocks) is distinct from 'array'
    or jsonb_array_length(blocks)>80 or length(blocks::text)>128000 then raise exception '标题或模块无效'; end if;
   if exists(select from jsonb_array_elements(blocks) item group by item->>'id' having count(*)>1) then raise exception '模块编号重复'; end if;
   for block_item in select value from jsonb_array_elements(blocks) loop
     if coalesce(block_item->>'type','') not in ('text','image','file','table','location','time','contact','link','task')
      or coalesce(block_item->>'id','')='' or block_item->>'version' is distinct from '1' or coalesce(block_item->>'text','')=''
      or (block_item->>'type' in ('file','link','image') and coalesce(block_item->>'url','') !~ '^https://[^[:space:]]+$')
      then raise exception '不支持的模块或链接'; end if;
   end loop;
   if publish then code:='auto_v2_'||replace(gen_random_uuid()::text,'-','');
   else
     select * into card from public.notices where id=code and owner='notice-v2' for update;
     if not found or greatest(card.edited_at,card.ts) is distinct from (p->>'revision')::bigint then raise exception '通知已变更'; end if;
   end if;
   body:=jsonb_build_object('id',substr(code,6),'title',title,'source','班级发布','summary',left(p->>'summary',2000),
     'aiSummary',left(p->>'summary',2000),'publishedAt',clock_timestamp(),'actionable',true,'items',coalesce((
      select jsonb_agg(jsonb_build_object('kind',case item->>'type' when 'image' then 'img' when 'file' then 'file' when 'link' then 'link' else 'text' end,
       'text',item->>'text','name',item->>'text','src',item->>'url','url',item->>'url')) from jsonb_array_elements(blocks) x(item)),'[]'));
   if publish then
     insert into public.notices(id,title,owner,author,body,audience,ts,archived,hidden,attachments,pin,imp)
     values(code,title,'notice-v2','管理员','[[CLASS_NOTICE_V1]]'||body::text,scope,stamp,false,false,'',false,false);
   else
     update public.notices set title=n2_write.title,body='[[CLASS_NOTICE_V1]]'||n2_write.body::text,audience=scope,edited_at=stamp where id=code;
   end if;
   if not publish and (select jsonb_agg(x->>'text') from jsonb_array_elements(blocks) x where x->>'type' in ('location','time'))
     is distinct from (select jsonb_agg(x->>'text') from n2_cards c,jsonb_array_elements(c.blocks) x
       where c.notice_id=code and x->>'type' in ('location','time')) then
     perform n2_event(code,'changed',code||':edit:'||stamp,null,clock_timestamp(),true);
   end if;
   insert into n2_cards(notice_id,blocks) values(code,blocks)
    on conflict(notice_id) do update set blocks=excluded.blocks,revision=n2_cards.revision+1;
   if op='editNotice' or nullif(k,'') is null then return jsonb_build_object('ok',true,'noticeId',code); end if;
 end if;
 if op='hide' then
   update public.notices set hidden=(p->>'hidden')::boolean,edited_at=stamp where id=code;
   if not found then raise exception '通知不存在'; end if;
   return '{"ok":true}';
 end if;
 if not publish and op<>'attach' then
   select * into act from n2_actions where id=aid for update;
   if not found then raise exception '活动不存在'; end if;
   if op in ('submit','withdraw') then return n2_submit(act,who,p); end if;
   rights:=n2_rights(act,who);
   if not admin and not ('manage'=any(rights)) then raise exception '无管理权限'; end if;
   if (p->>'revision')::bigint is distinct from act.revision then raise exception '配置已更新，请刷新'; end if;
   code:=act.notice_id;
   if op='verify' then
     if act.kind<>'external' or not ('details'=any(rights)) then raise exception '核实外部办理需要明细权限'; end if;
     update n2_submissions set state='verified',verifier=who,modified=stamp,revision=revision+1
      where activity=aid and id=(p->>'submissionId')::uuid and state='self' and revision=(p->>'mineRevision')::bigint;
     if not found then raise exception '提交状态已变化'; end if;
     return '{"ok":true}';
   elsif op='grant' then
     if jsonb_typeof(p->'grants') is distinct from 'array' then raise exception '授权无效'; end if;
     delete from n2_grants where activity=aid;
     for row_item in select value from jsonb_array_elements(p->'grants') loop
       select sid into strict target from class_ids where seat=(row_item->>'seat')::int and is_test is not distinct from (select is_test from class_ids where sid=who);
       rights:=array(select distinct jsonb_array_elements_text(row_item->'rights'));
       if not rights <@ array['manage','stats','details','export'] then raise exception '权限无效'; end if;
       insert into n2_grants values(aid,target,rights);
     end loop;
     update n2_actions set revision=revision+1 where id=aid;
   elsif op='relink' then
     if not exists(select from public.notices where id=p->>'target' and not archived and not hidden) then raise exception '目标不可用'; end if;
     insert into n2_alias values(code,aid) on conflict do nothing;
     update n2_actions set notice_id=p->>'target',paused=false,revision=revision+1,ai=null,ai_rev=ai_rev+1 where id=aid;
     update n2_events set notice_id=p->>'target' where activity=aid and due_at>now();
     update public.notices set edited_at=greatest(stamp,edited_at+1) where id in (code,p->>'target');
   elsif op='correct' then
     req:=p->'requirement';
     if coalesce(req->>'mode','') not in ('required','optional','targeted','unknown','auto') then raise exception '参与要求无效'; end if;
     if req->>'mode'='targeted' then
       if req->>'target'='all' then raise exception '请指定成员范围'; end if;
       perform n2_scope(req->>'target');
     end if;
     update n2_actions set correction=case when req->>'mode'='auto' then null else req end,revision=revision+1 where id=aid;
   elsif op='pause' then
     update n2_actions set paused=(p->>'paused')::boolean,revision=revision+1 where id=aid;
     if (p->>'paused')::boolean then perform n2_event(code,'paused',aid||':pause:'||act.revision,aid,clock_timestamp(),true);
     else perform n2_event(code,'opened',aid||':resume:'||act.revision,aid); end if;
   elsif op<>'configure' then raise exception '未知操作';
   end if;
   if op<>'configure' then return '{"ok":true}'; end if;
   k:=act.kind;
 end if;
 if op not in ('publish','attach','configure') or op is null then raise exception '操作无效'; end if;
 select * into card from public.notices where id=code and not archived and not hidden for update;
 if not found or k is null or k not in ('signup','form','external','receipt') or coalesce(length(action_title),0) not between 1 and 120
  or deadline is null or deadline<=n2_now() then raise exception '请检查通知、交互名称及截止时间'; end if;
 spec:=n2_spec(p->'spec',k);
 if coalesce((spec->>'opens')::bigint,0)>=deadline then raise exception '开放时间不得晚于截止'; end if;
 if op='configure' then
   if act.deadline<=stamp and not admin then raise exception '已截止的活动需管理员重开'; end if;
   if spec->>'occurrence' is distinct from act.spec->>'occurrence' then raise exception '不可更换期次'; end if;
   if exists(select from (select answer->>'slot' sid,count(*) cnt from n2_submissions where activity=aid and state<>'withdrawn' group by 1) x
      where x.sid is not null and x.cnt>coalesce((select (value->>'limit')::int from jsonb_array_elements(spec->'slots') where value->>'id'=x.sid),0)) then raise exception '名额不能少于现有报名'; end if;
   update n2_actions set title=action_title,spec=n2_write.spec,deadline=n2_write.deadline,revision=revision+1,ai=null,ai_rev=ai_rev+1 where id=aid;
   if spec->'opens' is distinct from act.spec->'opens' then
     delete from n2_events where activity=aid and kind='opened' and due_at>now();
     perform n2_event(code,'opened',aid||':open:'||act.revision,aid,to_timestamp(greatest(stamp,coalesce((spec->>'opens')::bigint,0))/1000.0));
   end if;
   if deadline<>act.deadline or spec->'slots' is distinct from act.spec->'slots' then
     perform n2_event(code,'changed',aid||':edit:'||act.revision,aid,clock_timestamp(),true);
   end if;
 else
   insert into n2_actions(notice_id,original,owner_id,audience,title,kind,spec,deadline)
     values(code,code,who,coalesce(card.audience,'all'),action_title,k,spec,deadline) returning id into aid;
   if not publish or coalesce((spec->>'opens')::bigint,0)>stamp then
     perform n2_event(code,'opened',aid||':open',aid,to_timestamp(greatest(stamp,coalesce((spec->>'opens')::bigint,0))/1000.0));
   end if;
 end if;
 if not publish then update public.notices set edited_at=greatest(stamp,coalesce(edited_at,0)+1) where id=code; end if;
 delete from n2_events where activity=aid and kind='due' and due_at>now();
 if deadline-stamp>60000 then
   perform n2_event(code,'due',aid||':due:'||deadline,aid,to_timestamp(greatest(deadline-3600000,stamp+(deadline-stamp)/2,coalesce((spec->>'opens')::bigint,0))/1000.0));
 end if;
 return jsonb_build_object('ok',true,'noticeId',code,'interactionId',aid);
end $$;

create or replace function public.notice_v2(p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,private,pg_temp as $$
<<notice_v2>>
declare who text:=public.auth_sid(); admin boolean:=public.auth_is_admin() is true;
 op text:=p->>'op'; act n2_actions; r text[]; actions jsonb; details jsonb; result jsonb; request_id uuid; saved n2_requests;
begin
 if public.auth_ok() is not true or nullif(who,'') is null then raise exception '请重新登录'; end if;
 if op='list' then
   select coalesce(jsonb_agg(x.obj order by x.ts desc) filter(where x.obj is not null),'[]') into actions
    from (select n2_project(a,who,admin) obj,a.deadline ts from n2_actions a) x;
   return jsonb_build_object('ok',true,'version',2,'admin',admin,'now',n2_now(),'actions',actions,
    'aliases',coalesce((select jsonb_agg(jsonb_build_object('old',h.old_id,'id',h.activity)) from n2_alias h
       where exists(select from jsonb_array_elements(actions) x where x->>'interactionId'=h.activity::text)),'[]'),
    'notices',public.notice_v2_rows());
 end if;
 if op in ('details','stats','export') then
    select * into act from n2_actions where id=(p->>'interactionId')::uuid;
    if not found then raise exception '活动不可用'; end if;
    r:=n2_rights(act,who);
    if not (op=any(r)) then raise exception '无权访问'; end if;
    select coalesce(jsonb_object_agg(state,cnt),'{}') into actions from
     (select state,count(*) cnt from n2_submissions where activity=act.id group by state)t;
    if op<>'stats' then
     select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'seat',m.seat,'name',m.name,'answer',s.answer,
      'revision',s.revision,'status',s.state,'modified',s.modified) order by s.modified),'[]') into details
      from n2_submissions s join class_ids m on m.sid=s.member_id where activity=act.id and s.state<>'withdrawn';
    end if;
    return jsonb_build_object('ok',true,'counts',case when 'stats'=any(r) then actions else '{}' end,'rows',details);
 end if;
 if op not in ('publish','editNotice','submit','withdraw','configure','pause','relink','grant','verify','attach','hide','correct')
   or op is null or length(p::text)>180000 then raise exception '无效请求'; end if;
 request_id:=(p->>'requestId')::uuid;
 if request_id is null then raise exception '缺少请求编号'; end if;
 insert into n2_requests(member_id,request_id,fingerprint) values(who,request_id,md5(p::text)) on conflict do nothing;
 if not found then
   select * into strict saved from n2_requests x where x.member_id=who and x.request_id=notice_v2.request_id;
   if saved.fingerprint<>md5(p::text) then raise exception '请求编号冲突'; end if;
   return saved.result;
 end if;
 result:=n2_write(p,who,admin);
 update n2_requests x set result=notice_v2.result where x.member_id=who and x.request_id=notice_v2.request_id;
 return result;
exception when raise_exception then return jsonb_build_object('ok',false,'reason',sqlerrm);
 when data_exception or no_data_found or too_many_rows or unique_violation or not_null_violation then
   return jsonb_build_object('ok',false,'reason','参数、座号或选项无效，请检查后重试');
end $$;
revoke all on function public.notice_v2(jsonb) from public;
grant execute on function public.notice_v2(jsonb) to anon;

-- 只在过渡期为旧读者追加网页办理入口。保留 items 既有顺序与附件编号。
create or replace function public.class_notices_meta() returns jsonb language plpgsql stable
security definer set search_path=pg_catalog,private,pg_temp as $$
declare out_rows jsonb:='[]'; n jsonb; g jsonb; a jsonb; url text; hints jsonb; config n2_channel;
begin
 if public.auth_ok() is not true then raise exception 'unauthorized' using errcode='42501'; end if;
 if not public.notice_v1_available() then return '[]'; end if;
 select * into config from n2_channel;
 for n in select value from jsonb_array_elements(public.notice_v2_rows()) loop
   g:=nullif(n->'payload','null');
   if jsonb_array_length(n->'activityIds')>0 then
     hints:='[]';
     for a in select to_jsonb(x) from n2_actions x where n->'activityIds' ? x.id::text and not x.paused loop
       url:='https://tool.furina.fun/?ntv2='||(a->>'id');
       hints:=hints||jsonb_build_array(jsonb_build_object('kind','link','name','打开新版网页办理','url',url,'text',
        (a->>'title')||' · 截止 '||to_char(to_timestamp((a->>'deadline')::bigint/1000.0) at time zone 'Asia/Shanghai','MM-DD HH24:MI')||
        '，请升级或通过网页办理 '||url||case when config.starts_at is not null then '（旧版停用 '||to_char((config.starts_at at time zone 'Asia/Shanghai')+interval '1 month','YYYY-MM-DD HH24:MI')||'）' else '' end));
     end loop;
     if g is null then
       n:=jsonb_set(n,'{body}',to_jsonb(coalesce(n->>'body','')||E'\n'||coalesce((select string_agg(value->>'text',E'\n') from jsonb_array_elements(hints)),'')));
     else
       g:=jsonb_set(g,'{items}',coalesce(g->'items','[]')||hints);
     end if;
   end if;
   out_rows:=out_rows||jsonb_build_array((n-'serverPush'-'summary'-'payload'-'blocks'-'version'-'noticeId'-'revision'-'activityIds')||
    jsonb_build_object('body',case when g is null then n->>'body' else '[[CLASS_NOTICE_V1]]'||g::text end));
 end loop;
 return out_rows;
end $$;
revoke all on function public.class_notices_meta() from public;
grant execute on function public.class_notices_meta() to anon;

-- 既有管理入口也通过鉴权 RPC 修改，避免停读后 UPDATE 静默影响零行。
create or replace function public.notice_v2_patch(p_id text, patch jsonb, expected bigint default null) returns jsonb
language plpgsql security definer set search_path=pg_catalog,private,pg_temp as $$
declare stamp bigint:=n2_now(); n public.notices;
begin
 if public.auth_ok() is not true or public.auth_is_admin() is not true then raise insufficient_privilege; end if;
 select * into n from public.notices where id=p_id and not archived for update;
 if not found or (expected is not null and expected<>coalesce(n.edited_at,0)) then return '[]'; end if;
 if jsonb_typeof(patch)<>'object' or length(patch::text)>180000 or
   (patch ? 'override_json' and jsonb_typeof((patch->>'override_json')::jsonb)<>'object') then raise exception '管理参数错误'; end if;
 if patch ? 'body' and (n.owner in ('auto','notice-v2') or n2_group(patch->>'body') is not null) then
   raise exception '请在新版通知管理中编辑正文'; end if;
 update public.notices set edited_at=greatest(stamp,coalesce(n.edited_at,0)+1),edited_by=public.auth_sid(),
  hidden=coalesce((patch->>'hidden')::boolean,n.hidden),archived=coalesce((patch->>'archived')::boolean,n.archived),
  title=coalesce(patch->>'title',n.title),body=coalesce(patch->>'body',n.body),override_json=coalesce(patch->>'override_json',n.override_json)
 where id=p_id returning edited_at into stamp;
 return jsonb_build_array(jsonb_build_object('id',p_id,'edited_at',stamp));
end $$;
revoke all on function public.notice_v2_patch(text,jsonb,bigint) from public;
grant execute on function public.notice_v2_patch(text,jsonb,bigint) to anon;

-- 单独的签名不能依赖即将关闭的 V1 查询。
create or replace function public.notice_v2_signature() returns jsonb
language sql stable security definer set search_path=pg_catalog,private,pg_temp as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'ts',ts,'hidden',hidden,'edited_at',edited_at)
 order by ts,id),'[]') from public.notices where public.auth_ok() and not archived
 and (not hidden or public.auth_is_admin()) and public.notice_audience_visible(audience)
$$;

-- 同步仍用已有服务账号。迁移后由运维绑定该账号，未绑定时不允许读取或确认任何设备任务。
create or replace function private.n2_worker() returns boolean language sql stable as $$
 select public.auth_ok() and public.auth_is_admin() and exists(select from private.n2_channel
 where worker_sid=public.auth_sid())
$$;
create or replace function public.notice_v2_sync(p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,private,pg_temp as $$
declare op text:=p->>'op'; v jsonb:=p->'data'; key text:=p->>'id'; target text:=p->>'target';
 changed text; moved uuid; stamp bigint:=n2_now();
begin
 if op='probe' then return jsonb_build_object('ready',n2_worker()); end if;
 if n2_worker() is not true then raise insufficient_privilege; end if;
 if op='scan' then
   return (select coalesce(jsonb_agg(t),'[]') from (select id,archived,ts,title,body,author,audience,attachments
     from public.notices where owner='auto' and starts_with(id,'auto_') order by id limit 50 offset (p->>'offset')::int)t);
 end if;
 if key is null or not starts_with(key,'auto_') then raise exception '同步编号无效'; end if;
 if op='create' then
   insert into public.notices(id,owner,ts,archived,title,body,author,audience,attachments,pin,imp)
   values(key,'auto',(v->>'ts')::bigint,false,v->>'title',v->>'body',v->>'author',v->>'audience',v->>'attachments',false,false)
   on conflict do nothing returning id into changed;
 elsif op='patch' then
   perform 1 from public.notices where id=key and owner='auto'
      and ts is not distinct from (p->>'ts')::bigint and archived is not distinct from (p->>'archived')::boolean for update;
   if not found then return '[]'; end if;
   if v->>'archived'='true' then
     if target<>key and exists(select from public.notices where id=target and owner='auto' and not hidden and not archived) then
       for moved in update n2_actions set notice_id=target,revision=revision+1,ai=null,ai_rev=ai_rev+1 where notice_id=key returning id loop
         insert into n2_alias values(key,moved) on conflict do nothing;
         update n2_events set notice_id=target where activity=moved and due_at>now();
       end loop;
       update public.notices set edited_at=greatest(stamp,edited_at+1) where id=target;
     end if;
     update public.notices set archived=true where id=key returning id into changed;
   else
     update public.notices set ts=(v->>'ts')::bigint,archived=false,title=v->>'title',body=v->>'body',
       author=v->>'author',audience=v->>'audience',attachments=v->>'attachments' where id=key returning id into changed;
   end if;
 end if;
 if changed is null then return '[]'; end if;
 return jsonb_build_array(jsonb_build_object('id',changed));
end $$;

-- 私有投递账本只保留设备摘要。每个设备同一事件只允许一个有效租约。
create table if not exists private.n2_outbox(
 event uuid references private.n2_events(id) on delete cascade, device text, provider text, member_id text,
 lease uuid, until_at timestamptz, attempts integer not null default 0, done boolean not null default false,
 primary key(event,provider,device)
);
revoke all on private.n2_outbox from public,anon;
create index if not exists n2_pending on private.n2_outbox(until_at) where not done;

create or replace function private.n2_eligible(e private.n2_events,who text) returns boolean
language plpgsql stable set search_path=pg_catalog,private,pg_temp as $$
declare a n2_actions; n public.notices; req jsonb;
begin
 select * into n from public.notices where id=e.notice_id;
 if not found or n.archived or n.hidden then return false; end if;
 if e.activity is null then return n2_member(n.audience,who); end if;
 select * into a from n2_actions where id=e.activity and notice_id=n.id;
 if not found or not n2_member(a.audience,who) then return false; end if;
 if e.kind='paused' then return a.paused; end if;
 if a.paused then return false; end if;
 if e.kind='changed' then return true; end if;
 if n2_now()>=a.deadline or n2_now()<coalesce((a.spec->>'opens')::bigint,0) then return false; end if;
 if e.kind='opened' then return true; end if;
 req:=coalesce(a.correction,a.ai,'{}');
 return e.kind='due' and e.dedup=a.id||':due:'||a.deadline and
    (req->>'mode'='required' or (req->>'mode'='targeted' and n2_member(req->>'target',who)))
    and not exists(select from n2_submissions where activity=a.id and member_id=who
     and occurrence=coalesce(a.spec->>'occurrence','') and state<>'withdrawn');
end $$;

create or replace function public.notice_v2_work(p jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,private,pg_temp as $$
declare op text:=p->>'op'; config n2_channel; rec record; ticket uuid; mode text:=p->>'mode'; scope text:=p->>'target';
 started timestamptz; cutoff boolean:=not public.notice_v1_available(); job jsonb;
begin
 select * into config from n2_channel;
 started:=config.dispatch_at;
 if op='probe' then return jsonb_build_object('enabled',coalesce(started<=now(),false),'ready',n2_worker()); end if;
 if n2_worker() is not true then raise insufficient_privilege; end if;
 if op='ai' then
   return coalesce((select jsonb_agg(x) from (select a.id,a.ai_rev rev,a.title,a.kind,n.title subject,
    left(coalesce(n2_override(n.override_json)->>'summary',n2_group(n.body)->>'summary',
        n2_group(n.body)->>'aiSummary',n.title),1200) summary,
    left((select string_agg(value->>'text',E'\n') from jsonb_array_elements(n2_group(n.body)->'items')
       where value->>'kind' in ('text','follow')),2000) context,
    (select jsonb_agg(value->>'label') from jsonb_array_elements(a.spec->'fields')) questions
    from n2_actions a join public.notices n on a.notice_id=n.id
    where not n.hidden and not n.archived and not a.paused and a.deadline>n2_now()
     and a.correction is null and a.ai is null order by a.deadline limit 2)x),'[]');
 elsif op='classify' then
   if mode is null or mode not in ('required','optional','targeted','unknown')
     or (mode='targeted' and coalesce(scope,'') not in ('league','committee','admin')) then mode:='unknown'; end if;
   update n2_actions set ai=jsonb_build_object('mode',mode,'target',case when mode='targeted' then scope end,
    'reason',left(p->>'reason',200)) where id=(p->>'id')::uuid and ai_rev=(p->>'rev')::bigint and correction is null and ai is null;
   return jsonb_build_object('ok',found);
 elsif op='ack' then
   update n2_outbox set done=(p->>'ok')::boolean,lease=null,until_at=now()+interval '3 minutes'
     where lease=(p->>'lease')::uuid and not done;
   return jsonb_build_object('ok',found);
 end if;
 if started is null or started>now() then return null; end if;
 if op='prepare' then
   insert into n2_outbox(event,device,provider,member_id)
     select e.id,md5(t.token),t.provider,t.sid from n2_events e cross join public.push_tokens t
     where e.due_at between greatest(started,now()-interval '1 day') and now()
       and t.token<>'' and t.provider in ('oppo','vivo','harmony') and (not cutoff or t.app_version like '%+n2')
       and exists(select from class_sessions s where s.sid=t.sid and s.expires_at>now())
       and n2_eligible(e,t.sid)
     on conflict do nothing;
   return '{"ok":true}';
 end if;
 if op<>'next' or op is null then raise exception '未知工作类型'; end if;
 select e.id,e.notice_id,e.activity,e.kind,e.urgent,t.provider,t.token,t.app_version,n.title,n.audience,n.override_json
   into rec from n2_outbox o join n2_events e on e.id=o.event join public.notices n on n.id=e.notice_id
   join public.push_tokens t on t.sid=o.member_id and t.provider=o.provider and md5(t.token)=o.device
   where not o.done and (o.until_at is null or o.until_at<=now()) and o.attempts<4
    and e.due_at between greatest(started,now()-interval '1 day') and now()
    and (not cutoff or t.app_version like '%+n2') and exists(select from class_sessions s where s.sid=t.sid and s.expires_at>now())
    and n2_eligible(e,t.sid)
   order by e.urgent desc,e.due_at,e.id limit 1 for update of o skip locked;
 if not found then return null; end if;
 ticket:=gen_random_uuid();
 update n2_outbox set lease=ticket,until_at=now()+interval '3 minutes',attempts=attempts+1
   where event=rec.id and provider=rec.provider and device=md5(rec.token);
 return jsonb_build_object('lease',ticket,'version',2,'eventId',rec.id,'eventType',rec.kind,'urgent',rec.urgent,
   'noticeId',rec.notice_id,'interactionId',rec.activity,'provider',rec.provider,'token',rec.token,
   'modern',coalesce(rec.app_version like '%+n2',false),
   'title',case when rec.audience='all' and coalesce(rec.override_json,'')='' and rec.activity is null
                then left(rec.title,40) else '班级通知' end);
end $$;
do $$
declare fn regprocedure;
begin
 for fn in select oid::regprocedure from pg_proc where pronamespace='private'::regnamespace and starts_with(proname,'n2_') loop
   execute format('revoke execute on function %s from public,anon',fn);
 end loop;
end $$;
revoke all on function public.notice_v2_signature(),public.notice_v2_work(jsonb),public.notice_v2_sync(jsonb) from public;
grant execute on function public.notice_v2_signature(),public.notice_v2_work(jsonb),public.notice_v2_sync(jsonb) to anon;
notify pgrst,'reload schema';
commit;
