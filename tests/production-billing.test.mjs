import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {fixture} from './billing-fixture.mjs';
import {billingEnabled,reconcile} from '../worker/billing.ts';
import {budgetWindow,budgetUsage} from '../worker/generationBudget.ts';

test('live checkout, confirmation, retries and refund use only live configured objects',async()=>{
 const f=fixture({live:true});try {
  assert.equal(billingEnabled(f.env),true);
  assert.equal(billingEnabled({...f.env,STRIPE_LIVE_SECRET_KEY:'rk_live_fixture'}),true);
  assert.equal(billingEnabled({...f.env,STRIPE_LIVE_SECRET_KEY:'rk_test_wrong'}),false);
  assert.equal(billingEnabled({...f.env,STRIPE_LIVE_SECRET_KEY:'sk_test_wrong'}),false);
  const {id,session}=await f.paid('ai');
  assert.match(session.id,/^cs_live_/);
  assert.equal(f.creates[0].body.line_items[0].price,f.env.STRIPE_AI_PRICE_ID);
  assert.match(f.creates[0].body.success_url,/\/create\?draft=/);
  assert.equal((await f.call('/api/billing/confirm',{sessionId:session.id})).status,200);
  assert.equal((await f.event('checkout.session.completed',session)).status,200);
  assert.equal((await f.call('/api/billing')).data.balances.aiPackages,1);
  assert.equal((await f.event('checkout.session.completed',session,{livemode:false})).status,400);
  session.livemode=false;await assert.rejects(()=>reconcile(f.DB,f.stripe,session.id,'alice',f.env));session.livemode=true;
  const refund=await f.call('/api/billing/refund',{purchaseId:id,requestId:randomUUID(),units:1});
  assert.equal(refund.status,200,JSON.stringify(refund));
  assert.equal((await f.call('/api/billing')).data.balances.aiPackages,0);
 }finally{f.sqlite.close();}
});

test('daily ceiling resets at Vancouver midnight independent of host timezone data and retains outstanding reservations',()=>{
 const env={BILLING_MODE:'live',AI_DAILY_BUDGET_USD:'25'};
 for(const [now,since] of [
  ['2026-11-29T06:59:59Z','2026-11-28 07:00:00'],['2026-11-29T07:00:00Z','2026-11-29 07:00:00'],
  ['2026-07-01T12:00:00Z','2026-07-01 07:00:00'],['2027-03-14T12:00:00Z','2027-03-14 07:00:00'],
  ['2026-11-01T12:00:00Z','2026-11-01 07:00:00']])assert.deepEqual(budgetWindow(env,new Date(now)),{since,limit:25000000});
 assert.equal(budgetWindow({...env,AI_DAILY_BUDGET_USD:'100'}).limit,25000000);
 assert.equal(budgetWindow({...env,AI_DAILY_BUDGET_USD:undefined}).limit,0);
 assert.deepEqual(budgetWindow({BILLING_MODE:'test',AI_TEST_BUDGET_USD:'10'}),{since:'1970-01-01 00:00:00',limit:10000000});
 assert.match(budgetUsage,/status IN \('queued','running'\)/);
});

test('daily spend includes older queued work and charges jobs to the day the provider call starts',()=>{
 const db=new DatabaseSync(':memory:');try {
  db.exec("CREATE TABLE generation_jobs(created_at TEXT,started_at TEXT,status TEXT,cost_micros INTEGER)");
  const insert=db.prepare('INSERT INTO generation_jobs VALUES(?,?,?,?)');
  insert.run('2026-11-28 12:00:00','2026-11-28 12:00:01','completed',2000000);
  insert.run('2026-11-29 12:00:00','2026-11-29 12:00:01','completed',3000000);
  insert.run('2026-11-29 06:59:00','2026-11-29 06:59:01','running',2000000);
  insert.run('2026-11-29 06:59:00',null,'queued',2000000);
  insert.run('2026-11-29 06:59:00','2026-11-29 07:00:01','completed',4000000);
  assert.equal(Object.values(db.prepare(budgetUsage).get('2026-11-29 07:00:00'))[0],11000000);
 }finally{db.close();}
});
