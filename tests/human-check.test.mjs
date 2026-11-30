import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {humanCheckConfig,protectHumanAction,votingVerifiedUntil,votingVerificationMs} from '../worker/humanCheck.ts';
const request=token=>new Request('https://onechange.me/api/comparisons/example/vote',{method:'POST',headers:token?{'X-Turnstile-Token':token}:{}});
const db={prepare(){throw Error('No database work should occur before configuration/token checks');}};
test('enabled protection fails closed if either server configuration key is missing',async()=>{
 for(const settings of [{TURNSTILE_SITE_KEY:'public'},{TURNSTILE_SECRET_KEY:'private'},{}]){
  const response=await protectHumanAction(request('token'),{DB:db,AUTH_SECRET:'auth',HUMAN_CHECK_ENABLED:'true',...settings},'vote','user');
  assert.equal(response.status,503);assert.equal(response.headers.get('cache-control'),'no-store');
 }
});
test('public configuration exposes only enabled state and the public key',()=>{
 assert.deepEqual(humanCheckConfig({HUMAN_CHECK_ENABLED:'true',TURNSTILE_SITE_KEY:'public',TURNSTILE_SECRET_KEY:'private'}),{enabled:true,siteKey:'public'});
});
test('missing and oversized proofs fail before database or provider work; local disabled mode remains usable',async()=>{
 const env={DB:db,AUTH_SECRET:'auth',HUMAN_CHECK_ENABLED:'true',TURNSTILE_SITE_KEY:'public',TURNSTILE_SECRET_KEY:'private'};
 for(const token of [undefined,'a'.repeat(2049)])assert.equal((await protectHumanAction(request(token),env,'vote','user')).status,403);
 assert.equal(await protectHumanAction(request(),{...env,HUMAN_CHECK_ENABLED:undefined},'vote','user'),null);
});

test('voting grant lasts exactly 60 minutes, is fixed, session scoped and cannot authorize sign-in',async t=>{
 const sqlite=new DatabaseSync(':memory:');
 t.after(()=>sqlite.close());
 sqlite.exec(readFileSync(new URL('../migrations/0001_initial.sql',import.meta.url),'utf8'));
 const database={prepare(sql){return {bind(...args){return {
  async first(){return sqlite.prepare(sql).get(...args)??null;},
  async run(){return {meta:sqlite.prepare(sql).run(...args)};},
 };}};}};
 const env={DB:database,AUTH_SECRET:'auth',HUMAN_CHECK_ENABLED:'true',TURNSTILE_SITE_KEY:'public',TURNSTILE_SECRET_KEY:'private'};
 let now=Date.now(),calls=0;const started=now;
 t.mock.method(Date,'now',()=>now);
 t.mock.method(globalThis,'fetch',async()=>{calls++;return Response.json({success:true,action:'vote',hostname:'onechange.me',challenge_ts:new Date(now).toISOString()});});
 assert.equal(await votingVerifiedUntil(request(),env,'user','session'),0);
 assert.equal(await protectHumanAction(request('proof'),env,'vote','user',1,'session'),null);
 const until=await votingVerifiedUntil(request(),env,'user','session');
 assert.equal(votingVerificationMs,3_600_000);assert.equal(until,started+3_600_000);
 const grant=sqlite.prepare("SELECT * FROM verification WHERE id LIKE 'human:session:%'").get();
 assert.equal(grant.value,'vote');assert.doesNotMatch(grant.id,/user|auth|proof/);
 for(let n=0;n<20;n++)assert.equal(await protectHumanAction(request(),env,'vote','user',1,'session'),null);
 assert.equal(calls,1);assert.equal(await votingVerifiedUntil(request(),env,'user','session'),until);
 for(const [req,settings,user,session] of [
  [request(),env,'user','another-session'],[request(),env,'another-user','session'],
  [request(),{...env,AUTH_SECRET:'changed'},'user','session'],
  [new Request('https://staging.example/api/vote'),env,'user','session'],
  [request(),env,'user',undefined],
 ])assert.equal(await votingVerifiedUntil(req,settings,user,session),0);
 assert.equal((await protectHumanAction(request(),env,'signin','user',1,'session')).status,403);
 now=until-1;
 assert.equal(await protectHumanAction(request(),env,'vote','user',1,'session'),null);
 assert.equal(await votingVerifiedUntil(request(),env,'user','session'),until);
 now=until;
 assert.equal(await votingVerifiedUntil(request(),env,'user','session'),0);
 assert.equal((await protectHumanAction(request(),env,'vote','user',1,'session')).status,403);
 assert.equal((await protectHumanAction(request('proof'),env,'vote','user',1,'session')).status,403,'consumed proof cannot renew the grant');
 assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM verification WHERE value='vote'").get().n,1);
});
