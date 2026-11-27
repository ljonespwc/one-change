// Uses the built Worker with disposable in-memory D1/R2, never .wrangler/state.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const workerRoot=fileURLToPath(new URL('../dist/worker/',import.meta.url));
const workerModules=['index.js',...readdirSync(workerRoot+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:workerRoot+n,contents:readFileSync(workerRoot+n,'utf8')}));
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:fileURLToPath(new URL('../dist/worker/index.js',import.meta.url)),modules:workerModules,modulesRoot:workerRoot,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'participation-isolated-testing-secret-123456789',LOCAL_EMAIL:'true'}}));
const base='http://localhost';
function client(){const cookies=new Map();return async(path,body,method='POST',origin=base,requestBase=base)=>{
 const multipart=body instanceof FormData;
 const request=new Request(requestBase+path,{method:body===undefined?'GET':method,redirect:'manual',headers:{origin,'cf-connecting-ip':'127.0.0.1',cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...(!multipart&&body!==undefined?{'content-type':'application/json'}:{})},body:body===undefined?undefined:multipart?body:JSON.stringify(body)});
 const r=await mf.dispatchFetch(request.url,{method:request.method,redirect:'manual',headers:Object.fromEntries(request.headers),body:body===undefined?undefined:await request.arrayBuffer()});
 for(const line of r.headers.getSetCookie()){const [key,...value]=line.split(';')[0].split('=');cookies.set(key,value.join('='));}
 return {status:r.status,data:(r.headers.get('content-type')||'').includes('json')?await r.json():await r.arrayBuffer()};
};}
async function signIn(c,email){assert.equal((await c('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'})).status,200);const mail=await c('/api/mail?email='+encodeURIComponent(email));assert.equal((await c('/api/auth/sign-in/email-otp',{email,otp:mail.data.body})).status,200);}
const guest=client(),owner=client(),device=client(),other=client();
function body(id,replaceId=null){const f=new FormData(),crop={x:.5,y:.5,zoom:1,width:1536,height:1024};const photo=readFileSync(new URL('../public/images/nina-pair.png',import.meta.url));f.set('original',new Blob([photo],{type:'image/png'}),'before.png');f.set('edited',new Blob([photo],{type:'image/png'}),'after.png');f.set('metadata',JSON.stringify({id,name:'API check',change:'Glasses',description:'Should I try these frames?',framing:{ratio:.75,original:crop,edited:crop},consent:true,replaceId}));return f;}
try {
 const db=await mf.getD1Database('DB');
 const sql=readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort().map(n=>readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8')).join('\n');
 const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,json,sys\nout=[];part=''\nfor line in sys.stdin:\n part+=line\n if sqlite3.complete_statement(part):out.append(part);part=''\nprint(json.dumps(out))"],{input:sql,encoding:'utf8'}));
 for(const statement of statements)await db.prepare(statement).run();
 await signIn(owner,'owner@example.com');await signIn(device,'owner@example.com');await signIn(other,'other@example.com');
 const profile={gender:'Prefer not to say',ageRange:'Prefer not to say',personalStyle:'Prefer not to say'};
 const id=crypto.randomUUID();assert.equal((await owner('/api/comparisons',body(id))).status,403);
 assert.equal((await guest('/api/comparisons/maya-fringe/vote',{rating:0})).status,401);
 await owner('/api/profile',profile,'PUT');await other('/api/profile',profile,'PUT');
 assert.deepEqual((await owner('/api/session')).data.participation.opinionCounts,[0,0,0,0,0]);
 // More inventory exists only inside this disposable runtime.
 for(let n=0;n<100;n++)await db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,created_at) SELECT ?,'QA','Hair','Question','','[0,0,0,0,0]',MAX(position)+1,CURRENT_TIMESTAMP FROM comparisons").bind('qa-'+n).run();
 for(let n=0;n<9;n++)assert.equal((await owner('/api/comparisons/qa-'+n+'/vote',{rating:0})).status,200);
 assert.equal((await owner('/api/comparisons/qa-0/vote',{rating:2})).data.participation.votesGiven,9);
 assert.deepEqual((await owner('/api/session')).data.participation.opinionCounts,[0,0,8,0,1]);
 for(const [n,rating] of [[1,-2],[2,-1],[3,1]]) assert.equal((await owner('/api/comparisons/qa-'+n+'/vote',{rating})).status,200);
 assert.equal((await owner('/api/comparisons',body(id))).status,403);
 const tenth=await owner('/api/comparisons/qa-9/vote',{rating:0});assert.equal(tenth.data.participation.unlocked,true);
 assert.equal((await device('/api/session')).data.participation.votesGiven,10);
 assert.deepEqual(tenth.data.participation.opinionCounts,[1,1,6,1,1]);
 assert.deepEqual((await device('/api/session')).data.participation.opinionCounts,[1,1,6,1,1]);
 assert.deepEqual((await other('/api/session')).data.participation.opinionCounts,[0,0,0,0,0]);
 let posted=await owner('/api/comparisons',body(id));assert.equal(posted.status,201,JSON.stringify(posted.data));assert.equal(posted.data.feedLimit,110);assert.equal(posted.data.total,0);
 assert.equal((await owner('/api/comparisons',body(id))).data.feedLimit,110);
 assert.equal((await owner('/api/comparisons/'+id+'/vote',{rating:0})).status,403);
 assert.deepEqual((await owner('/api/session')).data.participation.opinionCounts,[1,1,6,1,1]);
 assert.equal((await owner('/api/feed')).data.some(c=>c.id===id),false);
 const previewPath='/api/feed?preview=1&seen='+Array.from({length:99},(_,n)=>'qa-'+(n+1)).join(',');
 const previewFeed=(await owner(previewPath)).data;
 assert.equal(previewFeed.some(c=>c.id===id),true);
 assert.equal(previewFeed.some(c=>c.id==='qa-0'),true);
 assert.equal((await owner('/api/session',undefined,'GET','http://qa.example','http://qa.example')).data.user.email,'owner@example.com');
 const hostedFeed=await owner(previewPath,undefined,'GET','http://qa.example','http://qa.example');
 assert.equal(hostedFeed.status,200);
 assert.equal(hostedFeed.data.some(c=>c.id===id || c.id==='qa-0'),false);

 assert.equal((await guest('/api/comparisons/'+id+'/extend',{feedLimit:110})).status,401);
 assert.equal((await other('/api/comparisons/'+id+'/extend',{feedLimit:110})).status,409);
 for(let n=10;n<20;n++)await owner('/api/comparisons/qa-'+n+'/vote',{rating:0});
 await db.prepare("UPDATE comparisons SET baseline='[0,0,110,0,0]' WHERE id=?").bind(id).run();
 assert.equal((await guest('/api/feed')).data.some(c=>c.id===id),false);
 const claims=await Promise.all([owner('/api/comparisons/'+id+'/extend',{feedLimit:110}),device('/api/comparisons/'+id+'/extend',{feedLimit:110})]);assert.deepEqual(claims.map(r=>r.status).sort(),[200,409]);
 assert.equal((await owner('/api/my-comparisons')).data.comparisons[0].feedLimit,120);
 // Direct retrieval and voting remain available after feed exit.
 assert.equal((await guest('/api/comparisons/'+id)).status,200);
 assert.equal((await other('/api/comparisons/'+id+'/vote',{rating:0})).data.total,111);
 for(let n=20;n<100;n++)assert.equal((await owner('/api/comparisons/qa-'+n+'/vote',{rating:0})).status,200);
 for(let limit=120;limit<200;limit+=10)assert.equal((await owner('/api/comparisons/'+id+'/extend',{feedLimit:limit})).status,200);
 assert.equal((await owner('/api/comparisons/'+id+'/extend',{feedLimit:200})).status,400);
 assert.equal((await device('/api/session')).data.participation.availableExtensions,0);
 assert.equal((await owner('/api/feed')).data.some(c=>c.id===id || c.id.startsWith('qa-')),false);
 assert.equal((await owner('/api/comparisons',body(crypto.randomUUID()))).status,409);
 const second=crypto.randomUUID();assert.equal((await owner('/api/comparisons',body(second,id))).data.feedLimit,100);
 assert.equal((await guest('/api/comparisons/'+id)).status,404);
 // Owner-initiated closing: same stored results, no public images or quota refund.
 assert.equal((await other('/api/comparisons/'+second+'/vote',{rating:1})).status,200);
 const secondItem=(await guest('/api/comparisons/'+second)).data;
 assert.equal((await guest(secondItem.originalImage)).status,200);
 assert.equal((await guest('/api/comparisons/'+second+'/close',{})).status,401);
 assert.equal((await other('/api/comparisons/'+second+'/close',{})).status,404);
 assert.equal((await owner('/api/comparisons/'+second+'/close',{},'POST','https://wrong.example')).status,403);
 assert.equal((await guest('/api/comparisons/'+second)).status,200);
 const beforeClose=(await owner('/api/my-comparisons')).data;
 const closed=await owner('/api/comparisons/'+second+'/close',{});
 assert.equal(closed.status,200);assert.equal(closed.data.comparison.status,'retired');assert.equal(closed.data.comparison.total,1);assert.equal(closed.data.participation.activeLook,null);
 const closedAgain=await device('/api/comparisons/'+second+'/close',{});assert.equal(closedAgain.status,200);assert.equal(closedAgain.data.comparison.total,1);
 assert.equal((await guest('/api/comparisons/'+second)).status,404);
 assert.equal((await guest(secondItem.originalImage)).status,404);
 assert.equal((await other(secondItem.editedImage)).status,404);
 assert.equal((await owner(secondItem.originalImage)).status,200);
 assert.equal((await other('/api/comparisons/'+second+'/vote',{rating:-2})).status,404);
 assert.equal((await owner('/api/my-comparisons/'+second+'/results')).data.comparison.total,1);
 const afterClose=(await owner('/api/my-comparisons')).data;
 assert.deepEqual((await other('/api/session')).data.participation.opinionCounts,[0,0,1,1,0]);
 assert.equal(afterClose.monthlyUsed,beforeClose.monthlyUsed);assert.equal(afterClose.dailyUsed,beforeClose.dailyUsed);
 assert.equal(afterClose.participation.unlocked,true);assert.equal(afterClose.participation.availableExtensions,beforeClose.participation.availableExtensions);
 assert.equal((await owner('/api/comparisons/'+second+'/extend',{feedLimit:100})).status,409);
 assert.equal(afterClose.monthlyLimit,2);assert.equal(afterClose.monthlyUsed,2);assert.ok(afterClose.nextPostAt);
 assert.equal((await owner('/api/comparisons',body(crypto.randomUUID()))).status,429);
 // Move only this disposable owner's earlier posts into the prior month.
 await db.prepare("UPDATE comparisons SET created_at=datetime('now','start of month','-2 days') WHERE id IN (?,?)").bind(id,second).run();
 assert.equal((await owner('/api/my-comparisons')).data.monthlyUsed,0);
 const third=crypto.randomUUID();assert.equal((await owner('/api/comparisons',body(third))).status,201);
 await device('/api/comparisons/'+second+'/close',{});assert.equal((await owner('/api/session')).data.participation.activeLook.id,third);
 const race=await Promise.all([other('/api/comparisons/'+third+'/vote',{rating:0}),owner('/api/comparisons/'+third+'/close',{})]);
 assert.ok([200,404].includes(race[0].status));assert.equal(race[1].status,200);
 const final=(await owner('/api/my-comparisons/'+third+'/results')).data.comparison;
 assert.equal(final.status,'retired');assert.equal(final.total,race[0].status===200?1:0);
 assert.equal((await other('/api/comparisons/'+third+'/vote',{rating:0})).status,404);
 assert.equal((await guest('/api/feed')).data.some(c=>[second,third].includes(c.id)),false);
 console.log('PASS: isolated Worker/D1/R2 HTTP flow; upload gate, profile gate, tenth vote, second-device progress, first publication/110, retries, owner privacy, concurrent claims, direct-link voting, 200 cap, feed exclusions replacement without reused credit, owner-only closing, concurrent vote/close, preserved history/images/usage, retired public access and safe retries.');
} finally {await mf.dispose();}
