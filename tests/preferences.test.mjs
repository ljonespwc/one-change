import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { preferencePercentages, validPreference } from '../src/preferences.ts';
import { createVoteThanksPicker, voteThanks } from '../src/voteThanks.ts';
const migrations=new URL('../migrations/',import.meta.url);
test('thank-yous cover all 25 approved messages before repeating, including shuffle boundaries',()=>{
  assert.equal(voteThanks.length,25);
  assert.equal(new Set(voteThanks.map(message=>message.text)).size,25);
  for(const random of [()=>0,()=>.999999,Math.random]) {
    const pick=createVoteThanksPicker(random);
    let previous;
    for(let cycle=0;cycle<10;cycle++) {
      const seen=new Set();
      for(let i=0;i<voteThanks.length;i++) {
        const message=pick();
        assert.ok(voteThanks.includes(message));
        assert.ok(message.emoji);
        assert.notEqual(message,previous);
        assert.ok(!seen.has(message));
        seen.add(message);previous=message;
      }
      assert.equal(seen.size,25);
    }
  }
});
test('thank-you order is shuffled and picker instances have independent progress',()=>{
  const first=createVoteThanksPicker(()=>0), same=createVoteThanksPicker(()=>0), other=createVoteThanksPicker(()=>.999999);
  const sequence=Array.from({length:25},first);
  assert.deepEqual(sequence,Array.from({length:25},same));
  assert.notDeepEqual(sequence,Array.from({length:25},other));
});
test('three preferences, honest whole percentages, and empty results',()=>{
  for(const value of [-1,0,1]) assert.ok(validPreference(value));
  for(const value of [-2,2,3,.5,null,'1',NaN]) assert.equal(validPreference(value),false);
  for(const counts of [[0,0,0],[1,1,1],[1,0,0],[6,27,68],[100,101,100],[0,5,0]]) {
    const result=preferencePercentages(counts), total=counts.reduce((a,b)=>a+b,0);
    assert.equal(result.reduce((a,b)=>a+b,0),total?100:0);
    result.forEach((percent,i)=>{assert.ok(Number.isInteger(percent));assert.ok(!total || Math.abs(percent-counts[i]/total*100)<1);});
  }
});
test('migration combines existing test votes and baselines without changing totals, progress, or email history',()=>{
  const db=new DatabaseSync(':memory:');
  try {
    db.exec('PRAGMA foreign_keys=ON');
    for(const n of readdirSync(migrations).filter(n=>n.endsWith('.sql')&&n<'0028').sort()) db.exec(readFileSync(new URL(n,migrations),'utf8'));
    db.exec("INSERT INTO user VALUES('p','P','p@example.com',1,NULL,0,0); INSERT INTO profiles VALUES('p','Woman','35–44','','Mostly bold')");
    const ids=db.prepare('SELECT id FROM comparisons LIMIT 5').all().map(row=>row.id);
    for(let i=0;i<5;i++) db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('p',?,?)").run(ids[i],i-2);
    db.prepare("UPDATE comparisons SET status='retired' WHERE id=?").run(ids[0]);
    db.prepare("UPDATE comparisons SET moderation_status='removed' WHERE id=?").run(ids[4]);
    const before=db.prepare('SELECT id,baseline FROM comparisons').all();
    const progress=db.prepare('SELECT * FROM participation').all(), emails=db.prepare('SELECT * FROM completion_emails').all();
    db.exec(readFileSync(new URL('0028_photo_preferences.sql',migrations),'utf8'));
    for(const row of before) {
      const old=JSON.parse(row.baseline), counts=JSON.parse(db.prepare('SELECT baseline FROM comparisons WHERE id=?').get(row.id).baseline);
      assert.deepEqual(counts,[old[0]+old[1],old[2],old[3]+old[4]]);
      assert.equal(counts.reduce((a,b)=>a+b),old.reduce((a,b)=>a+b));
    }
    assert.deepEqual(ids.map(id=>db.prepare("SELECT rating FROM votes WHERE user_id='p' AND comparison_id=?").get(id).rating),[-1,-1,0,1,1]);
    assert.deepEqual(db.prepare('SELECT * FROM participation').all(),progress);
    assert.deepEqual(db.prepare('SELECT * FROM completion_emails').all(),emails);
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
    assert.throws(()=>db.prepare("UPDATE votes SET rating=1 WHERE user_id='p' AND comparison_id=?").run(ids[1]),/preference_locked/);
    assert.throws(()=>db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('p',?,2)").run(ids[2]),/invalid_preference/);
  } finally {db.close();}
});
