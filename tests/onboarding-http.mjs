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
 const choices=ids.slice(0,5).map((id,i)=>({id,rating:i%3-1,responseMs:[1234,0,300001,'500',undefined][i]}));
 for(const invalid of [[],[...choices, {id:ids[5],rating:0}],[choices[0],choices[0]],[{id:ids[0],rating:9}]])
  assert.equal((await guest('/api/onboarding/choice',{email,choices:invalid})).status,400);
 const token=(await guest('/api/onboarding/choice',{email,choices})).data.token;
 assert.equal(typeof token,'string');assert.equal((await guest('/api/comparisons/'+ids[0])).data.total,initialTotal);
 assert.equal((await db.prepare('SELECT COUNT(*) n FROM votes').first()).n,0);
 assert.equal((await guest('/api/onboarding/claim',{token})).status,401);
 const callback='/c/'+ids[4]+'#continue='+token;
 assert.equal((await guest('/api/auth/sign-in/magic-link',{email,callbackURL:callback,errorCallbackURL:callback})).status,200);
 const link=(await mail(guest,email)).body;
 const verified=await voter(link);assert.equal(verified.status,302);assert.equal(new URL(verified.location,base).hash,'#continue='+token);
 const claimed=await voter('/api/onboarding/claim',{token});assert.equal(claimed.status,200);
 assert.deepEqual(claimed.data.outcomes.map(value=>value.outcome),Array(5).fill('saved'));
 assert.equal(claimed.data.participation.votesGiven,5);assert.equal(claimed.data.participation.unlocked,false);
 assert.equal((await voter('/api/session')).data.profile,null);
 assert.deepEqual(claimed.data.participation.opinionCounts,[2,2,1]);
 assert.equal((await voter('/api/comparisons/'+ids[0])).data.total,initialTotal+1);
 const retry=await voter('/api/onboarding/claim',{token});assert.ok(retry.data.outcomes.every(value=>value.outcome==='existing'));assert.equal(retry.data.participation.votesGiven,5);
 await voter('/api/comparisons/'+ids[0]+'/vote',{rating:-1,responseMs:8999});await voter('/api/onboarding/claim',{token});assert.equal((await voter('/api/comparisons/'+ids[0])).data.myVote,-1);
 const duration = async id => (await db.prepare('SELECT response_ms FROM votes WHERE comparison_id=?').bind(id).first()).response_ms;
 assert.deepEqual(await Promise.all(ids.slice(0,5).map(duration)),[1234,null,null,null,null]);
 assert.deepEqual((await voter('/api/session')).data.participation.opinionCounts,[2,2,1]);
 await login(other,'other-onboarding@example.com');assert.equal((await other('/api/onboarding/claim',{token})).status,400);
 assert.equal((await voter('/api/onboarding/claim',{token:token+'x'})).status,400);
 const expired=await voter(link);assert.equal(expired.status,302);assert.match(expired.location,/INVALID_TOKEN/);
 for(const [i,id] of ids.slice(5,7).entries()) {
  const vote=await voter('/api/comparisons/'+id+'/vote',{rating:0,responseMs:i ? -100 : 562});assert.equal(vote.status,200);assert.equal(vote.data.participation.votesGiven,6+i);
  assert.equal(await duration(id),i ? null : 562);
  assert.doesNotMatch(JSON.stringify(vote.data),/response_ms|responseMs|medianMs/);
 }
 await login(device,email);
 const parallel=await Promise.all([voter('/api/comparisons/'+ids[7]+'/vote',{rating:1}),device('/api/comparisons/'+ids[8]+'/vote',{rating:1})]);
 assert.deepEqual(parallel.map(r=>r.status).sort(),[200,428]);
 assert.equal((await device('/api/session')).data.participation.votesGiven,8);
 assert.equal((await voter('/api/comparisons/'+ids[9]+'/vote',{rating:0})).status,428);
 assert.equal((await voter('/api/profile',{gender:'Woman',ageRange:'35–44'},'PUT')).status,400);
 const profile={gender:'Woman',ageRange:'35–44',changeIntent:'Yes'};
 assert.equal((await device('/api/profile',profile,'PUT')).status,200);
 assert.equal((await voter('/api/session')).data.participation.votesGiven,8);
 // Earlier opinions gain the saved profile without being rewritten.
 const uid=(await voter('/api/session')).data.user.id;
 assert.equal((await db.prepare('SELECT COUNT(*) n FROM votes v JOIN profiles p ON p.user_id=v.user_id WHERE v.user_id=? AND p.change_intent=?').bind(uid,profile.changeIntent).first()).n,8);
 for(const id of ids.slice(0,10))assert.equal((await voter('/api/comparisons/'+id+'/vote',{rating:0})).status,200);
 const progress=(await device('/api/session')).data.participation;assert.equal(progress.votesGiven,10);assert.equal(progress.unlocked,true);assert.equal(progress.progressToNextTarget,0);
 // Replayed and overlapping five-choice claims are atomic and preserve existing votes.
 const returning=client();await login(returning,'returning@example.com');
 const returningChoices=ids.slice(0,5).map(id=>({id,rating:1}));
 const returningToken=(await guest('/api/onboarding/choice',{email:'returning@example.com',choices:returningChoices})).data.token;
 const repeats=await Promise.all([returning('/api/onboarding/claim',{token:returningToken}),returning('/api/onboarding/claim',{token:returningToken})]);
 assert.equal(repeats.flatMap(r=>r.data.outcomes).filter(value=>value.outcome==='saved').length,5);
 const nextChoices=ids.slice(5,10).map(id=>({id,rating:0}));
 const nextToken=(await guest('/api/onboarding/choice',{email:'returning@example.com',choices:nextChoices})).data.token;
 const partial=await returning('/api/onboarding/claim',{token:nextToken});
 assert.equal(partial.data.participation.votesGiven,8);
 assert.deepEqual(partial.data.outcomes.map(value=>value.outcome),['saved','saved','saved','profile_required','profile_required']);
 assert.equal((await returning('/api/onboarding/claim',{token:nextToken})).data.participation.votesGiven,8);
 await returning('/api/profile',profile,'PUT');
 const resumed=await returning('/api/onboarding/claim',{token:nextToken});
 assert.equal(resumed.data.outcomes.filter(value=>value.outcome==='saved').length,2);assert.equal(resumed.data.participation.votesGiven,10);assert.equal(resumed.data.participation.unlocked,true);
 // One closed, one moderated and one own change do not discard the other opinions.
 const mixedChoices=ids.slice(0,5).map(id=>({id,rating:0}));
 const mixedToken=(await guest('/api/onboarding/choice',{email:'other-onboarding@example.com',choices:mixedChoices})).data.token;
 const otherId=(await other('/api/session')).data.user.id;
 await db.prepare("UPDATE comparisons SET status='retired' WHERE id=?").bind(ids[0]).run();
 await db.prepare("UPDATE comparisons SET moderation_status='removed' WHERE id=?").bind(ids[1]).run();
 await db.prepare('UPDATE comparisons SET owner_id=? WHERE id=?').bind(otherId,ids[2]).run();
 const mixed=await other('/api/onboarding/claim',{token:mixedToken});
 assert.deepEqual(mixed.data.outcomes.map(value=>value.outcome),['unavailable','unavailable','own','saved','saved']);assert.equal(mixed.data.participation.votesGiven,2);
 // The old request/response contract remains usable for already-open clients.
 const legacyToken=(await guest('/api/onboarding/choice',{email:'other-onboarding@example.com',id:ids[5],rating:1})).data.token;
 assert.equal((await other('/api/onboarding/claim',{token:legacyToken})).data.outcome,'saved');
 console.log('PASS: five guest choices remain uncounted before verification; real cross-device magic link; batch validation; retries and concurrent claims; existing edits preserved; email binding/tampering; invalid-link recovery; votes 6/7/8; concurrent ninth-vote gate; profile backfill; returning-account partial claims and resume; ten-vote unlock/extensions; mixed closed/moderated/own choices; old-client compatibility.');
} finally {await mf.dispose();}
