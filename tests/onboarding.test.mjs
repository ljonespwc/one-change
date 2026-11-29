import test from 'node:test';
import {comparisonReturnPath} from '../src/onboarding.ts';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {choiceToken,readChoice} from '../worker/onboarding.ts';
const secret='isolated-onboarding-test-secret';
test('portable first opinion is signed, email-bound, expiring, and rejects tampering',async()=>{
 const now=1000, token=await choiceToken(secret,' Person@Example.com ','maya-fringe',2,now);
 assert.equal((await readChoice(secret,'person@example.com',token,now)).rating,2);
 assert.equal(await readChoice(secret,'other@example.com',token,now),null);
 assert.equal(await readChoice('other-secret','person@example.com',token,now),null);
 assert.equal(await readChoice(secret,'person@example.com',token,now+30*60_000),null);
 const [body,signature]=token.split('.');
 const changed=Buffer.from(JSON.stringify({...JSON.parse(Buffer.from(body,'base64url')),rating:-2})).toString('base64url');
 for(const bad of [null,'',token+'.extra',changed+'.'+signature,'x'.repeat(3000)])assert.equal(await readChoice(secret,'person@example.com',bad,now),null);
});
function setup(){const db=new DatabaseSync(':memory:');for(const n of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort())db.exec(readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8'));db.exec("INSERT INTO user VALUES('new','New','new@example.com',1,NULL,0,0)");return db;}
test('three profile-free votes earn credit; fourth is blocked; edits and retries add no credit',()=>{
 const db=setup();try{
 const ids=db.prepare('SELECT id FROM comparisons LIMIT 10').all().map(r=>r.id);
 const insert=db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('new',?,?) ON CONFLICT(user_id,comparison_id) DO UPDATE SET rating=excluded.rating");
 for(const id of ids.slice(0,3))insert.run(id,0);
 const count=()=>db.prepare("SELECT COUNT(*) n FROM qualifying_votes WHERE user_id='new'").get().n;
 assert.equal(count(),3);assert.throws(()=>insert.run(ids[3],1),/profile_required/);
 insert.run(ids[0],2);assert.equal(count(),3);
 db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('new',?,-2) ON CONFLICT DO NOTHING").run(ids[0]);
 assert.equal(db.prepare("SELECT rating FROM votes WHERE user_id='new' AND comparison_id=?").get(ids[0]).rating,2);
 db.exec("INSERT INTO profiles VALUES('new','Woman','35–44','','Mostly understated')");
 assert.equal(count(),3);
 for(const id of ids.slice(3))insert.run(id,0);
 assert.equal(count(),10);assert.ok(db.prepare("SELECT unlocked_at FROM participation WHERE user_id='new'").get().unlocked_at);
 }finally{db.close();}
});
test('migration retains existing votes, profiles, unlocks, and spent extension credit',()=>{
 const db=new DatabaseSync(':memory:');try{
 for(const n of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)&&!n.startsWith('0013')).sort())db.exec(readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8'));
 db.exec("INSERT INTO user VALUES('old','Old','old@example.com',1,NULL,0,0); INSERT INTO profiles VALUES('old','Man','35–44','','Mostly bold')");
 for(const {id} of db.prepare('SELECT id FROM comparisons LIMIT 10').all())db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('old',?,0)").run(id);
 db.exec("UPDATE participation SET spent_votes=10 WHERE user_id='old'");
 const snap=()=>['votes','profiles','participation'].map(t=>db.prepare('SELECT * FROM '+t).all());const before=snap();
 db.exec(readFileSync(new URL('../migrations/0013_progressive_onboarding.sql',import.meta.url),'utf8'));assert.deepEqual(snap(),before);
 }finally{db.close();}
});

test('homepage returns to the same shared change with or without tracking parameters',()=>{
 const path='/c/c69dceab-2812-449d-9836-e44990bd6141';
 for(const suffix of ['', '?utm_source=sms&utm_medium=share&analytics_test=fresh', '?fbclid=social-click', '?next=https%3A%2F%2Fexample.com']) {
  const welcome=new URL('/welcome?returnTo='+encodeURIComponent(path+suffix),'https://onechange.me');
  assert.equal(comparisonReturnPath(welcome.searchParams.get('returnTo')),path);
 }
});
test('homepage preserves the results view independently of tracking parameter order',()=>{
 const path='/c/c69dceab-2812-449d-9836-e44990bd6141';
 for(const query of ['view=results','view=results&utm_source=sms','utm_source=social&view=results&fbclid=click']) {
  assert.equal(comparisonReturnPath(path+'?'+query),path+'?view=results');
 }
 assert.equal(comparisonReturnPath(path+'?view=anything-else'),path);
});
test('homepage return destination only accepts a local comparison route',()=>{
 for(const value of ['', '/', '/create', '/c/', '/c/'+ 'a'.repeat(81), '/c/a/extra', '//example.com/c/a', 'https://example.com/c/a', 'javascript:alert(1)', '/c/../create', '/c/%2fexample.com', '/c/a#results', '/c/a\n']) {
  assert.equal(comparisonReturnPath(value),null,value);
 }
});
