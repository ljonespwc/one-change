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
 const names=readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort();
 for(const n of names.filter(n=>!n.startsWith('0014')))await sql(readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8'));
 const guest=client(),owner=client(),device=client(),other=client(),maxOwner=client();
 const account=await login(owner,'milestone-owner@example.com');
 const uid=account.user.id;
 await owner('/api/profile',{gender:'Woman',ageRange:'35–44',personalStyle:'Mostly understated'},'PUT');
 await login(device,'milestone-owner@example.com');
 await login(other,'milestone-other@example.com');
 const initial=(await db.prepare('SELECT * FROM comparisons ORDER BY id').all()).results;
 const users=(await db.prepare('SELECT * FROM user ORDER BY id').all()).results;
 await sql(readFileSync(new URL('../migrations/0014_milestone_celebrations.sql',import.meta.url),'utf8'));
 assert.deepEqual((await db.prepare('SELECT * FROM comparisons ORDER BY id').all()).results.map(({completion_shown_at,...item})=>item),initial);
 assert.deepEqual((await db.prepare('SELECT * FROM user ORDER BY id').all()).results,users);
 assert.equal((await guest('/api/milestones/claim',{})).status,401);
 assert.equal((await owner('/api/milestones/claim',{},'POST','https://untrusted.example')).status,403);
 const claim=c=>c('/api/milestones/claim',{});
 assert.equal((await claim(owner)).data,null);
 // Enough distinct, unowned comparisons for each real credit/extension path.
 for(let i=0;i<105;i++)await db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,status,created_at) VALUES(?,'Fictional','Hair','Question','/images/maya-pair.png','[0,0,0,0,0]',?,'live',CURRENT_TIMESTAMP)").bind('milestone-vote-'+i,100+i).run();
 const vote=async(c,i,rating=0)=>{const result=await c('/api/comparisons/milestone-vote-'+i+'/vote',{rating});assert.equal(result.status,200,JSON.stringify(result));return result;};
 for(let i=0;i<9;i++)await vote(owner,i);
 await vote(owner,0,2);assert.equal((await claim(owner)).data,null);
 assert.equal((await owner('/api/comparisons/milestone-vote-9/vote',{rating:9})).status,400);
 assert.equal((await claim(owner)).data,null);
 await vote(owner,9);
 const parallel=await Promise.all([claim(owner),claim(device),claim(owner),claim(device)]);
 assert.ok(parallel.every(r=>r.status===200));
 assert.equal(parallel.filter(r=>r.data?.milestone.kind==='unlock').length,1);
 assert.equal(parallel.find(r=>r.data)?.data.participation.votesGiven,10);
 assert.ok((await db.prepare('SELECT unlock_shown_at FROM participation WHERE user_id=?').bind(uid).first()).unlock_shown_at);
 assert.equal((await claim(owner)).data,null);assert.equal((await claim(device)).data,null);
 // A signed-in stranger cannot acknowledge another account's milestone.
 assert.equal((await other('/api/milestones/claim',{userId:uid,kind:'unlock'})).data,null);
 async function publish(id,userId) {
  await db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,status,created_at) SELECT ?,'Creator','Copper hair','Should I try copper hair?','/images/jules-copper-hair-pair.webp','[0,0,0,0,0]',MAX(position)+1,?,'live',CURRENT_TIMESTAMP FROM comparisons").bind(id,userId).run();
 }
 async function total(id,n) {await db.prepare('UPDATE comparisons SET baseline=? WHERE id=?').bind(JSON.stringify([0,0,n,0,0]),id).run();}
 await publish('milestone-first',uid);
 assert.equal((await owner('/api/comparisons/milestone-first')).data.feedLimit,110);
 for(let i=10;i<20;i++)await vote(owner,i);
 assert.equal((await owner('/api/comparisons/milestone-first/extend',{feedLimit:110})).status,200);
 await total('milestone-first',100);assert.equal((await claim(owner)).data,null);
 await total('milestone-first',119);assert.equal((await claim(device)).data,null);
 assert.equal((await other('/api/comparisons/milestone-first/vote',{rating:1})).status,200);
 const finished=await Promise.all([claim(owner),claim(device)]);
 assert.equal(finished.filter(r=>r.data).length,1);
 const notice=finished.find(r=>r.data).data;
 assert.equal(notice.milestone.kind,'complete');assert.equal(notice.milestone.item.total,120);
 assert.equal(notice.milestone.item.feedLimit,120);assert.equal(notice.milestone.postingEnabled,true);assert.equal(notice.milestone.nextPostAt,null);
 assert.equal((await claim(owner)).data,null);
 const detail=(await owner('/api/my-comparisons/milestone-first/results')).data;
 assert.equal(detail.posting.postingEnabled,true);assert.equal(detail.posting.nextPostAt,null);
 assert.equal((await other('/api/my-comparisons/milestone-first/results')).status,404);
 // Extending a completed change or receiving later shared-link votes never replays it.
 for(let i=20;i<30;i++)await vote(owner,i);
 await owner('/api/comparisons/milestone-first/extend',{feedLimit:120});
 await total('milestone-first',130);assert.equal((await claim(device)).data,null);
 assert.equal((await other('/api/comparisons/milestone-first/vote',{rating:2})).status,200);
 assert.equal((await claim(owner)).data,null);
 assert.equal((await owner('/api/comparisons/milestone-first/close',{})).status,200);
 await publish('milestone-second',uid);await total('milestone-second',100);
 const second=(await claim(owner)).data;
 assert.equal(second.milestone.item.id,'milestone-second');assert.equal(second.milestone.item.feedLimit,100);
 assert.ok(second.milestone.nextPostAt); // Second publication used the remaining monthly post.
 assert.equal((await claim(device)).data,null);
 assert.equal((await device('/api/my-comparisons/milestone-second/results')).data.posting.nextPostAt,second.milestone.nextPostAt);
 // Maximum earned threshold: 199 must wait, 200 celebrates, shared links remain open.
 const maxAccount=await login(maxOwner,'milestone-max@example.com');
 await maxOwner('/api/profile',{gender:'Prefer not to say',ageRange:'Prefer not to say',personalStyle:'Prefer not to say'},'PUT');
 for(let i=0;i<100;i++)await db.prepare('INSERT INTO votes(user_id,comparison_id,rating) VALUES(?,?,0)').bind(maxAccount.user.id,'milestone-vote-'+i).run();
 await publish('milestone-maximum',maxAccount.user.id);
 assert.equal((await claim(maxOwner)).data,null); // Existing creator never gets "first change".
 for(let limit=110;limit<200;limit+=10)assert.equal((await maxOwner('/api/comparisons/milestone-maximum/extend',{feedLimit:limit})).status,200);
 await total('milestone-maximum',199);assert.equal((await claim(maxOwner)).data,null);
 await other('/api/comparisons/milestone-maximum/vote',{rating:-1});
 const max=(await claim(maxOwner)).data;assert.equal(max.milestone.item.total,200);assert.equal(max.milestone.item.feedLimit,200);
 assert.equal((await other('/api/comparisons/milestone-maximum/vote',{rating:0})).status,200);
 assert.equal((await claim(maxOwner)).data,null);
 await maxOwner('/api/comparisons/milestone-maximum/close',{});
 await publish('milestone-closed',maxAccount.user.id);await total('milestone-closed',100);
 await maxOwner('/api/comparisons/milestone-closed/close',{});
 assert.equal((await claim(maxOwner)).data,null);
 assert.equal((await db.prepare("SELECT completion_shown_at FROM comparisons WHERE id='milestone-closed'").first()).completion_shown_at,null);
 assert.deepEqual((await db.prepare('PRAGMA foreign_key_check').all()).results,[]);
 console.log('PASS: migration preserves data; auth/origin/ownership; tenth distinct saved vote; concurrent devices claim once; repeat/edit/failure safety; dynamic 100/120/200 thresholds; later visits/shared votes/extensions; new-change eligibility; allowance/reset results; retired-change suppression.');
} finally {await mf.dispose();}
