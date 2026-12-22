import test from 'node:test';
import {comparisonReturnPath,guestChoices,saveGuest,withGuestChoice,guestKey,legacyGuestKey} from '../src/onboarding.ts';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {choiceToken,readChoice} from '../worker/onboarding.ts';
import {validChoices,voteDuration} from '../src/onboardingRules.ts';
import {createHmac,createHash} from 'node:crypto';
const secret='isolated-onboarding-test-secret';
test('a signed choice preserves valid elapsed time and drops malformed timing without losing the vote',async()=>{
 for(const value of [0,-1,1.5,'400',true,Infinity,NaN,null,undefined,300001]) assert.equal(voteDuration(value),undefined);
 for(const value of [1,300000]) assert.equal(voteDuration(value),value);
 const email='timed@example.test';
 const choices=[{id:'a',rating:0,responseMs:790,expires:123},{id:'b',rating:-1,responseMs:300001}];
 const token=await choiceToken(secret,email,choices);
 assert.deepEqual((await readChoice(secret,email,token)).choices,[{id:'a',rating:0,responseMs:790},{id:'b',rating:-1}]);
});
test('five portable opinions are signed, email-bound, expiring, and reject tampering',async()=>{
 const now=1000, choices=Array.from({length:5},(_,i)=>({id:'change-'+i,rating:i%3-1})), token=await choiceToken(secret,' Person@Example.com ',choices,now);
 assert.deepEqual((await readChoice(secret,'person@example.com',token,now)).choices,choices);
 assert.equal(await readChoice(secret,'other@example.com',token,now),null);
 assert.equal(await readChoice('other-secret','person@example.com',token,now),null);
 assert.equal(await readChoice(secret,'person@example.com',token,now+30*60_000),null);
 const [body,signature]=token.split('.');
 const changed=Buffer.from(JSON.stringify({...JSON.parse(Buffer.from(body,'base64url')),choices:[{id:'changed',rating:-2}]})).toString('base64url');
 for(const bad of [null,'',token+'.extra',changed+'.'+signature,'x'.repeat(3000)])assert.equal(await readChoice(secret,'person@example.com',bad,now),null);
});
test('old signed links remain valid, and batches reject duplicates, bad ratings and more than five choices',async()=>{
 const email='person@example.com',now=1000;
 const value={id:'old-change',rating:0,expires:now+10000,emailHash:createHash('sha256').update(email).digest('base64url')};
 const body=Buffer.from(JSON.stringify(value)).toString('base64url');
 const token=body+'.'+createHmac('sha256',secret).update('onechange-first-vote:'+body).digest('base64url');
 assert.deepEqual((await readChoice(secret,email,token,now)).choices,[{id:'old-change',rating:0}]);
 const choices=Array.from({length:5},(_,i)=>({id:String(i).repeat(80),rating:i%3-1}));
 assert.ok((await choiceToken(secret,email,choices,now)).length<2048);
 for(const value of [[],null,[{id:'one',rating:3}],[{id:'one',rating:'1'}],[{id:'a/b',rating:0}],[{id:'one',rating:0},{id:'one',rating:1}],[...choices,{id:'sixth',rating:0}]]) {
  assert.equal(validChoices(value),false);
  await assert.rejects(()=>choiceToken(secret,email,value,now),/Invalid guest choices/);
 }
});

test('previous five-response links combine both negative and positive choices without changing the neutral choice',async()=>{
 const email='legacy@example.test',now=1000;
 const value={choices:[-2,-1,0,1,2].map((rating,index)=>({id:'old-'+index,rating})),expires:now+10000,emailHash:createHash('sha256').update(email).digest('base64url')};
 const body=Buffer.from(JSON.stringify(value)).toString('base64url');
 const token=body+'.'+createHmac('sha256',secret).update('onechange-first-vote:'+body).digest('base64url');
 assert.deepEqual((await readChoice(secret,email,token,now)).choices.map(choice=>choice.rating),[-1,-1,0,1,1]);
});

test('guest choices survive refresh, lock choices and preserve legacy storage, and recover links without browser storage',async t=>{
 const oldLocation=Object.getOwnPropertyDescriptor(globalThis,'location'),oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>{for(const [key,descriptor] of [['location',oldLocation],['localStorage',oldStorage]]){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}});
 const entries=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value),removeItem:key=>entries.delete(key)}});
 Object.defineProperty(globalThis,'location',{configurable:true,value:{hash:''}});
 const expires=Date.now()+60000,first={id:'one',rating:0,expires};
 entries.set('one-change-guest-choices-v2',JSON.stringify([-2,-1,0,1,2].map((rating,index)=>({id:'legacy-'+index,rating,expires}))));
 assert.deepEqual(guestChoices().map(choice=>choice.rating),[-1,-1,0,1,1]);
 entries.clear();
 entries.set(legacyGuestKey,JSON.stringify(first));assert.deepEqual(guestChoices(),[first]);
 let choices=[first];for(let i=2;i<=5;i++)choices=withGuestChoice(choices,{id:'choice-'+i,rating:1,expires});
 saveGuest(choices);assert.equal(entries.has(legacyGuestKey),false);assert.deepEqual(guestChoices(),choices);
 choices=withGuestChoice(guestChoices(),{...first,rating:-1});saveGuest(choices);
 assert.equal(guestChoices().length,5);assert.equal(guestChoices()[0].rating,0);
 assert.deepEqual(withGuestChoice(choices,{id:'sixth',rating:0,expires}),choices);
 location.hash='#continue=malformed';assert.deepEqual(guestChoices(),choices);
 const token=await choiceToken(secret,'test@example.com',choices);
 entries.clear();location.hash='#continue='+token;
 assert.deepEqual(guestChoices().map(({id,rating})=>({id,rating})),choices.map(({id,rating})=>({id,rating})));
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('Storage blocked');}});
 assert.equal(guestChoices().length,5);assert.doesNotThrow(()=>saveGuest(choices));
 assert.equal(withGuestChoice([{...first,expires:0}],{id:'fresh',rating:0,expires}).length,1);
});
function setup(){const db=new DatabaseSync(':memory:');for(const n of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort())db.exec(readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8'));db.exec("INSERT INTO user VALUES('new','New','new@example.com',1,NULL,0,0)");return db;}
test('eight profile-free votes earn credit; ninth is blocked; choices lock and retries add no credit',()=>{
 const db=setup();try{
 const ids=db.prepare('SELECT id FROM comparisons LIMIT 10').all().map(r=>r.id);
 const insert=db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('new',?,?) ON CONFLICT(user_id,comparison_id) DO UPDATE SET rating=excluded.rating");
 for(const id of ids.slice(0,8))insert.run(id,0);
 const count=()=>db.prepare("SELECT COUNT(*) n FROM qualifying_votes WHERE user_id='new'").get().n;
 assert.equal(count(),8);assert.throws(()=>insert.run(ids[8],1),/profile_required/);
 assert.throws(()=>insert.run(ids[0],1),/preference_locked/);assert.equal(count(),8);
 db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('new',?,-1) ON CONFLICT DO NOTHING").run(ids[0]);
 assert.equal(db.prepare("SELECT rating FROM votes WHERE user_id='new' AND comparison_id=?").get(ids[0]).rating,0);
 db.exec("INSERT INTO profiles(user_id,gender,age_range,country,change_intent) VALUES('new','Woman','35–44','','Yes')");
 assert.equal(count(),8);
 for(const id of ids.slice(8))insert.run(id,0);
 assert.equal(count(),10);assert.ok(db.prepare("SELECT unlocked_at FROM participation WHERE user_id='new'").get().unlocked_at);
 }finally{db.close();}
});
test('migration retains existing votes, profiles, unlocks, and spent extension credit',()=>{
 const db=new DatabaseSync(':memory:');try{
 for(const n of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)&&n<'0026').sort())db.exec(readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8'));
 db.exec("INSERT INTO user VALUES('old','Old','old@example.com',1,NULL,0,0); INSERT INTO profiles VALUES('old','Man','35–44','','Mostly bold')");
 for(const {id} of db.prepare('SELECT id FROM comparisons LIMIT 10').all())db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('old',?,0)").run(id);
 db.exec("UPDATE participation SET spent_votes=10 WHERE user_id='old'");
 const snap=()=>['votes','profiles','participation'].map(t=>db.prepare('SELECT * FROM '+t).all());const before=snap();
 db.exec(readFileSync(new URL('../migrations/0026_later_profile_prompt.sql',import.meta.url),'utf8'));assert.deepEqual(snap(),before);
 }finally{db.close();}
});

test('homepage returns to the same shared change with or without tracking parameters',()=>{
 const path='/c/c69dceab-2812-449d-9836-e44990bd6141';
 for(const suffix of ['', '?utm_source=sms&utm_medium=share&analytics_test=fresh', '?fbclid=social-click', '?utm_source=fb&utm_id=123&fbclid=paid-click', '?next=https%3A%2F%2Fexample.com']) {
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
