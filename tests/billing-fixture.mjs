import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import Stripe from 'stripe';
import {billingApi,billingWebhook,packages} from '../worker/billing.ts';

export function fixture({legacyPosting=false,live=false}={}){
  const sqlite=new DatabaseSync(':memory:');
  for(const name of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n) && !(legacyPosting && n==='0025_single_live_change.sql')).sort())sqlite.exec(readFileSync(new URL('../migrations/'+name,import.meta.url),'utf8'));
  sqlite.exec("INSERT INTO user VALUES('alice','Alice','alice@example.com',1,NULL,0,0),('bob','Bob','bob@example.com',1,NULL,0,0);INSERT INTO participation(user_id,unlocked_at) VALUES('alice',CURRENT_TIMESTAMP),('bob',CURRENT_TIMESTAMP);");
  const DB={prepare(sql){let values=[];return {bind(...v){values=v;return this;},async first(){return sqlite.prepare(sql).get(...values) || null;},async run(){return {meta:sqlite.prepare(sql).run(...values)};},async all(){return {results:sqlite.prepare(sql).all(...values)};}};}};
  const env={DB,LOCAL_EMAIL:'true',BILLING_MODE:'test',STRIPE_TEST_SECRET_KEY:'sk_test_fixture',STRIPE_TEST_WEBHOOK_SECRET:'whsec_fixture'};
  if(live)Object.assign(env,{LOCAL_EMAIL:undefined,BILLING_MODE:'live',STRIPE_LIVE_SECRET_KEY:'sk_live_fixture',STRIPE_LIVE_WEBHOOK_SECRET:'whsec_livefixture',STRIPE_AI_PRICE_ID:'price_livefixture',STRIPE_AI_PRODUCT_ID:'prod_livefixture',AI_GENERATION_ENABLED:'true',OPENAI_API_KEY:'sk-fixture',AI_DAILY_BUDGET_USD:'25'});
  const sessions=new Map(),creates=[],retrieves=[],refunds=new Map(),refundCreates=[],refundKeys=new Map();
  const controls={refundStatus:'succeeded',loseRefundResponse:false};
  const prices=new Map(Object.values(packages).map(pack=>[pack.price,{id:pack.price,product:pack.product,active:true,livemode:false,type:'one_time',unit_amount:pack.amount,currency:'usd',tax_behavior:'exclusive'}]));
  prices.set('price_1UgSdEGdTbJ9pstPCPKQ8NAO',{...prices.get(packages.ai.price),id:'price_1UgSdEGdTbJ9pstPCPKQ8NAO',unit_amount:499});
  if(live)prices.set(env.STRIPE_AI_PRICE_ID,{...prices.get(packages.ai.price),id:env.STRIPE_AI_PRICE_ID,product:env.STRIPE_AI_PRODUCT_ID,livemode:true});
  const stripe={
    paymentIntents:{async retrieve(id){const session=[...sessions.values()].find(s=>s.payment_intent===id);if(!session)throw Error('Not found');return {id,livemode:live,amount:session.amount_total,currency:'usd'};}},
    refunds:{
      list({payment_intent}){return {async autoPagingToArray(){return [...refunds.values()].filter(r=>r.payment_intent===payment_intent);}};},
      async create(body,options){
        if(refundKeys.has(options.idempotencyKey))return refundKeys.get(options.idempotencyKey);
        const r={id:'re_'+randomUUID().replaceAll('-',''),payment_intent:body.payment_intent,amount:body.amount,currency:'usd',status:controls.refundStatus,metadata:body.metadata};
        refundCreates.push(body);refunds.set(r.id,r);refundKeys.set(options.idempotencyKey,r);
        if(controls.loseRefundResponse)throw Error('Lost response');return r;
      }
    },
    webhooks:new Stripe('sk_test_fixture').webhooks,prices:{async retrieve(id){return prices.get(id);}},checkout:{sessions:{
      async create(body,options){
        creates.push({body,options});const id=(live?'cs_live_':'cs_test_')+randomUUID().replaceAll('-','');
        const amount=prices.get(body.line_items[0].price).unit_amount,tax=Math.round(amount*.12);
        const session={id,payment_intent:'pi_'+randomUUID().replaceAll('-',''),livemode:live,mode:'payment',status:'open',payment_status:'unpaid',url:'https://checkout.stripe.com/c/pay/'+id,metadata:body.metadata,client_reference_id:body.client_reference_id,currency:'usd',amount_subtotal:amount,amount_total:amount+tax,total_details:{amount_discount:0,amount_tax:tax},line_items:{has_more:false,data:[{quantity:1,price:prices.get(body.line_items[0].price)}]}};
        sessions.set(id,session);return session;
      },async retrieve(id){retrieves.push(id);if(!sessions.has(id))throw Error('Not found');return sessions.get(id);}
    }}
  };
  const alice={id:'alice',email:'alice@example.com'},bob={id:'bob',email:'bob@example.com'};
  const request=(path,body,origin='http://localhost')=>new Request('http://localhost'+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json',origin}:{},body:body?JSON.stringify(body):undefined});
  const call=async(path,body,user=alice,origin)=>{const r=await billingApi(request(path,body,origin),env,user,stripe);return {status:r.status,data:await r.json()};};
  const create=async(pack='ai',legacy=false)=>{
    const id=randomUUID();
    if(pack==='posting') {
      // A receipt from the retired offer, never a new checkout through the app.
      sqlite.prepare('INSERT INTO test_purchases(id,user_id,package,amount_subtotal) VALUES(?,?,?,499)').run(id,'alice',pack);
      const session=await stripe.checkout.sessions.create({line_items:[{price:packages.posting.price,quantity:1}],metadata:{onechange_order:id,onechange_package:pack},client_reference_id:id},{});
      sqlite.prepare('UPDATE test_purchases SET session_id=? WHERE id=?').run(session.id,id);return {id,session};
    }
    if(legacy)sqlite.prepare('INSERT INTO test_purchases(id,user_id,package,amount_subtotal) VALUES(?,?,?,499)').run(id,'alice',pack);
    const draftId=live?randomUUID():undefined;if(draftId)sqlite.prepare('INSERT INTO generation_drafts(id,user_id) VALUES(?,?)').run(draftId,'alice');
    const r=await call('/api/billing/checkout',{package:pack,requestId:id,draftId});assert.equal(r.status,200);return {id,session:[...sessions.values()].at(-1)};
  };
  const event=async(type,session,extra={},signature=true)=>{
    const payload=JSON.stringify({id:'evt_fixture',type,livemode:live,data:{object:session},...extra});
    const header=signature?stripe.webhooks.generateTestHeaderString({payload,secret:live?env.STRIPE_LIVE_WEBHOOK_SECRET:env.STRIPE_TEST_WEBHOOK_SECRET}):'bad';
    return billingWebhook(new Request('http://localhost/api/billing/webhook',{method:'POST',headers:{'stripe-signature':header},body:payload}),env,stripe);
  };
  const paid=async(pack='posting',legacy=false)=>{const purchase=await create(pack,legacy);purchase.session.status='complete';purchase.session.payment_status='paid';assert.equal((await event('checkout.session.completed',purchase.session)).status,200);return purchase;};
  return {sqlite,DB,env,sessions,creates,retrieves,prices,stripe,alice,bob,call,create,event,paid,refunds,refundCreates,controls};
}
