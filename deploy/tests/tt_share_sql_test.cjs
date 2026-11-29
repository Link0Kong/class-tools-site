'use strict';

// Run using PGLITE_MODULE set to a local @electric-sql/pglite package.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require(process.env.PGLITE_MODULE || '@electric-sql/pglite');

async function test() {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE ROLE anon;
      CREATE FUNCTION public.auth_sid() RETURNS text LANGUAGE sql STABLE AS
        $$ SELECT nullif(current_setting('test.sid', true), '') $$;
      CREATE FUNCTION public.auth_ok() RETURNS boolean LANGUAGE sql STABLE AS
        $$ SELECT public.auth_sid() IN ('9999000001', '9999000002') $$;
    `);
    const migration = fs.readFileSync(path.join(__dirname, '..', 'cloudbase', '2026-11-29_tt_share.sql'), 'utf8');
    await db.exec(migration);
    await db.exec(migration);
    const query = async (sql, params) => (await db.query(sql, params)).rows[0].value;
    const owner = sid => db.query("SELECT set_config('test.sid', $1, false)", [sid]);
    const read = id => query('SELECT public.tt_share_get($1) AS value', [id]);
    const create = snapshot => query('SELECT public.tt_share_create($1) AS value', [JSON.stringify(snapshot)]);
    const body = { v: 1, term: '2026-10-26', wk: 4, day: 0, view: 'day', source: '个人课表',
      at: 1795881600000, periods: 12, courses: [{ name: '虚构课程', day: 0, start: 1, end: 2, ci: 4 }] };
    await db.exec('SET ROLE anon');
    assert.equal((await create(body)).error, 'forbidden');
    await owner('9999000001');
    assert.equal((await create({ ...body, token: 'fixture-only' })).error, 'invalid');
    assert.equal((await create({ ...body, courses: [{ ...body.courses[0], day: 1 }] })).error, 'invalid');
    const first = await create(body);
    assert.match(first.id, /^[0-9a-f]{32}$/);
    assert.equal((await create(body)).id, first.id);
    assert.equal((await read(first.id)).snapshot.courses[0].name, '虚构课程');
    await assert.rejects(db.query('SELECT * FROM public.tt_share_snapshots'), /permission denied/);
    const generic = await query('SELECT public.result_share_create($1) AS value', [JSON.stringify({
      title: '虚构结果', config: [], taskSteps: ['测试步骤'], blocks: [{ label: '第一组', lines: ['测试甲'] }]
    })]);
    assert.ok(generic.id);
    assert.equal((await read(generic.id)).error, 'missing');
    await owner('9999000002');
    assert.deepEqual((await read(first.id)).snapshot, body);
    assert.deepEqual((await query('SELECT public.result_share_get($1) AS value', [generic.id])).snapshot.taskSteps, ['测试步骤']);
    assert.equal((await read('f'.repeat(32))).error, 'missing');
    await owner('');
    assert.equal((await read(first.id)).error, 'forbidden');
    await db.exec("RESET ROLE; UPDATE public.tt_share_snapshots SET expires_at = now() - interval '1 second'; SET ROLE anon;");
    await owner('9999000002');
    assert.equal((await read(first.id)).error, 'expired');
    console.log('Share migration passed: auth, immutable read, shape, retry, namespace, expiry and table privileges.');
  } finally {
    await db.close();
  }
}

test().catch(error => { console.error(error); process.exitCode = 1; });

