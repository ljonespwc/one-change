import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const base=process.env.TEST_BASE || 'http://127.0.0.1:3436';
const created=[];
function client() {
  const cookies=new Map();
  return async(path,body,method='POST')=>{
    const multipart=body instanceof FormData;
    const response=await fetch(base+path,{method:body===undefined?'GET':method,redirect:'manual',headers:{origin:base,cookie:[...cookies].map(([k,v])=>`${k}=${v}`).join('; '),...(!multipart&&body!==undefined?{'content-type':'application/json'}:{})},body:body===undefined?undefined:multipart?body:JSON.stringify(body)});
    for(const line of response.headers.getSetCookie()){const [key,...rest]=line.split(';')[0].split('=');cookies.set(key,rest.join('='));}
    const type=response.headers.get('content-type')||'';
    return {status:response.status,data:type.includes('json')?await response.json():await response.arrayBuffer()};
  };
}
async function signIn(client,label) {
  const email=`creator-http-${label}-${Date.now()}@example.com`;
  assert.equal((await client('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'})).status,200);
  const {data:mail}=await client('/api/mail?email='+encodeURIComponent(email));
  assert.equal((await client('/api/auth/sign-in/email-otp',{email,otp:mail.body})).status,200);
}
const crop={x:.2,y:.7,zoom:1.3,width:1536,height:1024};
const photo=readFileSync(new URL('../public/images/nina-pair.png',import.meta.url));
function body(id,replaceId=null,ratio=1,bad=false) {
  const form=new FormData();form.set('metadata',JSON.stringify({id,name:'Creator check',change:'Shorter hair',description:'Would you go shorter?',framing:{ratio,original:crop,edited:{...crop,x:.8}},replaceId,consent:true}));
  form.set('original',new Blob([bad?'not an image':photo],{type:'image/png'}),'original.png');form.set('edited',new Blob([photo],{type:'image/png'}),'edited.png');return form;
}
const localSQL=sql=>execFileSync(process.execPath,['node_modules/wrangler/bin/wrangler.js','d1','execute','DB','--local','--command',sql],{cwd:new URL('..',import.meta.url),stdio:'pipe'});
const guest=client(),creator=client(),voter=client();
const baseline=(await guest('/api/comparisons')).data.filter(i=>['nina-shorter-hair','theo-glasses','maya-fringe'].includes(i.id)).map(i=>({id:i.id,counts:i.counts}));
try {
  assert.equal((await guest('/api/comparisons',body(crypto.randomUUID()))).status,401);
  assert.equal((await guest('/api/my-comparisons')).status,401);
  await signIn(creator,'owner');await signIn(voter,'voter');
  // This suite starts with an unlocked creator; participation-http covers earning access.
  const creatorId=(await creator('/api/session')).data.user.id.replaceAll("'","''");
  localSQL(`INSERT INTO participation(user_id,unlocked_at) VALUES ('${creatorId}',CURRENT_TIMESTAMP)`);
  assert.equal((await creator('/api/comparisons',body(crypto.randomUUID(),null,1,true))).status,400);
  const first=crypto.randomUUID();created.push(first);
  let result=await creator('/api/comparisons',body(first)); assert.equal(result.status,201,JSON.stringify(result.data));
  assert.equal(result.data.total,0);assert.equal(result.data.isOwner,true);assert.deepEqual(result.data.framing.original,crop);
  assert.equal((await creator('/api/comparisons/'+first+'/vote',{rating:2})).status,403);
  const publicItem=(await guest('/api/comparisons/'+first)).data;assert.equal(publicItem.isOwner,false);assert.equal(publicItem.owner_id,undefined);assert.equal(publicItem.original_key,undefined);
  assert.equal((await guest(publicItem.originalImage)).status,200);
  assert.equal((await voter('/api/my-comparisons')).data.comparisons.length,0);
  assert.equal((await voter('/api/comparisons/'+first+'/vote',{rating:2})).status,403);
  await voter('/api/profile',{gender:'Prefer not to say',ageRange:'Prefer not to say',personalStyle:'Prefer not to say'},'PUT');
  assert.equal((await voter('/api/comparisons/'+first+'/vote',{rating:0})).data.total,1);
  assert.equal((await creator('/api/comparisons',body(crypto.randomUUID()))).status,409);
  assert.equal((await creator('/api/comparisons',body(crypto.randomUUID(),first,1,true))).status,400);
  assert.equal((await guest('/api/comparisons/'+first)).status,200);
  const attempts=[crypto.randomUUID(),crypto.randomUUID()];created.push(...attempts);
  const racing=await Promise.all(attempts.map(id=>creator('/api/comparisons',body(id,first,.75))));
  assert.equal(racing.filter(r=>r.status===201).length,1);assert.ok(racing.filter(r=>r.status!==201).every(r=>[409,429].includes(r.status)));
  const second=racing.find(r=>r.status===201).data.id;
  assert.equal((await creator('/api/comparisons',body(second,first,.75))).status,200);
  assert.equal((await guest('/api/comparisons/'+first)).status,404);assert.equal((await guest(publicItem.originalImage)).status,404);
  assert.equal((await creator(publicItem.originalImage)).status,200);
  assert.equal((await voter('/api/comparisons/'+first+'/vote',{rating:2})).status,404);
  let saved=(await creator('/api/my-comparisons')).data;assert.equal(saved.comparisons.length,2);assert.equal(saved.comparisons.find(i=>i.id===first).total,1);assert.equal(saved.monthlyUsed,2);
  assert.equal(saved.monthlyLimit,2);assert.ok(saved.nextPostAt);
  assert.equal((await creator('/api/comparisons',body(crypto.randomUUID(),second))).status,429);
  assert.equal((await guest('/api/comparisons/'+second)).status,200);
  localSQL(`UPDATE comparisons SET created_at=datetime('now','start of month','-2 days') WHERE id IN (${created.map(id=>`'${id}'`).join(',')})`);
  const third=crypto.randomUUID();created.push(third);assert.equal((await creator('/api/comparisons',body(third,second))).status,201);
  assert.equal((await creator('/api/my-comparisons')).data.monthlyUsed,1);
  assert.equal((await guest('/api/comparisons/'+third)).status,200);
  const after=(await guest('/api/comparisons')).data.filter(i=>baseline.some(b=>b.id===i.id)).map(i=>({id:i.id,counts:i.counts}));assert.deepEqual(after,baseline);
  console.log('PASS: upload validation, owner privacy, stable framing, zero-start results, self-vote exclusion, profile gate, atomic replacement, concurrent requests, retry idempotency, retired links, private history, two-post monthly cap and next-month allowance, unchanged fixture votes.');
} finally {
  if(created.length) localSQL(`UPDATE comparisons SET status='retired' WHERE id IN (${created.map(id=>`'${id}'`).join(',')})`);
}
