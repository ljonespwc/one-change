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
let clientNumber=0;
function client(){const ip=`127.0.0.${++clientNumber}`,cookies=new Map();return async(path,body,method='POST',origin=base)=>{
 const multipart=body instanceof FormData;const request=new Request(new URL(path,base),{method:body===undefined?'GET':method,redirect:'manual',headers:{origin,'cf-connecting-ip':ip,cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...(!multipart&&body!==undefined?{'content-type':'application/json'}:{})},body:body===undefined?undefined:multipart?body:JSON.stringify(body)});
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
  assert.equal((await guest('/api/profile',{gender:'Woman',ageRange:'35–44',personalStyle:'Mostly understated'},'PUT')).status,401);
  // A returning account keeps its earlier answers but must answer the new question.
  await db.prepare('INSERT INTO profiles (user_id,gender,age_range,country) VALUES (?,?,?,?)').bind(ownerId,'Woman','35–44','Canada').run();
  const legacy=(await owner('/api/session')).data;
  assert.deepEqual(legacy.profile,{gender:'Woman',ageRange:'35–44',personalStyle:null});
  assert.equal(legacy.participation.unlocked,true);
  for(const answer of [undefined,null,'','Canada','Something else']) {
    assert.equal((await owner('/api/profile',{gender:'Woman',ageRange:'35–44',personalStyle:answer},'PUT')).status,400);
  }
  assert.equal((await owner('/api/profile',{gender:'Woman',ageRange:'35–44',country:'Canada'},'PUT')).status,400);
  assert.equal((await owner('/api/session')).data.profile.personalStyle,null);
  assert.equal((await owner('/api/comparisons',upload(ids[0]))).status,201);
  assert.equal((await taken('/api/comparisons',upload(ids[1]))).status,201);
  assert.equal((await owner(`/api/comparisons/${ids[1]}/vote`,{rating:0})).status,403);
  assert.equal((await owner('/api/profile',{gender:'Woman',ageRange:'35–44',personalStyle:'Mostly understated'},'PUT')).status,200);
  assert.equal((await owner('/api/session')).data.profile.personalStyle,'Mostly understated');
  assert.equal((await db.prepare('SELECT country FROM profiles WHERE user_id=?').bind(ownerId).first()).country,'Canada');
  assert.equal((await owner(`/api/comparisons/${ids[1]}/vote`,{rating:0})).status,200);
  assert.equal((await guest(`/api/my-comparisons/${ids[0]}/results`)).status,401);
  assert.equal((await taken(`/api/my-comparisons/${ids[0]}/results`)).status,404);
  assert.equal((await owner(`/api/my-comparisons/${ids[0]}/results`)).data.audience.gender.status,'empty');
  const inserts=[];
  for(let n=0;n<20;n++){const id=`night-${stamp}-${n}`;inserts.push(`INSERT INTO user VALUES ('${id}','Voter','${id}@example.com',1,NULL,0,0); INSERT INTO profiles (user_id,gender,age_range,country,personal_style) VALUES ('${id}','${n<10?'Woman':'Man'}','35–44','','Mostly understated'); INSERT INTO votes(user_id,comparison_id,rating) VALUES ('${id}','${ids[0]}',${n%5-2});`);}
  await sql(inserts.join('\n'));
  let result=(await owner(`/api/my-comparisons/${ids[0]}/results`)).data;
  assert.equal(result.comparison.total,20);assert.deepEqual(result.comparison.counts,[4,4,4,4,4]);assert.equal(result.audience.gender.groups.length,2);assert.equal(result.audience.age.groups[0].total,20);
  assert.equal(result.audience.country,undefined);
  assert.equal(result.audience.style.groups[0].label,'Mostly understated');
  // Unanswered legacy profiles remain Not shared, never assigned a style.
  await sql(`UPDATE profiles SET personal_style=NULL WHERE user_id LIKE 'night-${stamp}-%'`);
  let styles=(await owner(`/api/my-comparisons/${ids[0]}/results`)).data.audience.style;
  assert.equal(styles.groups[0].label,'Not shared');assert.equal(styles.groups[0].total,20);
  for(let n=0;n<20;n++)await db.prepare('UPDATE profiles SET personal_style=? WHERE user_id=?').bind(n<10?'Mostly understated':'Mostly bold',`night-${stamp}-${n}`).run();
  styles=(await owner(`/api/my-comparisons/${ids[0]}/results`)).data.audience.style;
  assert.equal(styles.status,'ready');assert.equal(styles.groups.length,2);
  assert.equal(styles.groups.every(group=>group.total===10),true);
  assert.equal(JSON.stringify(result).includes('night-'+stamp),false);
  await sql(`DELETE FROM votes WHERE user_id='night-${stamp}-19'`);
  result=(await owner(`/api/my-comparisons/${ids[0]}/results`)).data;
  assert.deepEqual(result.audience.gender,{status:'waiting',groups:[]});assert.deepEqual(result.audience.style,{status:'waiting',groups:[]});
  const publicResult=(await guest(`/api/comparisons/${ids[0]}`)).data;
  assert.equal(publicResult.audience,undefined);assert.equal(publicResult.total,19);
  // An older session must still verify the current inbox, even after recent activity.
  await db.prepare('UPDATE session SET createdAt=?,updatedAt=? WHERE userId=?').bind(new Date(Date.now()-31*60000).toISOString(),new Date().toISOString(),ownerId).run();
  assert.equal((await owner('/api/session')).data.emailChangeRequiresCurrentVerification,true);
  const oldSessionRequest=await owner('/api/auth/email-otp/request-email-change',{newEmail,verifyCurrentEmail:false,createdAt:new Date().toISOString()});
  assert.equal(oldSessionRequest.status,403);assert.equal(oldSessionRequest.data.code,'CURRENT_EMAIL_VERIFICATION_REQUIRED');
  assert.equal(await mail(owner,newEmail),null);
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
  assert.equal(after.user.id,ownerId);assert.equal(after.user.email,newEmail);assert.equal(after.profile.personalStyle,'Mostly understated');
  assert.equal((await owner('/api/my-comparisons')).data.comparisons[0].id,ids[0]);
  assert.equal((await owner(`/api/comparisons/${ids[1]}`)).data.myVote,0);
  assert.equal((await owner('/api/my-comparisons')).data.monthlyUsed,1);
  assert.equal((await mail(owner,ownerEmail)).kind,'notice');
  assert.match((await guest(oldLink)).location,/error=/);
  assert.match((await guest(newPendingLink)).location,/error=/);
  assert.equal((await owner('/api/auth/email-otp/change-email',{newEmail,otp:newCode})).status,400);
  assert.equal((await owner('/api/auth/email-otp/resend-email-change',{newEmail})).status,409);
  // A recent sign-in goes straight to the new inbox. Refresh activity never extends the window.
  const recent=client(),recentEmail=`recent-${stamp}@example.com`,recentNew=`recent-new-${stamp}@example.com`;
  const recentSession=await login(recent,recentEmail),recentId=recentSession.user.id;
  assert.equal(recentSession.emailChangeRequiresCurrentVerification,false);
  const oldInboxCount=(await db.prepare('SELECT COUNT(*) AS count FROM local_mail WHERE email=?').bind(recentEmail).first()).count;
  await db.prepare('UPDATE session SET createdAt=?,updatedAt=? WHERE userId=?').bind(new Date(Date.now()-29*60000).toISOString(),new Date().toISOString(),recentId).run();
  assert.equal((await recent('/api/session')).data.emailChangeRequiresCurrentVerification,false);
  assert.equal((await recent('/api/auth/email-otp/request-email-change',{newEmail:recentNew})).status,200);
  assert.equal((await db.prepare('SELECT COUNT(*) AS count FROM local_mail WHERE email=?').bind(recentEmail).first()).count,oldInboxCount);
  assert.equal((await recent('/api/session')).data.user.email,recentEmail);
  const recentCode=(await mail(recent,recentNew)).body;
  assert.equal((await recent('/api/auth/email-otp/change-email',{newEmail:recentNew,otp:'000000'===recentCode?'111111':'000000'})).status,400);
  // Authorization lasts for the existing ten-minute pending change, even if sign-in crosses 30 minutes.
  await db.prepare('UPDATE session SET createdAt=?,updatedAt=? WHERE userId=?').bind(new Date(Date.now()-30*60000).toISOString(),new Date().toISOString(),recentId).run();
  assert.equal((await recent('/api/session')).data.emailChangeRequiresCurrentVerification,true);
  const expiredWindow=await recent('/api/auth/email-otp/request-email-change',{newEmail:`boundary-${stamp}@example.com`});
  assert.equal(expiredWindow.status,403);assert.equal(expiredWindow.data.code,'CURRENT_EMAIL_VERIFICATION_REQUIRED');
  assert.equal((await recent('/api/auth/email-otp/change-email',{newEmail:recentNew,otp:recentCode})).status,200);
  const recentAfter=(await recent('/api/session')).data;
  assert.equal(recentAfter.user.id,recentId);assert.equal(recentAfter.user.email,recentNew);
  assert.equal((await mail(recent,recentEmail)).kind,'notice');
  assert.match((await mail(recent,recentEmail)).body,new RegExp(recentNew.replaceAll('.','\\.')));
  assert.equal((await recent('/api/auth/email-otp/change-email',{newEmail:recentNew,otp:recentCode})).status,400);
  // Future timestamps also fail closed; recent browser activity is not proof of sign-in.
  await db.prepare('UPDATE session SET createdAt=? WHERE userId=?').bind(new Date(Date.now()+60000).toISOString(),recentId).run();
  assert.equal((await recent('/api/session')).data.emailChangeRequiresCurrentVerification,true);
  assert.equal((await recent('/api/auth/email-otp/request-email-change',{newEmail:`future-${stamp}@example.com`})).status,403);
  // A fresh sign-in on another client finds the same account, ownership, and vote.
  assert.equal((await guest('/api/auth/sign-in/magic-link',{email:newEmail,callbackURL:'/your-comparisons'})).status,200);
  const signed=await guest((await mail(guest,newEmail)).body);assert.equal(signed.status,302);assert.equal(signed.location.includes('error='),false);
  const freshMagicSession=(await guest('/api/session')).data;
  assert.equal(freshMagicSession.user.id,ownerId);assert.equal(freshMagicSession.emailChangeRequiresCurrentVerification,false);
  assert.equal((await guest(`/api/comparisons/${ids[1]}`)).data.myVote,0);
  await sql(`UPDATE comparisons SET status='retired' WHERE id='${ids[0]}'`);
  assert.equal((await taken(`/api/comparisons/${ids[0]}`)).status,404);
  assert.equal((await owner(`/api/my-comparisons/${ids[0]}/results`)).data.comparison.total,19);
  const afterBaseline=(await taken('/api/comparisons')).data.filter(i=>baseline.some(b=>b.id===i.id)).map(i=>({id:i.id,counts:i.counts}));assert.deepEqual(afterBaseline,baseline);
  console.log('PASS: legacy profile preservation, personal-style validation and vote gating, personal-style results and small-group suppression, private results ownership, neutral counting, demographic threshold/subtraction protection, public privacy, email verification, resend/cooldown/old-code invalidation, existing address rejection, same account/history/allowance/votes, old magic-link invalidation, old-address notices for both paths, 30-minute recent-sign-in boundary, stale/future session and client-flag rejection, cross-client sign-in, retired-result access, and all original live comparisons unchanged.');
} finally {await sql(`UPDATE comparisons SET status='retired' WHERE id IN ('${ids[0]}','${ids[1]}')`);}

}finally{await mf.dispose();}
