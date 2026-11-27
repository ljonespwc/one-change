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
 const guest=client(),voter=client(),other=client(),device=client();
 const ids=(await guest('/api/comparisons')).data.map(c=>c.id);
 const email='onboarding@example.com';
 const initialTotal=(await guest('/api/comparisons/'+ids[0])).data.total;
 assert.equal((await guest('/api/comparisons/'+ids[0]+'/vote',{rating:1})).status,401);
 assert.equal((await guest('/api/onboarding/choice',{email,id:ids[0],rating:1},'POST','https://wrong.example')).status,403);
 assert.equal((await guest('/api/onboarding/choice',{email,id:ids[0],rating:8})).status,400);
 const token=(await guest('/api/onboarding/choice',{email,id:ids[0],rating:1})).data.token;
 assert.equal(typeof token,'string');assert.equal((await guest('/api/comparisons/'+ids[0])).data.total,initialTotal);
 assert.equal((await guest('/api/onboarding/claim',{token})).status,401);
 const callback='/c/'+ids[0]+'#continue='+token;
 assert.equal((await guest('/api/auth/sign-in/magic-link',{email,callbackURL:callback,errorCallbackURL:callback})).status,200);
 const link=(await mail(guest,email)).body;
 const verified=await voter(link);assert.equal(verified.status,302);assert.equal(new URL(verified.location,base).hash,'#continue='+token);
 const claimed=await voter('/api/onboarding/claim',{token});assert.equal(claimed.status,200);assert.equal(claimed.data.outcome,'saved');assert.equal(claimed.data.participation.votesGiven,1);
 assert.equal((await voter('/api/session')).data.profile,null);
 assert.deepEqual(claimed.data.participation.opinionCounts,[0,0,0,1,0]);
 assert.equal((await voter('/api/comparisons/'+ids[0])).data.total,initialTotal+1);
 const retry=await voter('/api/onboarding/claim',{token});assert.equal(retry.data.outcome,'existing');assert.equal(retry.data.participation.votesGiven,1);
 await voter('/api/comparisons/'+ids[0]+'/vote',{rating:-1});await voter('/api/onboarding/claim',{token});assert.equal((await voter('/api/comparisons/'+ids[0])).data.myVote,-1);
 assert.deepEqual((await voter('/api/session')).data.participation.opinionCounts,[0,1,0,0,0]);
 await login(other,'other-onboarding@example.com');assert.equal((await other('/api/onboarding/claim',{token})).status,400);
 assert.equal((await voter('/api/onboarding/claim',{token:token+'x'})).status,400);
 const expired=await voter(link);assert.equal(expired.status,302);assert.match(expired.location,/INVALID_TOKEN/);
 const second=await voter('/api/comparisons/'+ids[1]+'/vote',{rating:0});assert.equal(second.status,200);assert.equal(second.data.participation.votesGiven,2);
 await login(device,email);
 const parallel=await Promise.all([voter('/api/comparisons/'+ids[2]+'/vote',{rating:2}),device('/api/comparisons/'+ids[3]+'/vote',{rating:2})]);
 assert.deepEqual(parallel.map(r=>r.status).sort(),[200,428]);
 assert.equal((await device('/api/session')).data.participation.votesGiven,3);
 assert.equal((await voter('/api/comparisons/'+ids[4]+'/vote',{rating:0})).status,428);
 assert.equal((await voter('/api/profile',{gender:'Woman',ageRange:'35–44'},'PUT')).status,400);
 const profile={gender:'Woman',ageRange:'35–44',personalStyle:'Mostly understated'};
 assert.equal((await device('/api/profile',profile,'PUT')).status,200);
 assert.equal((await voter('/api/session')).data.participation.votesGiven,3);
 // Earlier opinions now join to the saved profile without being rewritten.
 const uid=(await voter('/api/session')).data.user.id;
 assert.equal((await db.prepare('SELECT COUNT(*) n FROM votes v JOIN profiles p ON p.user_id=v.user_id WHERE v.user_id=? AND p.personal_style=?').bind(uid,profile.personalStyle).first()).n,3);
 for(const id of ids.slice(0,10))assert.equal((await voter('/api/comparisons/'+id+'/vote',{rating:0})).status,200);
 const progress=(await device('/api/session')).data.participation;assert.equal(progress.votesGiven,10);assert.equal(progress.unlocked,true);assert.equal(progress.availableExtensions,1);
 // Closing a change before verification grants no vote or credit.
 const closedToken=(await guest('/api/onboarding/choice',{email:'other-onboarding@example.com',id:ids[10],rating:1})).data.token;
 await db.prepare("UPDATE comparisons SET status='retired' WHERE id=?").bind(ids[10]).run();
 assert.equal((await other('/api/onboarding/claim',{token:closedToken})).data.outcome,'unavailable');assert.equal((await other('/api/session')).data.participation.votesGiven,0);
 // Owner account detected after signing in: never claim a self-vote.
 await db.prepare('UPDATE comparisons SET owner_id=? WHERE id=?').bind(uid,ids[0]).run();
 assert.equal((await voter('/api/onboarding/claim',{token})).data.outcome,'own');
 console.log('PASS: guest no-write; origin/input guards; real magic link across clients; exact callback; verified first credit; retries/edit preservation; email binding/tampering; invalid-link recovery; profile-free votes 2/3; concurrent fourth-vote gate; cross-device progress; profile validation/backfill; 10-vote unlock/extensions; closed/self-vote handling.');
} finally {await mf.dispose();}
