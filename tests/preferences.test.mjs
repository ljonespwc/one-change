import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { preferencePercentages, validPreference } from '../src/preferences.ts';
import { createVoteThanksPicker, voteThanks } from '../src/voteThanks.ts';
import { animatePreference } from '../src/animatePreference.ts';
import { drawLeap, drawLights, relayTiming } from '../src/relayArt.ts';
import { playFeedbackSound } from '../src/sounds.ts';

test('Relay skips setup for reduced motion and finishes within the thank-you fill', () => {
  assert.equal(animatePreference(null, 'original', false), undefined);
  const { rate, handoff, end } = relayTiming;
  assert.ok((handoff + end) / rate < 1500);
});

test('Relay draws balanced frames for every choice on small and large photo pairs', () => {
  const saved = globalThis.Path2D;
  let depth = 0, strokes = 0;
  const check = (...args) => {
    for (const value of args) if (typeof value === 'number') assert.ok(Number.isFinite(value));
  };
  globalThis.Path2D = class { lineTo = check; moveTo = check; arc = check; closePath() {} };
  const gradient = () => ({ addColorStop:check });
  const ctx = new Proxy({
    save(){ depth++; }, restore(){ assert.ok(depth-- > 0); }, stroke(){ strokes++; },
    createLinearGradient:gradient, createRadialGradient:gradient,
  }, { get: (obj, prop) => obj[prop] ?? check });
  const box = (x, y, w, h) => ({x,y,w,h,cx:x+w/2,cy:y+h/2});
  try {
    for (const w of [132, 290, 435]) for (const [i,choice] of ['original','neither','edited'].entries()) {
      const h = w*4/3, x = 60 + (w+8)*(i+.5)*2/3;
      const scene = {ctx, choice, width:w*2+136, left:box(60,90,w,h), right:box(76+w,90,w,h),
        face:box(x-23,110+h,46,46), pill:box(x-42,106+h,84,54), apex:box(x-35,10+h,70,70)};
      const leap = drawLeap(scene), lights = drawLights(scene);
      for (const [draw, ms] of [[leap,315],[lights,180],[lights,450],[lights,610],[lights,800]]) {
        strokes = 0;
        draw(ms);
        assert.ok(strokes > 0);
        assert.equal(depth,0);
      }
      strokes = 0;
      leap(relayTiming.handoff);
      lights(relayTiming.end);
      assert.equal(strokes,0);
    }
  } finally {
    if (saved) globalThis.Path2D = saved;
    else delete globalThis.Path2D;
  }
});

test('optional Relay sound follows the landing and last flash, and can be stopped', () => {
  const saved = globalThis.window;
  const starts = [];
  let muted = false;
  const param = { setValueAtTime(){}, exponentialRampToValueAtTime(){}, setTargetAtTime(v){ muted = v === 0; } };
  const context = { currentTime:0, createGain:()=>({gain:param, connect(){}}),
    createOscillator:()=>({frequency:param, connect:n=>n, start:t=>starts.push(t), stop(){}}) };
  try {
    globalThis.window = {matchMedia:()=>({matches:false})};
    const stop = playFeedbackSound(context, 'vote', 0);
    const {handoff, rate, launch, crown} = relayTiming;
    const times = starts.map(t=>Math.round((t-starts[0])*1000*rate));
    assert.ok(times.includes(handoff+launch));
    assert.equal(times.at(-1),handoff+crown);
    stop();
    assert.ok(muted);
    starts.length = 0;
    globalThis.window.matchMedia = () => ({matches:true});
    playFeedbackSound(context, 'vote', -1);
    assert.equal(starts.length,2);
  } finally {
    if (saved) globalThis.window = saved;
    else delete globalThis.window;
  }
});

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
