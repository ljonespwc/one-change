import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { adminAnalytics } from '../worker/adminAnalytics.ts';

function fixture() {
  const db = new DatabaseSync(':memory:');
  for (const name of readdirSync(new URL('../migrations/', import.meta.url)).filter(name => /^\d+.*\.sql$/.test(name)).sort()) db.exec(readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8'));
  const DB = { prepare(sql) { let values = []; return { bind(...args) { values = args; return this; }, async all() { return { results: db.prepare(sql).all(...values) }; } }; } };
  const user = (id, at, verified = 1) => {
    db.prepare('INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,?,?,?,?,?)').run(id, id, `${id}@example.com`, verified, at, at);
    db.prepare('INSERT INTO participation(user_id,unlocked_at) VALUES(?,CURRENT_TIMESTAMP)').run(id);
  };
  const purchase = (id, { status = 'paid', session = `cs_live_${id}`, at = '2026-11-28 20:00:00' } = {}) => db.prepare("INSERT INTO test_purchases(id,user_id,package,status,session_id,paid_at,amount_total) VALUES(?,'alice','ai',?,?,?,447)").run(id, status, session, at);
  const read = async (days = '7', now = '2026-11-29T20:00:00Z') => adminAnalytics({ DB }, new URL(`http://localhost/api/admin/analytics?days=${days}`), new Date(now));
  return { db, user, purchase, read };
}

test('admin metrics count verified accounts, distinct saved opinions, member publications and only paid live sessions', async t => {
  const { db, user, purchase, read } = fixture(); t.after(() => db.close());
  user('alice', Date.parse('2026-11-23T07:00:00Z'));
  user('bob', '2026-11-29T19:00:00.000Z');
  user('earlier', Date.parse('2026-11-23T06:59:59Z'));
  user('unverified', Date.parse('2026-11-29T19:00:00Z'), 0);
  user('future', Date.parse('2026-11-29T20:00:00Z'));
  // Launch seeds and their illustrative baselines aren't member uploads/votes.
  db.exec("UPDATE comparisons SET is_seed=1,baseline='[10,10,10,10,10]';");
  db.exec("INSERT INTO votes(user_id,comparison_id,rating,created_at) VALUES('alice','maya-fringe',0,'2026-11-28 20:00:00'),('bob','maya-fringe',1,'2026-11-28 21:00:00'),('alice','nina-shorter-hair',1,'2026-11-20 20:00:00');");
  assert.throws(()=>db.exec("UPDATE votes SET rating=-1 WHERE user_id='alice';"),/preference_locked/);
  db.exec("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,status,created_at) VALUES('older','Alice','Hair','A question','','[0,0,0,0,0]',50,'alice','retired','2026-11-24 20:00:00'),('current','Alice','Hair','Another question','','[0,0,0,0,0]',51,'alice','live','2026-11-28 20:00:00');");
  // Moderator removals don't erase historical publications.
  db.exec("UPDATE comparisons SET moderation_status='removed' WHERE id='older';");
  purchase('real'); purchase('refunded'); purchase('sandbox', { session: 'cs_test_sandbox' });
  purchase('expired', { status: 'expired' }); purchase('failed', { status: 'failed' }); purchase('pending', { status: 'pending' });
  purchase('without-session', { session: null }); purchase('malformed', { session: 'csXliveXoops' });
  purchase('earlier', { at: '2026-11-20 20:00:00' }); purchase('future', { at: '2026-11-29 20:00:00' });
  db.exec("INSERT INTO test_refunds(id,purchase_id,stripe_id,amount,units,source,status) VALUES('refund','refunded','re_abc',447,1,'stripe','succeeded');");
  const response = await read(), data = await response.json();
  assert.equal(response.status, 200); assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(data.current, { accounts: 2, votes: 2, uploads: 2, purchases: 2 });
  assert.deepEqual(data.previous, { accounts: 1, votes: 1, uploads: 0, purchases: 1 });
  assert.deepEqual(data.total, { accounts: 3, votes: 3, uploads: 2, purchases: 3 });
  assert.equal(data.voters, 2); assert.equal(data.from, '2026-11-23'); assert.equal(data.daily.length, 7);
  assert.deepEqual(data.daily.find(day => day.date === '2026-11-28'), { date: '2026-11-28', accounts: 0, votes: 2, uploads: 1, purchases: 2 });
  for (const metric of ['accounts', 'votes', 'uploads', 'purchases']) assert.equal(data.daily.reduce((sum, day) => sum + day[metric], 0), data.current[metric]);
  assert.ok(!JSON.stringify(data).includes('@example.com')); assert.ok(!JSON.stringify(data).includes('cs_live_'));
});

test('Vancouver calendar boundaries stay at UTC-07 across former seasonal transitions', async t => {
  for (const [now, before, start, end, day] of [
    ['2027-03-15T07:30:00Z', '2027-03-14T06:59:59Z', '2027-03-14T07:00:00Z', '2027-03-15T07:00:00Z', '2027-03-14'],
    ['2026-11-02T07:30:00Z', '2026-11-01T06:59:59Z', '2026-11-01T07:00:00Z', '2026-11-02T07:00:00Z', '2026-11-01'],
  ]) {
    const { db, user, read } = fixture(); t.after(() => db.close());
    user('before', Date.parse(before)); user('start', Date.parse(start));
    user('last', Date.parse(end) - 1000); user('next', Date.parse(end));
    const data = await (await read('7', now)).json();
    assert.equal(data.daily.find(row => row.date === day).accounts, 2);
    assert.equal(data.daily.at(-1).accounts, 1);
    assert.equal(data.current.accounts, 4);
    assert.equal(data.timezone, 'Etc/GMT+7');
  }
});

test('empty periods are genuine zeroes, all supported ranges are bounded and invalid input is rejected', async t => {
  const { db, read } = fixture(); t.after(() => db.close());
  for (const days of ['7', '30', '90']) {
    const data = await (await read(days, '2027-01-02T01:00:00Z')).json();
    assert.equal(data.through, '2027-01-01'); assert.equal(data.daily.length, Number(days));
    assert.deepEqual(data.current, { accounts: 0, votes: 0, uploads: 0, purchases: 0 });
    assert.deepEqual(data.total, data.current); assert.equal(data.voters, 0);
  }
  for (const days of ['0', '-1', '365', '7.0', 'abc', '7%27']) assert.equal((await read(days)).status, 400);
});
