import test from 'node:test';
import assert from 'node:assert/strict';
import {humanCheckConfig,protectHumanAction} from '../worker/humanCheck.ts';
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
