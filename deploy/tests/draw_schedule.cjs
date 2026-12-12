// Requires pg and an empty throwaway cluster. Never accepts a remote DSN.
const {Client}=require('pg'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const kit=require('../../draw/core.js');
const database='draw_qa_'+process.pid;
const connect=async(db=database)=>{const c=new Client({host:'127.0.0.1',port:+process.argv[2],database:db,user:'postgres'});
  await c.connect();return c;};
(async()=>{
 const admin=await connect('postgres');await admin.query('CREATE DATABASE '+database);
 const c=await connect(), other=await connect();
 const q=async (s,a)=>(await c.query(s,a)).rows[0]?.v;
 const call=(name,...args)=>q('select public.'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') v',
  args.map(x=>typeof x==='object'&&x!==null?JSON.stringify(x):x));
 const sql=file=>fs.readFileSync(path.join(__dirname,'../cloudbase/',file+'.sql'),'utf8');
 try{
  await c.query("BEGIN; DO $$ BEGIN CREATE ROLE anon; EXCEPTION WHEN duplicate_object THEN NULL; END $$; CREATE SCHEMA private; CREATE TABLE private.class_ids(sid text,name text,seat int);"+
    "CREATE FUNCTION auth_sid() RETURNS text LANGUAGE sql AS $$ SELECT current_setting('qa.sid',true) $$;"+
    "CREATE FUNCTION auth_ok() RETURNS boolean LANGUAGE sql AS $$ SELECT coalesce(public.auth_sid() ~ '^9999[0-9]{6}$',false) $$; COMMIT;");
  await c.query(sql('2026-11-12_draw_proof'));
  await c.query(sql('2026-12-12_draw_schedule'));
  await c.query(sql('2026-12-12_draw_schedule'));
  for(const [seed,size,count,dup,result] of [['0123456789abcdef',10,3,false,[9,10,4]],['0123456789abcdef',5,7,true,[1,3,1,2,2,2,3]],['deadbeefcafebabe',70,10,false,[28,36,11,34,38,1,14,70,65,46]],['a1b2c3d4e5f60718',8,8,false,[7,3,1,8,4,5,2,6]]]){
   assert.deepEqual(await q('select private.draw_v1($1,$2,$3,$4) v',[seed, JSON.stringify(Array.from({length:size},(_,i)=>i+1)),count,dup]),result);
  }
  console.log('draw-v1 vectors passed');
  const id='d123456789',params={range:[1,3],count:3,title:'值日 🌿'},pool=[1,2,3],labels=[{n:1,nm:'第一组'}];
  const due=Math.ceil(Date.now()/60000)*60000+60000;
  const create=(key,source=null,time=due,p=params)=>call('draw_schedule_create',key,time,p,pool,labels,source);
  await c.query('SET ROLE anon');
  assert.equal((await create(id)).ok,false);
  await assert.rejects(c.query('select private.draw_due()'));
  await c.query("set qa.sid='9999000001'");
  assert.equal((await create(id,null,due-180000)).ok,false);
  assert.equal((await create(id,null,due+1)).ok,false);
  assert.equal((await create(id,null,due,{...params,excl:[2]})).ok,false);
  assert.equal((await create(id,null,due,{...params,count:4})).ok,false);
  await assert.rejects(c.query('select * from private.draw_schedule'));
  assert.equal((await create(id,null,due,{...params,title:'a'.repeat(41)})).ok,false);
  assert.equal((await create(id)).schedule.state,'waiting');
  assert.equal((await create(id)).schedule.params.title,params.title);
  assert.equal((await create(id,null,due+60000)).ok,false);
  const instant=key=>call('draw_record_create',key,params,pool,kit.replay('0123456789abcdef',pool,3,false),labels,'0123456789abcdef');
  assert.equal((await instant(id)).ok,false);
  assert.equal((await call('draw_record_list')).today_count,0);
  await c.query("set qa.sid='9999000002'");
  assert.equal((await call('draw_schedule_cancel',id)).ok,false);
  assert.equal((await call('draw_schedule_list')).schedules.length,1);
  await c.query("set qa.sid='9999000001'");
  assert.equal((await call('draw_schedule_cancel',id)).schedule.state,'cancelled');
  const key=id+'b';
  assert.equal((await create(key,id)).schedule.source,id);
  assert.deepEqual((await call('draw_schedule_get',id)).schedule.copies,[key]);
  await c.query('RESET ROLE');
  assert.equal((await q('select private.draw_due() v')).completed,0);
  await c.query("begin;update private.draw_schedule set is_test=false");
  assert.equal((await call('draw_schedule_get',key)).ok,false);
  assert.equal((await call('draw_schedule_list')).schedules.length,0);
  await c.query("rollback");
  await c.query("begin;update private.draw_schedule set due_at=clock_timestamp()");
  assert.equal((await call('draw_schedule_cancel',key)).ok,false);
  await c.query("rollback");
  await c.query("update private.draw_schedule set due_at=date_trunc('minute',now()-interval '1 day'),params=jsonb_set(params,'{due}',to_jsonb((extract(epoch from date_trunc('minute',now()))::bigint-86400)*1000))");
  assert.equal((await call('draw_schedule_cancel',key)).ok,false);
  await c.query("create function fail_insert() returns trigger language plpgsql as $$begin raise exception 'fixture';end$$;create trigger broken before insert on draw_records for each row execute function fail_insert()");
  assert.equal((await q('select private.draw_due() v')).failed,1);
  assert.equal((await call('draw_schedule_get',key)).schedule.state,'error');
  await c.query('drop trigger broken on draw_records;update private.draw_schedule set retry_at=null');
  const runs=await Promise.all([c,other].map(db=>db.query('select private.draw_due() v')));
  assert.equal(runs.reduce((sum,x)=>sum+x.rows[0].v.completed,0),1);
  const view=await call('draw_schedule_get',key);
  assert.equal(view.schedule.state,'drawn');assert.equal(view.record.params.title,params.title);
  assert.equal(kit.verify(view.record,null,key).items.length,3);
  kit.verifySchedule(view.record,view.schedule);
  assert.throws(()=>kit.verifySchedule(view.record,{...view.schedule,pool:[10]}));
  assert.equal(view.schedule.due,view.record.params.due);
  assert.deepEqual(view.record.labels,labels); assert.equal(view.record.today_count,1);
  assert.equal((await call('draw_event_append',key,'reset')).ok,false);
  assert.equal((await call('draw_event_append',key,'remove',1)).ok,false);
  assert.equal((await call('draw_event_append',key,'refill',1,2)).ok,false);
  assert.equal((await instant(key)).ok,false);
  await other.query("set role anon");
  assert.equal((await other.query("select draw_schedule_get($1) v",[key])).rows[0].v.ok,false);
  await other.query("set qa.sid='9999000002'");
  const readers=await Promise.all([c,other].map(db=>db.query("select draw_schedule_get($1) v",[key])));
  readers.forEach(x=>assert.equal(x.rows[0].v.record.hash,view.record.hash));
  assert.equal(readers[1].rows[0].v.schedule.is_mine,false);
  assert.equal(kit.time(view.record.at).slice(0,10),view.record.day);
  assert.notEqual(kit.time(view.schedule.due).slice(0,10),view.record.day);
  assert.equal((await instant(id+'c')).record.params.title,params.title);
  assert.equal((await call('draw_event_append',id+'c','remove',2)).ok,true);
  const altered=(await call('draw_schedule_get',id+'c')).record;
  assert.equal(kit.verify(altered,0,id+'c').items.length,3);
  assert.equal(kit.verify(altered,null,id+'c').items.length,2);
  assert.equal((await call('draw_test_clear')).deleted,2);
  assert.equal((await call('draw_schedule_list')).schedules.length,0);
  console.log('auth, retry, freeze, cancellation, copy, late recovery, parallel workers, proofs and cleanup passed');
 }finally{await c.end();await other.end();await admin.query('DROP DATABASE '+database);await admin.end();}
})().catch(e=>{console.error(e);process.exitCode=1});
