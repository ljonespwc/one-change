// Isolated full account flow; never reads or writes the user's local D1/R2.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const root=fileURLToPath(new URL('../dist/worker/',import.meta.url));
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'isolated-account-testing-secret-123456789',LOCAL_EMAIL:'true'}}));
const db=await mf.getD1Database('DB'),base='http://localhost';
const stamp=Date.now(),ownerEmail=`night-owner-${stamp}@example.com`,newEmail=`night-new-${stamp}@example.com`,takenEmail=`night-taken-${stamp}@example.com`,ids=[crypto.randomUUID(),crypto.randomUUID()];
async function sql(source) {
 const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor c in sys.stdin.read():\n s+=c\n if c==';' and sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:source.trimEnd().endsWith(';')?source:source+';',encoding:'utf8'}));
 for(const statement of statements)await db.prepare(statement).run();
}
function client(){const cookies=new Map();return async(path,body,method='POST',origin=base)=>{
 const multipart=body instanceof FormData;const request=new Request(new URL(path,base),{method:body===undefined?'GET':method,redirect:'manual',headers:{origin,'cf-connecting-ip':'127.0.0.1',cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...(!multipart&&body!==undefined?{'content-type':'application/json'}:{})},body:body===undefined?undefined:multipart?body:JSON.stringify(body)});
 const r=await mf.dispatchFetch(request.url,{method:request.method,redirect:'manual',headers:Object.fromEntries(request.headers),body:body===undefined?undefined:await request.arrayBuffer()});
 for(const line of r.headers.getSetCookie()){const [key,...value]=line.split(';')[0].split('=');cookies.set(key,value.join('='));}
 const text=await r.text();return {status:r.status,location:r.headers.get('location'),data:(r.headers.get('content-type')||'').includes('json')&&text?JSON.parse(text):text};
};}
async function mail(client,email){return (await client('/api/mail?email='+encodeURIComponent(email))).data;}
async function login(client,email){let r=await client('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'});assert.equal(r.status,200,JSON.stringify(r));r=await client('/api/auth/sign-in/email-otp',{email,otp:(await mail(client,email)).body});assert.equal(r.status,200,JSON.stringify(r));return (await client('/api/session')).data;}
try {
 for(const n of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort())await sql(readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8'));
const photo=readFileSync(new URL('../public/images/nina-pair.png',import.meta.url));
function upload(id){const crop={x:.5,y:.5,zoom:1,width:1536,height:1024},form=new FormData();form.set('metadata',JSON.stringify({id,name:'Night check',change:'Shorter hair',description:'Would you go shorter?',framing:{ratio:.75,original:crop,edited:crop},replaceId:null,consent:true}));for(const side of ['original','edited'])form.set(side,new Blob([photo],{type:'image/png'}),side+'.png');return form;}
const owner=client(),taken=client(),guest=client();
const baseline=(await guest('/api/comparisons')).data.map(i=>({id:i.id,counts:i.counts}));
try {
  const before=await login(owner,ownerEmail); await login(taken,takenEmail);
  const ownerId=before.user.id;
  // Existing-creator fixtures isolate this suite from first-upload onboarding.
  const takenId=(await taken('/api/session')).data.user.id;
  await sql(`INSERT INTO participation(user_id,unlocked_at) VALUES ('${ownerId.replaceAll("'","''")}',CURRENT_TIMESTAMP),('${takenId.replaceAll("'","''")}',CURRENT_TIMESTAMP)`);
  await owner('/api/profile',{gender:'Woman',ageRange:'35–44',country:'Canada'},'PUT');
  assert.equal((await owner('/api/comparisons',upload(ids[0]))).status,201);
  assert.equal((await taken('/api/comparisons',upload(ids[1]))).status,201);
  assert.equal((await owner(`/api/comparisons/${ids[1]}/vote`,{rating:0})).status,200);
  assert.equal((await guest(`/api/my-comparisons/${ids[0]}/results`)).status,401);
  assert.equal((await taken(`/api/my-comparisons/${ids[0]}/results`)).status,404);
  assert.equal((await owner(`/api/my-comparisons/${ids[0]}/results`)).data.audience.gender.status,'empty');
  const inserts=[];
  for(let n=0;n<20;n++){const id=`night-${stamp}-${n}`;inserts.push(`INSERT INTO user VALUES ('${id}','Voter','${id}@example.com',1,NULL,0,0); INSERT INTO profiles VALUES ('${id}','${n<10?'Woman':'Man'}','35–44','Canada'); INSERT INTO votes(user_id,comparison_id,rating) VALUES ('${id}','${ids[0]}',${n%5-2});`);}
  await sql(inserts.join('\n'));
  let result=(await owner(`/api/my-comparisons/${ids[0]}/results`)).data;
  assert.equal(result.comparison.total,20);assert.deepEqual(result.comparison.counts,[4,4,4,4,4]);assert.equal(result.audience.gender.groups.length,2);assert.equal(result.audience.age.groups[0].total,20);
  assert.equal(JSON.stringify(result).includes('night-'+stamp),false);
  await sql(`DELETE FROM votes WHERE user_id='night-${stamp}-19'`);
  result=(await owner(`/api/my-comparisons/${ids[0]}/results`)).data;
  assert.deepEqual(result.audience.gender,{status:'waiting',groups:[]});assert.equal(result.audience.country.groups[0].total,19);
  const publicResult=(await guest(`/api/comparisons/${ids[0]}`)).data;
  assert.equal(publicResult.audience,undefined);assert.equal(publicResult.total,19);
  // Pending credentials for both inboxes must become unusable after the switch.
  assert.equal((await owner('/api/auth/sign-in/magic-link',{email:ownerEmail,callbackURL:'/your-comparisons'})).status,200);
  const oldLink=(await mail(owner,ownerEmail)).body;
  assert.equal((await owner('/api/auth/sign-in/magic-link',{email:newEmail,callbackURL:'/your-comparisons'})).status,200);
  const newPendingLink=(await mail(owner,newEmail)).body;
  assert.equal((await guest('/api/auth/email-otp/request-email-change',{newEmail,otp:'000000'})).status,401);
  assert.equal((await owner('/api/auth/email-otp/request-email-change',{newEmail,otp:'000000'},'POST','https://wrong.example')).status,403);
  assert.equal((await owner('/api/auth/email-otp/request-email-change',{newEmail:takenEmail,otp:'000000'})).status,409);
  assert.equal((await owner('/api/auth/email-otp/request-email-change',{newEmail,otp:'000000'})).status,400);
  assert.equal((await owner('/api/auth/email-otp/send-verification-otp',{email:ownerEmail,type:'email-verification'})).status,200);
  const oldCode=(await mail(owner,ownerEmail)).body;
  let requested=await owner('/api/auth/email-otp/request-email-change',{newEmail,otp:oldCode});assert.equal(requested.status,200,JSON.stringify(requested));
  const firstNewCode=(await mail(owner,newEmail)).body;
  assert.equal((await owner('/api/auth/email-otp/resend-email-change',{newEmail})).status,429);
  await sql(`UPDATE local_mail SET created_at=datetime('now','-61 seconds') WHERE email='${newEmail}' AND kind='code'; UPDATE rateLimit SET lastRequest=0 WHERE key='email-resend:${ownerId}'`);
  assert.equal((await owner('/api/auth/email-otp/resend-email-change',{newEmail})).status,200);
  const newCode=(await mail(owner,newEmail)).body;
  assert.equal((await owner('/api/auth/email-otp/change-email',{newEmail,otp:firstNewCode})).status,400);
  const changed=await owner('/api/auth/email-otp/change-email',{newEmail,otp:newCode});assert.equal(changed.status,200,JSON.stringify(changed));
  const after=(await owner('/api/session')).data;
  assert.equal(after.user.id,ownerId);assert.equal(after.user.email,newEmail);assert.equal(after.profile.country,'Canada');
  assert.equal((await owner('/api/my-comparisons')).data.comparisons[0].id,ids[0]);
  assert.equal((await owner(`/api/comparisons/${ids[1]}`)).data.myVote,0);
  assert.equal((await owner('/api/my-comparisons')).data.monthlyUsed,1);
  assert.equal((await mail(owner,ownerEmail)).kind,'notice');
  assert.match((await guest(oldLink)).location,/error=/);
  assert.match((await guest(newPendingLink)).location,/error=/);
  assert.equal((await owner('/api/auth/email-otp/change-email',{newEmail,otp:newCode})).status,400);
  assert.equal((await owner('/api/auth/email-otp/resend-email-change',{newEmail})).status,409);
  // A fresh sign-in on another client finds the same account, ownership, and vote.
  assert.equal((await guest('/api/auth/sign-in/magic-link',{email:newEmail,callbackURL:'/your-comparisons'})).status,200);
  const signed=await guest((await mail(guest,newEmail)).body);assert.equal(signed.status,302);assert.equal(signed.location.includes('error='),false);
  assert.equal((await guest('/api/session')).data.user.id,ownerId);
  assert.equal((await guest(`/api/comparisons/${ids[1]}`)).data.myVote,0);
  await sql(`UPDATE comparisons SET status='retired' WHERE id='${ids[0]}'`);
  assert.equal((await taken(`/api/comparisons/${ids[0]}`)).status,404);
  assert.equal((await owner(`/api/my-comparisons/${ids[0]}/results`)).data.comparison.total,19);
  const afterBaseline=(await taken('/api/comparisons')).data.filter(i=>baseline.some(b=>b.id===i.id)).map(i=>({id:i.id,counts:i.counts}));assert.deepEqual(afterBaseline,baseline);
  console.log('PASS: private results ownership, neutral counting, demographic threshold/subtraction protection, public privacy, email verification, resend/cooldown/old-code invalidation, existing address rejection, same account/history/allowance/votes, old magic-link invalidation, old-address notice, cross-client sign-in, retired-result access, and all original live comparisons unchanged.');
} finally {await sql(`UPDATE comparisons SET status='retired' WHERE id IN ('${ids[0]}','${ids[1]}')`);}

}finally{await mf.dispose();}
