// Disposable full Worker/D1/R2 regression. Stripe's remote API is simulated here;
// real sandbox Checkout/refunds are checked separately. No local user data is read.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHmac,randomUUID} from 'node:crypto';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const root=fileURLToPath(new URL('../dist/worker/',import.meta.url));
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
const refunds=[],secret='whsec_isolatedcredits';
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'isolated-credit-testing-secret-123456789',LOCAL_EMAIL:'true',BILLING_MODE:'test',STRIPE_TEST_SECRET_KEY:'sk_test_isolated',STRIPE_TEST_WEBHOOK_SECRET:secret},outboundService:async request=>{
 const u=new URL(request.url);
 assert.equal(u.hostname,'api.stripe.com');
 if(u.pathname.startsWith('/v1/payment_intents/'))return Response.json({id:u.pathname.split('/').at(-1),livemode:false,currency:'usd',amount:559});
 if(u.pathname==='/v1/refunds' && request.method==='GET')return Response.json({object:'list',has_more:false,data:refunds.filter(r=>r.payment_intent===u.searchParams.get('payment_intent'))});
 if(u.pathname==='/v1/refunds' && request.method==='POST'){
  const body=new URLSearchParams(await request.text()),r={id:'re_'+randomUUID(),payment_intent:body.get('payment_intent'),amount:Number(body.get('amount')),currency:'usd',status:'succeeded',metadata:{onechange_refund:body.get('metadata[onechange_refund]')}};
  refunds.push(r);return Response.json(r);
 }
 throw Error('Unexpected Stripe request: '+u.pathname);
}}));
const db=await mf.getD1Database('DB'),base='http://localhost';
async function sql(source){const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor c in sys.stdin.read():\n s+=c\n if c==';' and sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:source,encoding:'utf8'}));for(const s of statements)await db.prepare(s).run();}
let n=0;
function client(){const cookies=new Map(),ip='127.0.0.'+(++n);return async(path,body,method='POST')=>{
 const multipart=body instanceof FormData,request=new Request(new URL(path,base),{method:body===undefined?'GET':method,headers:{origin:base,'cf-connecting-ip':ip,cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...(!multipart&&body!==undefined?{'content-type':'application/json'}:{})},body:body===undefined?undefined:multipart?body:JSON.stringify(body)});
 const r=await mf.dispatchFetch(request.url,{method:request.method,headers:Object.fromEntries(request.headers),body:body===undefined?undefined:await request.arrayBuffer()});
 for(const line of r.headers.getSetCookie()){const [key,...value]=line.split(';')[0].split('=');cookies.set(key,value.join('='));}
 const text=await r.text();return {status:r.status,data:(r.headers.get('content-type')||'').includes('json')&&text?JSON.parse(text):text};
};}
async function login(c,email){assert.equal((await c('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'})).status,200);const code=(await c('/api/mail?email='+email)).data.body;assert.equal((await c('/api/auth/sign-in/email-otp',{email,otp:code})).status,200);return (await c('/api/session')).data.user.id;}
async function purchase(user,pack='posting'){const id=randomUUID();await db.prepare("INSERT INTO test_purchases(id,user_id,package,status,paid_at,payment_intent_id,amount_total) VALUES(?,?,?,'paid',datetime('now'),?,559)").bind(id,user,pack,'pi_'+id).run();return id;}
const photo=readFileSync(new URL('./fixtures/upload-photo.png',import.meta.url));
function upload(id=randomUUID(),options={}){const crop={x:.5,y:.5,zoom:1,width:1536,height:1024},form=new FormData();form.set('metadata',JSON.stringify({id,name:'Credit test',description:'Should I try shorter hair?',framing:{ratio:.75,original:crop,edited:crop},replaceId:null,...options}));for(const side of ['original','edited'])form.set(side,new Blob([photo],{type:'image/png'}),side+'.png');return form;}
try{
 for(const file of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort())await sql(readFileSync(new URL('../migrations/'+file,import.meta.url),'utf8'));
 const alice=client(),bob=client(),guest=client(),uid=await login(alice,'credit-test@example.com');await login(bob,'other-credit-test@example.com');
 await db.prepare('INSERT INTO participation(user_id,unlocked_at) VALUES(?,CURRENT_TIMESTAMP)').bind(uid).run();
 const pack=await purchase(uid),free=randomUUID(),second=randomUUID(),third=randomUUID();
 assert.equal((await guest('/api/billing')).status,401);
 assert.equal((await alice('/api/billing/checkout',{package:'posting',requestId:randomUUID()})).status,410);
 assert.equal((await alice('/api/comparisons',upload(free))).status,201);
 assert.equal((await alice('/api/comparisons',upload())).status,409);
 assert.equal((await alice('/api/billing')).data.balances.postingCredits,5);
 // A failed replacement does not close the existing change.
 assert.equal((await alice('/api/comparisons',upload(randomUUID(),{replaceId:free,name:''}))).status,400);
 assert.equal((await alice('/api/my-comparisons')).data.comparisons.find(c=>c.id===free).status,'live');
 const retries=await Promise.all([alice('/api/comparisons',upload(second,{replaceId:free})),alice('/api/comparisons',upload(second,{replaceId:free}))]);
 assert.ok(retries.every(r=>[200,201].includes(r.status)),JSON.stringify(retries));
 assert.equal((await alice('/api/comparisons',upload(randomUUID(),{replaceId:free}))).status,409);
 assert.equal((await alice('/api/comparisons',upload(third,{replaceId:second}))).status,201);
 let library=(await alice('/api/my-comparisons')).data;
 assert.equal(library.comparisons.filter(c=>c.status==='live').length,1);
 assert.equal(library.comparisons.filter(c=>c.status==='retired').length,2);
 assert.ok(library.nextPostAt);assert.equal(library.monthlyLimit,undefined);
 assert.equal((await alice('/api/comparisons',upload(randomUUID(),{replaceId:third}))).status,429);
 assert.equal((await alice('/api/my-comparisons')).data.comparisons.find(c=>c.id===third).status,'live');
 // Retired offer receipts can still be refunded; posting no longer spends them.
 assert.equal((await bob('/api/billing/refund',{purchaseId:pack,requestId:randomUUID(),units:5})).status,404);
 const bill=(await alice('/api/billing')).data;assert.deepEqual(bill.purchases[0].refundQuote,{units:5,amount:559,subtotal:499});
 assert.deepEqual({subtotal:bill.purchases[0].amountSubtotal,total:bill.purchases[0].amountTotal,draft:bill.purchases[0].draftId},{subtotal:499,total:559,draft:null},'Receipt uses stored purchase amounts, not the current offer price');
 assert.deepEqual((await bob('/api/billing')).data.purchases,[],'Receipts are private to their owner');
 const refundId=randomUUID(),refunded=await alice('/api/billing/refund',{purchaseId:pack,requestId:refundId,units:5});assert.equal(refunded.status,200,JSON.stringify(refunded));assert.equal(refunded.data.amount,559);
 await alice('/api/billing/refund',{purchaseId:pack,requestId:refundId,units:5});assert.equal(refunds.length,1);
 assert.equal((await alice('/api/billing')).data.balances.postingCredits,0);
 for(const id of [free,second,third])assert.equal((await alice(`/api/comparisons/${id}/image/original`)).status,200);
 assert.equal((await guest('/api/comparisons/'+free)).status,404);
 assert.equal((await bob(`/api/comparisons/${free}/image/original`)).status,404);
 // Moving earlier dates outside the rolling day allows a new replacement in the same month.
 await db.prepare("UPDATE comparisons SET created_at=datetime('now','-2 days') WHERE owner_id=?").bind(uid).run();
 assert.equal((await alice('/api/my-comparisons')).data.nextPostAt,null);
 // A real signed raw-body refund event passes routing/auth; unsigned cannot.
 const raw=JSON.stringify({id:'evt_credit_test',object:'event',type:'charge.refunded',livemode:false,data:{object:{payment_intent:'pi_'+pack}}}),t=Math.floor(Date.now()/1000),signature=createHmac('sha256',secret).update(t+'.'+raw).digest('hex');
 assert.equal((await mf.dispatchFetch(base+'/api/billing/webhook',{method:'POST',body:raw})).status,400);
 assert.equal((await mf.dispatchFetch(base+'/api/billing/webhook',{method:'POST',headers:{'stripe-signature':`t=${t},v1=${signature}`},body:raw})).status,200);
 const ai=await purchase(uid,'ai'),packageId=randomUUID();
 assert.equal((await bob('/api/billing/ai-test/start',{purchaseId:ai,requestId:randomUUID(),original:'test-photo-a',change:'Short hair'})).status,404);
 assert.equal((await alice('/api/billing/ai-test/start',{purchaseId:ai,requestId:packageId,original:'test-photo-a',change:'Short hair'})).status,200);
 const failed=await alice('/api/billing/ai-test/output',{packageId,requestId:randomUUID(),slot:1,parentId:null,fail:true});assert.equal(failed.data.status,'failed');
 const saved=await alice('/api/billing/ai-test/output',{packageId,requestId:randomUUID(),slot:1,parentId:null,fail:false});assert.equal(saved.data.status,'delivered');
 assert.equal((await bob('/api/billing/ai-output/'+saved.data.id)).status,404);
 assert.match((await alice('/api/billing/ai-output/'+saved.data.id)).data,/No AI image was generated/);
 assert.equal((await alice('/api/billing/refund',{purchaseId:ai,requestId:randomUUID(),units:1})).status,409);
 const objects=await (await mf.getR2Bucket('IMAGES')).list();assert.equal(objects.objects.length,7,'Three publications plus one saved AI test output; retries leave no orphan objects');
 console.log('PASS: single live change, no consent flag or monthly quota, retired checkout, concurrent retry, daily cap, atomic replacement, tax-inclusive refund, ownership, signed webhook, AI failure/retry and private R2 outputs.');
}finally{await mf.dispose();}
