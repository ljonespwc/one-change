import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {fixture} from './billing-fixture.mjs';
import {balance,refundQuote} from '../worker/credits.ts';
import {requestUnusedRefund,syncRefunds} from '../worker/refunds.ts';
import {aiPackages,startAiPackage,reserveAiOutput,finishAiOutput} from '../worker/aiCredits.ts';

function post(f,purchase=null,{id=randomUUID(),replace=null,owner='alice',status='live',old=false}={}) {
  f.sqlite.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,status,created_at,test_purchase_id,replaces_id) VALUES(?,'Test','Hair','Question','','[0,0,0,0,0]',(SELECT COALESCE(MAX(position),0)+1 FROM comparisons),?,?,datetime('now',?),?,?)").run(id,owner,status,old?'-2 days':'0 seconds',purchase,replace);return id;
}
const purchase=(f,id)=>f.sqlite.prepare('SELECT * FROM test_credit_balances WHERE id=?').get(id);
const expirePosts=f=>f.sqlite.exec("UPDATE comparisons SET created_at=datetime('now','-2 days') WHERE owner_id='alice'");
function externalRefund(f,p,{amount=p.session.amount_total,status='succeeded',id='re_'+randomUUID()}={}) {
  const r={id,payment_intent:p.session.payment_intent,amount,status,currency:'usd',metadata:{}};f.refunds.set(id,r);return r;
}

test('one live change requires explicit replacement; paid credits cannot bypass it',async()=>{
 const f=fixture(),p=await f.paid();const first=post(f);
 assert.throws(()=>post(f),/replacement_required/);
 assert.throws(()=>post(f,p.id,{replace:first}),/posting_credits_retired/);
 const next=post(f,null,{replace:first});
 assert.equal(f.sqlite.prepare('SELECT status FROM comparisons WHERE id=?').get(first).status,'retired');
 assert.equal(f.sqlite.prepare('SELECT status FROM comparisons WHERE id=?').get(next).status,'live');
 assert.equal((await balance(f.DB,'alice')).postingCredits,5);
 assert.throws(()=>f.sqlite.prepare("UPDATE comparisons SET status='live' WHERE id=?").run(first),/live_limit|UNIQUE/);f.sqlite.close();
});
test('failed, stale and racing replacements leave exactly one live change',async()=>{
 const f=fixture(),first=post(f);
 assert.throws(()=>post(f,null,{id:first,replace:first}),/UNIQUE/);
 assert.equal(f.sqlite.prepare('SELECT status FROM comparisons WHERE id=?').get(first).status,'live');
 const results=await Promise.allSettled([Promise.resolve().then(()=>post(f,null,{replace:first})),Promise.resolve().then(()=>post(f,null,{replace:first}))]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
 assert.throws(()=>post(f,null,{owner:'bob',replace:first}),/replacement_changed/);
 assert.equal(f.sqlite.prepare("SELECT count(*) n FROM comparisons WHERE owner_id='alice' AND status='live'").get().n,1);f.sqlite.close();
});
test('daily limit preserves the current change; replacements have no monthly quota',()=>{
 const f=fixture();let current=post(f);
 for(let i=0;i<5;i++){expirePosts(f);current=post(f,null,{replace:current});}
 current=post(f,null,{replace:current});current=post(f,null,{replace:current});
 assert.throws(()=>post(f,null,{replace:current}),/daily_limit/);
 assert.equal(f.sqlite.prepare('SELECT status FROM comparisons WHERE id=?').get(current).status,'live');f.sqlite.close();
});
test('historical posting receipts: refund after two paid publications returns $2.99 plus proportional tax and preserves publications',async()=>{
  const f=fixture({legacyPosting:true}),p=await f.paid();post(f);const a=post(f,p.id),b=post(f,p.id);
  assert.deepEqual(refundQuote(purchase(f,p.id)),{units:3,amount:335,subtotal:299});
  const id=randomUUID();const result=await requestUnusedRefund(f.DB,f.stripe,'alice',p.id,id,3);
  assert.equal(result.status,'succeeded');assert.equal(result.amount,335);
  assert.equal(f.refundCreates.length,1);assert.equal((await balance(f.DB,'alice')).postingCredits,0);
  assert.equal(f.sqlite.prepare("SELECT COUNT(*) n FROM comparisons WHERE id IN (?,?) AND status='live'").get(a,b).n,2);
  await requestUnusedRefund(f.DB,f.stripe,'alice',p.id,id,3);assert.equal(f.refundCreates.length,1);
  expirePosts(f);f.sqlite.prepare("UPDATE comparisons SET status='retired' WHERE id=?").run(a);
  assert.throws(()=>post(f,p.id),/posting_credit_unavailable/);f.sqlite.close();
});
test('historical posting receipts: a refund reservation and concurrent publication cannot spend the same units',async()=>{
  const f=fixture({legacyPosting:true}),p=await f.paid();post(f);
  const results=await Promise.allSettled([requestUnusedRefund(f.DB,f.stripe,'alice',p.id,randomUUID(),5),Promise.resolve().then(()=>post(f,p.id))]);
  assert.ok(results.some(r=>r.status==='fulfilled'));
  const paidPosts=f.sqlite.prepare('SELECT COUNT(*) n FROM comparisons WHERE test_purchase_id=?').get(p.id).n;
  const available=(await balance(f.DB,'alice')).postingCredits;
  assert.equal(paidPosts+(purchase(f,p.id).held_units)+available,5);f.sqlite.close();
});
test('pending refunds hold credits; failed refunds release them; stale pending events cannot undo success',async()=>{
  const f=fixture(),p=await f.paid();f.controls.refundStatus='pending';
  const result=await requestUnusedRefund(f.DB,f.stripe,'alice',p.id,randomUUID(),5);
  assert.equal(result.status,'pending');assert.equal((await balance(f.DB,'alice')).postingCredits,0);
  const r=[...f.refunds.values()][0];r.status='failed';await f.event('refund.failed',r);
  assert.equal((await balance(f.DB,'alice')).postingCredits,5);
  f.controls.refundStatus='succeeded';await requestUnusedRefund(f.DB,f.stripe,'alice',p.id,randomUUID(),5);
  const success=[...f.refunds.values()].at(-1);success.status='pending';await f.event('refund.updated',success);
  assert.equal(f.sqlite.prepare('SELECT status FROM test_refunds WHERE stripe_id=?').get(success.id).status,'succeeded');f.sqlite.close();
});
test('a lost refund response recovers without issuing another refund',async()=>{
  const f=fixture(),p=await f.paid();f.controls.loseRefundResponse=true;const id=randomUUID();
  await assert.rejects(()=>requestUnusedRefund(f.DB,f.stripe,'alice',p.id,id,5),/refund_retry/);
  assert.equal((await balance(f.DB,'alice')).postingCredits,0);
  const result=await requestUnusedRefund(f.DB,f.stripe,'alice',p.id,id,5);
  assert.equal(result.status,'succeeded');assert.equal(f.refundCreates.length,1);f.sqlite.close();
});
test('refund windows do not expire credits; wrong owners, stale quotes, unsigned and live refund events fail closed',async()=>{
  const f=fixture(),p=await f.paid();
  assert.equal((await f.call('/api/billing/refund',{purchaseId:p.id,requestId:randomUUID(),units:5},f.bob)).status,404);
  assert.equal((await f.call('/api/billing/refund',{purchaseId:p.id,requestId:randomUUID(),units:4})).status,409);
  assert.equal((await f.call('/api/billing/refund',{purchaseId:p.id,requestId:randomUUID(),units:5},f.alice,'https://evil.example')).status,403);
  f.sqlite.prepare("UPDATE test_purchases SET paid_at=datetime('now','-31 days') WHERE id=?").run(p.id);
  assert.equal(refundQuote(purchase(f,p.id)),null);assert.equal((await balance(f.DB,'alice')).postingCredits,5);
  const r=externalRefund(f,p);
  assert.equal((await f.event('refund.created',r,{},false)).status,400);
  assert.equal((await f.event('refund.created',r,{livemode:true})).status,400);
  assert.equal((await balance(f.DB,'alice')).postingCredits,5);
  await f.event('refund.created',r);await f.event('charge.refunded',{payment_intent:p.session.payment_intent});
  assert.equal((await balance(f.DB,'alice')).postingCredits,0);f.sqlite.close();
});
test('historical posting receipts: partial external refunds revoke the corresponding units without negative balances or deleting used posts',async()=>{
  const f=fixture({legacyPosting:true}),p=await f.paid();post(f);post(f,p.id);post(f,p.id);
  const r=externalRefund(f,p,{amount:112});await f.event('refund.created',r);
  assert.equal((await balance(f.DB,'alice')).postingCredits,2);
  externalRefund(f,p,{amount:447});await syncRefunds(f.DB,f.stripe,p.id);
  assert.equal((await balance(f.DB,'alice')).postingCredits,0);
  assert.equal(f.sqlite.prepare('SELECT COUNT(*) n FROM comparisons WHERE test_purchase_id=?').get(p.id).n,2);f.sqlite.close();
});
test('AI packages bind one original and change; failed output retries preserve delivered alternatives and cap refinement',async()=>{
  const f=fixture(),p=await f.paid('ai',true),id=randomUUID();
  await startAiPackage(f.DB,'alice',id,p.id,'original-a','Shorter hair','alternatives');
  await startAiPackage(f.DB,'alice',id,p.id,'original-a','Shorter hair','alternatives');
  await assert.rejects(()=>startAiPackage(f.DB,'alice',id,p.id,'original-b','Shorter hair'),/ai_context_changed/);
  await assert.rejects(()=>startAiPackage(f.DB,'bob',randomUUID(),p.id,'original-a','Shorter hair'),/purchase_not_found/);
  assert.equal((await balance(f.DB,'alice')).aiPackages,0);assert.equal(refundQuote(purchase(f,p.id)),null);
  const delivered=[];
  for(const slot of [1,2,3]) {
    const attempt=randomUUID();await reserveAiOutput(f.DB,'alice',id,attempt,slot,null);
    if(slot===2){await finishAiOutput(f.DB,attempt,null);const retry=randomUUID();await reserveAiOutput(f.DB,'alice',id,retry,slot,null);await finishAiOutput(f.DB,retry,'saved-'+slot);delivered.push(retry);}
    else {await finishAiOutput(f.DB,attempt,'saved-'+slot);delivered.push(attempt);}
  }
  await assert.rejects(()=>reserveAiOutput(f.DB,'alice',id,randomUUID(),1,null),/UNIQUE/);
  await assert.rejects(()=>reserveAiOutput(f.DB,'alice',id,randomUUID(),4,'wrong-favourite'),/invalid_legacy_output/);
  const refinement=randomUUID();await reserveAiOutput(f.DB,'alice',id,refinement,4,delivered[1]);await finishAiOutput(f.DB,refinement,'refined');
  await assert.rejects(()=>reserveAiOutput(f.DB,'alice',id,randomUUID(),4,delivered[0]),/UNIQUE/);
  assert.equal(f.sqlite.prepare("SELECT COUNT(*) n FROM test_ai_outputs WHERE package_id=? AND status='delivered'").get(id).n,4);
  const repeated=await reserveAiOutput(f.DB,'alice',id,refinement,4,delivered[1]);assert.equal(repeated.created,false);assert.equal(repeated.output.result_key,'refined');f.sqlite.close();
});
test('AI refund blocks unused outputs and late callbacks while preserving saved outputs; unused package refunds fully',async()=>{
  const f=fixture(),p=await f.paid('ai'),id=randomUUID();await startAiPackage(f.DB,'alice',id,p.id,'a','Hair');
  const first=randomUUID();await reserveAiOutput(f.DB,'alice',id,first,1,null);await finishAiOutput(f.DB,first,'saved-first');
  const running=randomUUID();await reserveAiOutput(f.DB,'alice',id,running,2,null);
  const r=externalRefund(f,p);await f.event('refund.created',r);
  assert.equal(await finishAiOutput(f.DB,running,'late-image'),false);
  await assert.rejects(()=>reserveAiOutput(f.DB,'alice',id,randomUUID(),3,null),/ai_package_refunded|included_edit_used/);
  assert.equal(f.sqlite.prepare('SELECT result_key FROM test_ai_outputs WHERE id=?').get(first).result_key,'saved-first');
  const unused=await f.paid('ai');const refunded=await requestUnusedRefund(f.DB,f.stripe,'alice',unused.id,randomUUID(),1);
  assert.equal(refunded.amount,447);assert.equal((await balance(f.DB,'alice')).aiPackages,0);f.sqlite.close();
});
test('stale AI reservations can retry and their late completion cannot overwrite the retry',async()=>{
  const f=fixture(),p=await f.paid('ai'),id=randomUUID();await startAiPackage(f.DB,'alice',id,p.id,'a','Hair');
  const stale=randomUUID();await reserveAiOutput(f.DB,'alice',id,stale,1,null);
  f.sqlite.prepare("UPDATE test_ai_outputs SET created_at=datetime('now','-16 minutes') WHERE id=?").run(stale);
  const refreshed=await aiPackages(f.DB,'alice');assert.equal(refreshed[0].outputs.find(o=>o.id===stale).status,'failed');
  const retry=randomUUID();await reserveAiOutput(f.DB,'alice',id,retry,1,null);
  assert.equal(await finishAiOutput(f.DB,stale,'old-output'),false);assert.equal(await finishAiOutput(f.DB,retry,'new-output'),true);f.sqlite.close();
});

test('one optional edit is enforced atomically, with failed retries and both saved results preserved',async()=>{
  for(const fromOriginal of [false,true]) {
    const f=fixture(),p=await f.paid('ai'),pack=randomUUID();
    await startAiPackage(f.DB,'alice',pack,p.id,'original','Copper hair','edits');
    const first=randomUUID();await reserveAiOutput(f.DB,'alice',pack,first,1,null);await finishAiOutput(f.DB,first,'first');
    await assert.rejects(()=>reserveAiOutput(f.DB,'alice',pack,randomUUID(),2,'unknown-source'),/choose_completed_version/);
    const source=fromOriginal?null:first;
    const failed=randomUUID();await reserveAiOutput(f.DB,'alice',pack,failed,2,source);await finishAiOutput(f.DB,failed,null);
    const edit=randomUUID(),other=randomUUID();
    const results=await Promise.allSettled([reserveAiOutput(f.DB,'alice',pack,edit,2,source),reserveAiOutput(f.DB,'alice',pack,other,2,source)]);
    assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
    const won=results[0].status==='fulfilled'?edit:other;await finishAiOutput(f.DB,won,'edited');
    assert.equal((await reserveAiOutput(f.DB,'alice',pack,won,2,source)).created,false);
    for(const parent of [null,first,won])await assert.rejects(()=>reserveAiOutput(f.DB,'alice',pack,randomUUID(),3,parent),/included_edit_used/);
    assert.equal(f.sqlite.prepare("SELECT COUNT(*) n FROM test_ai_outputs WHERE package_id=? AND status='delivered'").get(pack).n,2);
    assert.equal((await balance(f.DB,'alice')).aiPackages,0);f.sqlite.close();
  }
});
test('new-price AI purchases cannot bypass the edit cap through the historical format',async()=>{
  const f=fixture(),p=await f.paid('ai');
  await assert.rejects(()=>startAiPackage(f.DB,'alice',randomUUID(),p.id,'original','Hair','alternatives'),/invalid_package_format/);
  f.sqlite.close();
});
test('AI refunds use the actual subtotal and corresponding tax for each sandbox price',async()=>{
  const f=fixture();
  for(const legacy of [false,true]) {
    const p=await f.paid('ai',legacy),amount=legacy?559:447,subtotal=legacy?499:399;
    assert.deepEqual(refundQuote(purchase(f,p.id)),{units:1,amount,subtotal});
    const refund=await requestUnusedRefund(f.DB,f.stripe,'alice',p.id,randomUUID(),1);
    assert.equal(refund.amount,amount);assert.equal((await balance(f.DB,'alice')).aiPackages,0);
  }
  f.sqlite.close();
});
