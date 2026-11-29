-- Archive the 21 manual fixtures identified in the 2026-11-05 notice snapshot.
-- Match the historical ID, timestamp and body so a same-title notice stays visible.
begin;

with fixtures(id, ts, body_md5) as (
  values
    ('mw3g9mm5of9wc5', 1793704558394, 'c9e7011845489e0640a97a872c4ddb64'),
    ('mw297thxzj1qvi', 1793632251335, 'c9e7011845489e0640a97a872c4ddb64'),
    ('mw25qx4tm9xsl0', 1793626422892, 'c9e7011845489e0640a97a872c4ddb64'),
    ('mw24mio97bnpsa', 1793624477999, 'a365084cd7e45438d5ddc01ce0a4c3da'),
    ('mw243gi4i2syuk', 1793623642496, 'c9e7011845489e0640a97a872c4ddb64'),
    ('mw23rg0bufxbue', 1793623093445, 'a365084cd7e45438d5ddc01ce0a4c3da'),
    ('mw23marevep58i', 1793622848765, 'c9e7011845489e0640a97a872c4ddb64'),
    ('mw23lnqp7a95vg', 1793622821104, 'c9e7011845489e0640a97a872c4ddb64'),
    ('mw23j33dk994e0', 1793622694069, 'c9e7011845489e0640a97a872c4ddb64'),
    ('mw22gruufrvlef', 1793620889484, 'a365084cd7e45438d5ddc01ce0a4c3da'),
    ('mw22azk16wt3p9', 1793620637004, 'a365084cd7e45438d5ddc01ce0a4c3da'),
    ('mw224hh11s67uv', 1793620317633, 'a365084cd7e45438d5ddc01ce0a4c3da'),
    ('mw21tqchzxbxnx', 1793619837186, 'a365084cd7e45438d5ddc01ce0a4c3da'),
    ('mw21nawbwr9ay8', 1793619525543, 'a365084cd7e45438d5ddc01ce0a4c3da'),
    ('mw24miobfsesj0', 1793365277999, '917ad5467304e316c1d2eca972924e77'),
    ('mw23rg0dy9xf3l', 1793363893445, '917ad5467304e316c1d2eca972924e77'),
    ('mw22gruw1dwgfq', 1793361689484, '917ad5467304e316c1d2eca972924e77'),
    ('mw22azk32wpnki', 1793361437004, '917ad5467304e316c1d2eca972924e77'),
    ('mw224hh2d0p3oc', 1793361117633, '917ad5467304e316c1d2eca972924e77'),
    ('mw21tqciu4ig34', 1793360637186, '917ad5467304e316c1d2eca972924e77'),
    ('mw21nawce0kw39', 1793360325543, '917ad5467304e316c1d2eca972924e77')
), archived as (
  update public.notices n
  set archived = true
  from fixtures f
  where n.id = f.id
    and n.ts = f.ts
    and md5(n.body) = f.body_md5
    and n.archived = false
  returning n.id
)
select count(*) as archived_notice_fixtures from archived;

commit;
