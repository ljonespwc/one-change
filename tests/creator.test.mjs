import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
function database() {
  const db = new DatabaseSync(':memory:');
  for (const file of ['0001_initial.sql','0002_creator.sql','0008_free_look_allowance.sql']) db.exec(readFileSync(new URL(`../migrations/${file}`, import.meta.url),'utf8'));
  db.exec("INSERT INTO user VALUES ('creator','Creator','creator@example.com',1,NULL,0,0),('voter','Voter','voter@example.com',1,NULL,0,0)");
  return db;
}
function publish(db,id) { db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,created_at) SELECT ?,'Creator','Hair','Question','','[0,0,0,0,0]',MAX(position)+1,'creator',CURRENT_TIMESTAMP FROM comparisons").run(id); }
test('one live comparison; failed replacement rolls back the retirement', () => {
  const db=database(); publish(db,'first');
  assert.throws(()=>publish(db,'second'),/UNIQUE/);
  db.exec('BEGIN');
  try { db.exec("UPDATE comparisons SET status='retired' WHERE id='first'"); publish(db,'first'); db.exec('COMMIT'); } catch { db.exec('ROLLBACK'); }
  assert.equal(db.prepare("SELECT status FROM comparisons WHERE id='first'").get().status,'live');
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM comparisons WHERE owner_id='creator'").get().n,1); db.close();
});
test('self votes and voting on retired comparisons cannot enter the tally', () => {
  const db=database(); publish(db,'first');
  const vote=db.prepare('INSERT INTO votes(user_id,comparison_id,rating) VALUES (?,?,?) ON CONFLICT(user_id,comparison_id) DO UPDATE SET rating=excluded.rating');
  assert.throws(()=>vote.run('creator','first',2),/ineligible_vote/);
  vote.run('voter','first',0);
  db.exec("UPDATE comparisons SET status='retired' WHERE id='first'");
  assert.throws(()=>vote.run('voter','first',2),/ineligible_vote/);
  assert.equal(db.prepare("SELECT rating FROM votes WHERE comparison_id='first'").get().rating,0); db.close();
});
test('replacements consume publication allowance and failed capped publication preserves live look', () => {
  const db=database();
  for(let n=0;n<2;n++) { db.exec("UPDATE comparisons SET status='retired' WHERE owner_id='creator'"); publish(db,`look-${n}`); }
  db.exec('BEGIN');
  try { db.exec("UPDATE comparisons SET status='retired' WHERE owner_id='creator'"); publish(db,'too-many'); db.exec('COMMIT'); } catch(e) { assert.match(e.message,/monthly_limit/); db.exec('ROLLBACK'); }
  assert.equal(db.prepare("SELECT id FROM comparisons WHERE owner_id='creator' AND status='live'").get().id,'look-1'); db.close();
});

test('closing a second look does not refund a post; a new month restores allowance', () => {
  const db=database(); publish(db,'first');
  db.exec("UPDATE comparisons SET status='retired' WHERE id='first'"); publish(db,'second');
  db.exec("UPDATE comparisons SET status='retired' WHERE id='second'");
  assert.throws(()=>publish(db,'third'),/monthly_limit/);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM comparisons WHERE owner_id='creator'").get().n,2);
  db.exec("UPDATE comparisons SET created_at=datetime('now','start of month','-2 days') WHERE owner_id='creator'");
  publish(db,'next-month');
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM comparisons WHERE owner_id='creator'").get().n,3);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM comparisons WHERE owner_id='creator' AND status='live'").get().n,1);
  db.close();
});

test('optional-context migration preserves existing records and bounds new context', () => {
  const db=database(); publish(db,'existing');
  db.prepare('INSERT INTO votes(user_id,comparison_id,rating) VALUES (?,?,?)').run('voter','existing',1);
  const before=db.prepare('SELECT * FROM comparisons ORDER BY id').all();
  const votes=db.prepare('SELECT * FROM votes').all();
  db.exec(readFileSync(new URL('../migrations/0012_comparison_context.sql',import.meta.url),'utf8'));
  const after=db.prepare('SELECT * FROM comparisons ORDER BY id').all();
  assert.deepEqual(after.map(({context,...item})=>item),before.map(item=>({...item})));
  assert.ok(after.every(item=>item.context===''));
  assert.deepEqual(db.prepare('SELECT * FROM votes').all(),votes);
  db.prepare('UPDATE comparisons SET context=? WHERE id=?').run('x'.repeat(250),'existing');
  assert.throws(()=>db.prepare('UPDATE comparisons SET context=? WHERE id=?').run('x'.repeat(251),'existing'),/CHECK/);
  assert.equal(db.prepare('SELECT context FROM comparisons WHERE id=?').get('existing').context.length,250);
  db.close();
});
