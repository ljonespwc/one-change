import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import Stripe from 'stripe';
import {billingApi,billingWebhook,balance,packages,reconcile,testBillingEnabled} from '../worker/billing.ts';

import {fixture} from './billing-fixture.mjs';

test('only explicitly configured sandbox credentials enable billing',async()=>{
  const f=fixture();assert.equal(testBillingEnabled(f.env),true);
  assert.equal(testBillingEnabled({...f.env,STRIPE_TEST_SECRET_KEY:'rk_test_fixture'}),true);
  assert.equal(testBillingEnabled({...f.env,STRIPE_TEST_SECRET_KEY:'rk_live_wrong'}),false);
  for(const env of [{...f.env,BILLING_MODE:'live'},{...f.env,STRIPE_TEST_SECRET_KEY:'sk_live_test'},{...f.env,STRIPE_TEST_SECRET_KEY:undefined}]){
    assert.equal(testBillingEnabled(env),false);
    const response=await billingApi(new Request('http://localhost/api/billing'),env,f.alice,f.stripe);
    assert.deepEqual(await response.json(),{mode:'off'});
  }
  delete f.env.STRIPE_TEST_WEBHOOK_SECRET;
  assert.equal((await f.call('/api/billing/checkout',{package:'ai',requestId:randomUUID()})).status,503);
  f.sqlite.close();
});
test('authentication, origin, product allowlist and server-owned prices protect checkout',async()=>{
  const f=fixture();const body={package:'ai',requestId:randomUUID()};
  assert.equal((await f.call('/api/billing/checkout',body,null)).status,401);
  assert.equal((await f.call('/api/billing/checkout',body,f.alice,'https://evil.example')).status,403);
  assert.equal((await f.call('/api/billing/checkout',{...body,package:'audience'})).status,400);
  assert.equal((await f.call('/api/billing/checkout',{...body,requestId:'fake'})).status,400);
  assert.equal((await f.call('/api/billing/checkout',{...body,amount:1,userId:'bob',credits:10000})).status,200);
  assert.deepEqual(f.creates[0].body.line_items,[{price:packages.ai.price,quantity:1}]);
  assert.deepEqual(f.creates[0].body.managed_payments,{enabled:true});
  assert.equal(f.creates[0].body.mode,'payment');
  assert.match(f.creates[0].body.success_url,/^http:\/\/localhost\/account\?checkout=success/);
  assert.equal(f.sqlite.prepare('SELECT user_id FROM test_purchases').get().user_id,'alice');f.sqlite.close();
});
test('checkout retries reuse the same session; another account cannot reuse an order',async()=>{
  const f=fixture();const {id,session}=await f.create();
  const r=await f.call('/api/billing/checkout',{package:'ai',requestId:id});
  assert.equal(r.data.url,session.url);assert.equal(f.creates.length,1);
  assert.equal((await f.call('/api/billing/checkout',{package:'ai',requestId:id},f.bob)).status,409);
  assert.equal((await f.call('/api/billing/checkout',{package:'posting',requestId:id})).status,410);
  f.sqlite.prepare("UPDATE test_purchases SET created_at=datetime('now','-24 hours')").run();
  assert.equal((await f.call('/api/billing/checkout',{package:'ai',requestId:id})).status,409);f.sqlite.close();
});
test('unsigned events and live events cannot grant credits',async()=>{
  const f=fixture();const {session}=await f.create();session.status='complete';session.payment_status='paid';
  assert.equal((await f.event('checkout.session.completed',session,{},false)).status,400);
  assert.equal((await f.event('checkout.session.completed',session,{livemode:true})).status,400);
  assert.equal((await balance(f.DB,'alice')).aiPackages,0);f.sqlite.close();
});
test('webhook and return-page races deliver each purchase once, with repeat purchases added',async()=>{
  const f=fixture();const {session}=await f.create();session.status='complete';session.payment_status='paid';
  const results=await Promise.all([f.event('checkout.session.completed',session),f.event('checkout.session.async_payment_succeeded',session),f.call('/api/billing/confirm',{sessionId:session.id})]);
  assert.ok(results.every(r=>r.status===200));
  assert.equal((await balance(f.DB,'alice')).aiPackages,1);
  const second=await f.create('posting');second.session.status='complete';second.session.payment_status='paid';
  assert.equal((await f.event('checkout.session.completed',second.session)).status,200);
  const third=await f.create('posting');third.session.status='complete';third.session.payment_status='paid';
  await f.event('checkout.session.completed',third.session);
  assert.deepEqual({...await balance(f.DB,'alice')},{aiPackages:1,postingCredits:10});
  f.sqlite.prepare('INSERT INTO verification VALUES(?,?,?,?,?,?)').run('one-change-email:alice','one-change-email:alice',JSON.stringify({oldEmail:'alice@example.com',newEmail:'new-address@example.com'}),new Date(Date.now()+600000).toISOString(),new Date().toISOString(),new Date().toISOString());
  f.sqlite.prepare("UPDATE user SET email='new-address@example.com' WHERE id='alice'").run();
  assert.equal((await f.call('/api/billing')).data.balances.postingCredits,10);
  assert.deepEqual({...await balance(f.DB,'bob')},{aiPackages:0,postingCredits:0});f.sqlite.close();
});
test('a success URL cannot grant unpaid credit or disclose another account purchase',async()=>{
  const f=fixture();const {session}=await f.create();
  assert.equal((await f.call('/api/billing/confirm',{sessionId:session.id})).data.status,'pending');
  const reads=f.retrieves.length;
  assert.equal((await f.call('/api/billing/confirm',{sessionId:session.id},f.bob)).status,404);
  assert.equal(f.retrieves.length,reads);
  assert.equal((await f.call('/api/billing/confirm',{sessionId:'cs_live_something'})).status,400);
  assert.equal((await balance(f.DB,'alice')).aiPackages,0);f.sqlite.close();
});
test('delayed, failed and expired payments do not grant credits; paid is never demoted by an older event',async()=>{
  const f=fixture();const {session}=await f.create('posting');session.status='complete';
  await f.event('checkout.session.completed',session);assert.equal((await balance(f.DB,'alice')).postingCredits,0);
  await f.event('checkout.session.async_payment_failed',session);
  assert.equal((await f.call('/api/billing/confirm',{sessionId:session.id})).data.status,'failed');
  session.payment_status='paid';await f.event('checkout.session.async_payment_succeeded',session);
  await f.event('checkout.session.async_payment_failed',session);
  assert.equal((await balance(f.DB,'alice')).postingCredits,5);
  const next=await f.create();next.session.status='expired';await f.event('checkout.session.expired',next.session);
  assert.equal((await f.call('/api/billing/confirm',{sessionId:next.session.id})).data.status,'expired');f.sqlite.close();
});
test('mismatched prices, amounts, owners, quantities and live sessions fail closed',async()=>{
  for(const mutate of [s=>s.livemode=true,s=>s.mode='subscription',s=>s.currency='cad',s=>s.amount_subtotal=1,s=>s.client_reference_id='someone-else',s=>s.line_items.data[0].quantity=5,s=>s.line_items.data[0].price={...s.line_items.data[0].price,id:packages.posting.price},s=>s.total_details.amount_discount=100,s=>s.metadata.onechange_package='posting',s=>s.line_items.has_more=true]){
    const f=fixture();const {session}=await f.create();session.status='complete';session.payment_status='paid';mutate(session);
    await assert.rejects(()=>reconcile(f.DB,f.stripe,session.id),/Unexpected sandbox purchase/);
    assert.equal((await balance(f.DB,'alice')).aiPackages,0);f.sqlite.close();
  }
});
test('a changed Stripe catalog price blocks checkout',async()=>{
  const f=fixture();f.prices.get(packages.ai.price).unit_amount=599;
  assert.equal((await f.call('/api/billing/checkout',{package:'ai',requestId:randomUUID()})).status,502);
  assert.equal(f.creates.length,0);f.sqlite.close();
});
test('database fulfillment failure asks Stripe to retry; retry restores exactly one grant',async()=>{
  const f=fixture();const {session}=await f.create();session.status='complete';session.payment_status='paid';
  const original=f.DB.prepare;let once=true;
  f.DB.prepare=sql=>{if(once && sql.includes("status='paid',paid_at")){once=false;throw Error('Transient storage failure');}return original(sql);};
  assert.equal((await f.event('checkout.session.completed',session)).status,500);
  assert.equal((await balance(f.DB,'alice')).aiPackages,0);
  assert.equal((await f.event('checkout.session.completed',session)).status,200);
  assert.equal((await balance(f.DB,'alice')).aiPackages,1);f.sqlite.close();
});

test('AI checkout is $3.99 and historical receipts retain their actual price',async()=>{
  const f=fixture();
  for(const [kind,legacy,amount] of [['ai',false,399],['posting',false,499],['ai',true,499]]) {
    const p=await f.paid(kind,legacy);
    assert.equal(p.session.amount_subtotal,amount);
    assert.equal(f.sqlite.prepare('SELECT amount_subtotal FROM test_purchases WHERE id=?').get(p.id).amount_subtotal,amount);
    assert.throws(()=>f.sqlite.prepare('UPDATE test_purchases SET amount_subtotal=? WHERE id=?').run(amount===499?399:499,p.id),/purchase_amount_immutable/);
    assert.equal((await f.call('/api/billing/confirm',{sessionId:p.session.id})).status,200);
  }
  f.sqlite.close();
});
test('an old-price session cannot fulfill a new-price order',async()=>{
  const f=fixture(),p=await f.create('ai');p.session.status='complete';p.session.payment_status='paid';
  p.session.line_items.data[0].price=f.prices.get('price_1UgSdEGdTbJ9pstPCPKQ8NAO');p.session.amount_subtotal=499;p.session.amount_total=559;
  await assert.rejects(()=>reconcile(f.DB,f.stripe,p.session.id),/Unexpected sandbox purchase/);
  assert.equal((await balance(f.DB,'alice')).aiPackages,0);f.sqlite.close();
});

test('retired posting packs cannot create a checkout or order',async()=>{
 const f=fixture();
 assert.equal((await f.call('/api/billing/checkout',{package:'posting',requestId:randomUUID()})).status,410);
 assert.equal(f.creates.length,0);assert.equal(f.sqlite.prepare('SELECT count(*) n FROM test_purchases').get().n,0);f.sqlite.close();
});
