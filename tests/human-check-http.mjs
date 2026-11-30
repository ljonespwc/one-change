// Disposable Worker/D1, deterministic Siteverify responses, no live email or votes.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const root=fileURLToPath(new URL('../dist/worker/',import.meta.url));
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
let calls=0,serial=0;
const fresh=(action='vote',kind='good')=>`${action}:${kind}:${++serial}`;
const verify=async request=>{
  assert.equal(request.url,'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  const body=await request.json();assert.equal(body.secret,'isolated-secret');assert.ok(body.idempotency_key);calls++;
  const [action,kind]=body.response.split(':');
  if(kind==='unavailable')return new Response('Unavailable',{status:503});
  return Response.json({success:kind!=='invalid',action,hostname:kind==='wrong-host'?'other.example':'localhost',challenge_ts:new Date(Date.now()-(kind==='expired'?310_000:0)).toISOString()});
};
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'isolated-human-check-secret-123456789',LOCAL_EMAIL:'true',HUMAN_CHECK_ENABLED:'true',TURNSTILE_SITE_KEY:'isolated-site',TURNSTILE_SECRET_KEY:'isolated-secret'},outboundService:verify}));
const db=await mf.getD1Database('DB'),base='http://localhost';
async function sql(source) {
 const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor c in sys.stdin.read():\n s+=c\n if c==';' and sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:source.trimEnd().endsWith(';')?source:source+';',encoding:'utf8'}));
 for(const statement of statements)await db.prepare(statement).run();
}
function client(ip='192.0.2.1') {
 const cookies=new Map();
 return async(path,body,token,method='POST',origin=base)=>{
  const r=await mf.dispatchFetch(new URL(path,base).href,{method:body===undefined?'GET':method,redirect:'manual',headers:{origin,'cf-connecting-ip':ip,cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...(body===undefined?{}:{'content-type':'application/json'}),...(token?{'X-Turnstile-Token':token}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  for(const line of r.headers.getSetCookie()){const [key,...value]=line.split(';')[0].split('=');cookies.set(key,value.join('='));}
  const text=await r.text();return {status:r.status,location:r.headers.get('location'),retry:r.headers.get('retry-after'),cache:r.headers.get('cache-control'),data:(r.headers.get('content-type')||'').includes('json')&&text?JSON.parse(text):text};
 };
}
const count=async()=>Number((await db.prepare('SELECT COUNT(*) n FROM votes').first()).n);
const clearLimits=()=>db.prepare("DELETE FROM rateLimit WHERE key LIKE 'human:%'").run();
const expireGrants=()=>db.prepare("UPDATE verification SET expiresAt=? WHERE id LIKE 'human:session:%'").bind(new Date(Date.now()-1).toISOString()).run();
const status=client=>client('/api/human-check?action=vote');
try {
 for(const n of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort())await sql(readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8'));
 const guest=client(),voter=client('192.0.2.2'),device=client('192.0.2.3');
 assert.deepEqual((await guest('/api/human-check')).data,{enabled:true,siteKey:'isolated-site'});
 assert.deepEqual((await status(guest)).data,{enabled:true,siteKey:'isolated-site',verified:false,verifiedUntil:0});
 assert.equal((await status(guest)).cache,'no-store');
 const ids=(await guest('/api/comparisons')).data.map(c=>c.id),email='human-test@example.com';
 const sendPath='/api/auth/sign-in/magic-link';
 assert.equal((await guest(sendPath,{email,callbackURL:'/'})).status,403);
 assert.equal((await guest('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'})).status,403);
 for(const path of ['/api/auth/sign-in/magic-link/','/api/auth/sign-in/magic-link?test=1','/api/auth/sign-in/%6dagic-link','/api/auth//sign-in/magic-link','/api/auth/email-otp/send-verification-otp/']){
  assert.ok([400,403,404].includes((await guest(path,{email,type:'sign-in',callbackURL:'/'})).status),'alternate sign-in path must not bypass verification: '+path);
 }
 assert.equal(calls,0);assert.equal((await db.prepare('SELECT COUNT(*) n FROM local_mail').first()).n,0);
 const choice=(await guest('/api/onboarding/choice',{email,id:ids[0],rating:1})).data.token;
 const callback='/c/'+ids[0]+'#continue='+choice;
 assert.equal((await guest(sendPath,{email,callbackURL:callback},fresh('signin'))).status,200);
 const link=(await guest('/api/mail?email='+email)).data.body;
 const signed=await voter(link);assert.equal(signed.status,302);assert.equal(new URL(signed.location,base).hash,'#continue='+choice);
 const uid=(await voter('/api/session')).data.user.id;
 assert.equal((await status(voter)).data.verified,false,'sign-in proof does not grant voting verification');
 assert.equal((await voter('/api/comparisons/'+ids[0]+'/vote?verified=true&verifiedUntil=9999999999999',{rating:1,verified:true,verifiedUntil:9999999999999})).status,403,'client claims cannot grant verification');
 assert.equal((await voter('/api/onboarding/claim',{token:choice})).status,403);assert.equal(await count(),0);
 for(const bad of [fresh('signin'),fresh('vote','wrong-host'),fresh('vote','expired'),fresh('vote','invalid')]) {
  assert.equal((await voter('/api/onboarding/claim',{token:choice},bad)).status,403);assert.equal(await count(),0);
 }
 assert.equal((await voter('/api/onboarding/claim',{token:choice},fresh('vote','unavailable'))).status,503);assert.equal(await count(),0);
 const first=(await voter('/api/onboarding/claim',{token:choice},fresh())).data;
 assert.equal(first.outcome,'saved');assert.equal(first.participation.votesGiven,1);
 const grant=(await status(voter)).data;
 assert.equal(grant.verified,true);assert.ok(grant.verifiedUntil>Date.now()+3_590_000&&grant.verifiedUntil<=Date.now()+3_600_000);
 assert.equal((await voter('/api/onboarding/claim',{token:choice})).data.outcome,'existing');assert.equal(await count(),1);
 const vote=(id,rating,token)=>voter('/api/comparisons/'+id+'/vote',{rating},token);
 await clearLimits();
 const callsAfterGrant=calls;
 for(let n=0;n<20;n++)assert.equal((await vote(ids[0],n%5-2)).status,200);
 assert.equal(calls,callsAfterGrant,'twenty saved votes use no new Turnstile proof or provider call');
 assert.deepEqual((await status(voter)).data,grant,'votes do not extend the fixed hour');
 assert.equal((await voter(sendPath,{email,callbackURL:'/'})).status,403,'voting grant never bypasses sign-in protection');
 await expireGrants();await clearLimits();
 assert.equal((await status(voter)).data.verified,false);
 assert.equal((await vote(ids[0],-2)).status,403);
 assert.equal((await voter('/api/comparisons/'+ids[0])).data.myVote,2);
 assert.equal((await vote(ids[0],-2,fresh('vote','unavailable'))).status,503);
 assert.equal((await voter('/api/comparisons/'+ids[0])).data.myVote,2);
 assert.equal((await status(voter)).data.verified,false,'provider failure cannot renew verification');
 assert.equal((await vote(ids[0],-2,fresh())).status,200);assert.equal(await count(),1);
 assert.equal((await status(voter)).data.verified,true,'fresh proof renews an expired grant');
 // A second browser signs in with OTP; human checks do not alter its code flow.
 assert.equal((await device('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'},fresh('signin'))).status,200);
 const otp=(await device('/api/mail?email='+email)).data.body;
 assert.equal((await device('/api/auth/sign-in/email-otp',{email,otp})).status,200);
 assert.equal((await device('/api/session')).data.user.id,uid);
 assert.equal((await status(device)).data.verified,false,'another browser on the same account needs its own verification');
 assert.equal((await device('/api/comparisons/'+ids[1]+'/vote',{rating:0})).status,403);
 await clearLimits();await expireGrants();
 // Simulate Siteverify accepting the same token concurrently during convergence.
 const replay=fresh();
 const parallel=await Promise.all([vote(ids[1],0,replay),device('/api/comparisons/'+ids[2]+'/vote',{rating:2},replay)]);
 assert.deepEqual(parallel.map(r=>r.status).sort(),[200,403]);assert.equal(await count(),2);
 await expireGrants();
 assert.equal((await vote(ids[1],1,replay)).status,403);
 await voter('/api/profile',{gender:'Woman',ageRange:'35–44',personalStyle:'Mostly understated'},undefined,'PUT');
 for(const id of ids.slice(0,10))assert.equal((await vote(id,0,fresh())).status,200);
 assert.equal((await voter('/api/session')).data.participation.votesGiven,10);
 // Feed, skip-equivalent reads, results and social preview reads consume no slots.
 const before=(await db.prepare("SELECT count FROM rateLimit WHERE key=?").bind('human:vote:account:'+uid).first()).count;
 for(let n=0;n<5;n++){assert.equal((await voter('/api/feed')).status,200);assert.equal((await voter('/api/comparisons/'+ids[0])).status,200);assert.equal((await status(voter)).data.verified,true);}
 assert.equal((await db.prepare("SELECT count FROM rateLimit WHERE key=?").bind('human:vote:account:'+uid).first()).count,before);
 await clearLimits();
 for(let n=0;n<30;n++)assert.equal((await vote(ids[0],n%5-2)).status,200);
 const limited=await vote(ids[0],2);assert.equal(limited.status,429);assert.ok(Number(limited.retry)>0&&Number(limited.retry)<=60);
 assert.equal((await device('/api/onboarding/claim',{token:choice},fresh())).status,429,'claim shares account vote limit');
 await db.prepare("UPDATE rateLimit SET lastRequest=? WHERE key=?").bind(Date.now()-61_000,'human:vote:account:'+uid).run();
 assert.equal((await vote(ids[0],2)).status,200);
 assert.equal(await count(),10);assert.equal((await voter('/api/session')).data.participation.votesGiven,10);
 // A five-choice claim consumes five slots, retaining the existing per-opinion limit.
 await clearLimits();
 const batchToken=(await guest('/api/onboarding/choice',{email,choices:ids.slice(0,5).map(id=>({id,rating:0}))})).data.token;
 const batchProof=fresh();
 assert.equal((await voter('/api/onboarding/claim',{token:batchToken},batchProof)).status,200);
 assert.equal((await db.prepare('SELECT count FROM rateLimit WHERE key=?').bind('human:vote:account:'+uid).first()).count,5);
 assert.equal((await voter('/api/onboarding/claim',{token:batchToken})).status,200,'remembered grant also authorizes an idempotent batch claim');
 assert.equal((await db.prepare('SELECT count FROM rateLimit WHERE key=?').bind('human:vote:account:'+uid).first()).count,10);
 await db.prepare('UPDATE rateLimit SET count=27 WHERE key=?').bind('human:vote:account:'+uid).run();
 assert.equal((await voter('/api/onboarding/claim',{token:batchToken},fresh())).status,429,'batch cannot exceed remaining account allowance');
 assert.equal((await db.prepare('SELECT count FROM rateLimit WHERE key=?').bind('human:vote:account:'+uid).first()).count,27);
 assert.equal((await vote(ids[0],0,fresh())).status,200,'a single opinion still fits the remaining allowance');
 // Accounts share the broad network limit, but another network remains usable.
 await clearLimits();
 const neighbor=client('192.0.2.2'),neighborEmail='neighbor@example.com';
 assert.equal((await neighbor(sendPath,{email:neighborEmail,callbackURL:'/'},fresh('signin'))).status,200);
 await neighbor((await neighbor('/api/mail?email='+neighborEmail)).data.body);
 assert.equal((await vote(ids[3],0,fresh())).status,200);
 await db.prepare("UPDATE rateLimit SET count=299 WHERE key LIKE 'human:vote:network:%'").run();
 assert.equal((await vote(ids[3],1,fresh())).status,200);
 assert.equal((await neighbor('/api/comparisons/'+ids[3]+'/vote',{rating:1},fresh())).status,429);
 assert.equal((await device('/api/comparisons/'+ids[3]+'/vote',{rating:2},fresh())).status,200);
 await clearLimits();
 // Unauthenticated/self/closed/removed votes cannot reach verification or count.
 assert.equal((await guest('/api/comparisons/'+ids[0]+'/vote',{rating:1},fresh())).status,401);
 await db.prepare('UPDATE comparisons SET owner_id=? WHERE id=?').bind(uid,ids[0]).run();
 assert.equal((await vote(ids[0],1,fresh())).status,403);
 await db.prepare("UPDATE comparisons SET status='retired' WHERE id=?").bind(ids[1]).run();
 assert.equal((await vote(ids[1],1,fresh())).status,404);
 await db.prepare("UPDATE comparisons SET moderation_status='removed' WHERE id=?").bind(ids[2]).run();
 assert.equal((await vote(ids[2],1,fresh())).status,404);
 // Sign-out/new login and revoked authentication cannot reuse a remembered grant.
 await clearLimits();
 assert.equal((await vote(ids[3],1)).status,200);
 assert.equal((await voter('/api/auth/sign-out',{})).status,200);
 assert.equal((await status(voter)).data.verified,false);
 assert.equal((await vote(ids[3],1)).status,401);
 assert.equal((await voter(sendPath,{email,callbackURL:'/'},fresh('signin'))).status,200);
 await voter((await voter('/api/mail?email='+email)).data.body);
 assert.equal((await status(voter)).data.verified,false,'new login does not inherit old session grant');
 assert.equal((await vote(ids[3],1)).status,403);
 assert.equal((await vote(ids[3],1,fresh())).status,200);
 assert.equal((await status(voter)).data.verified,true);
 await db.prepare('DELETE FROM session WHERE userId=?').bind(uid).run();
 assert.equal((await status(voter)).data.verified,false,'revocation immediately removes authorization despite retained grant row');
 assert.equal((await vote(ids[3],1)).status,401);
 console.log('PASS: 60-minute session grant; 20 proof-free saved votes; fixed expiry and renewal; separate browsers, sign-out/new login and revoked sessions; sign-in unchanged; missing/invalid/expired/wrong-action/wrong-host checks; provider outage/retry; concurrent replay; shared account/network caps including five-choice costs; reads unaffected; ownership/visibility/profile/unlock gates.');
} finally {await mf.dispose();}
