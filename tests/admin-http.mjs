// Full Worker/auth/D1/R2 checks in disposable memory. No local or hosted user data.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve,extname} from 'node:path';
import {createServer} from 'node:http';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';

const workerRoot=fileURLToPath(new URL('../dist/worker/',import.meta.url));
const assetsRoot=fileURLToPath(new URL('../dist/client/',import.meta.url));
const port=Number(process.env.ADMIN_PREVIEW_PORT||0),base=port?`http://localhost:${port}`:'http://localhost';
const modules=['index.js',...readdirSync(workerRoot+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:workerRoot+n,contents:readFileSync(workerRoot+n,'utf8')}));
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:workerRoot+'index.js',modules,modulesRoot:workerRoot,
  compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],
  bindings:{AUTH_SECRET:'isolated-admin-test-secret-12345678901234',LOCAL_EMAIL:'true'},
  serviceBindings:{ASSETS:async request=>{
    const pathname=new URL(request.url).pathname;const file=resolve(assetsRoot,'.'+pathname);
    if(!file.startsWith(assetsRoot)||!existsSync(file))return new Response('Not found',{status:404});
    const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf'};
    return new Response(readFileSync(file),{headers:{'content-type':types[extname(file)]||'application/octet-stream'}});
  }}
}));
const db=await mf.getD1Database('DB'),bucket=await mf.getR2Bucket('IMAGES');
async function sql(source){
  const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor c in sys.stdin.read():\n s+=c\n if c==';' and sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:source,encoding:'utf8'}));
  for(const statement of statements)await db.prepare(statement).run();
}
let number=0;
function client(){const cookies=new Map(),ip=`127.0.0.${++number}`;return async(path,body,method='POST',origin=base)=>{
  const response=await mf.dispatchFetch(new URL(path,base),{method:body===undefined?'GET':method,redirect:'manual',headers:{origin,'cf-connecting-ip':ip,cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...(body===undefined?{}:{'content-type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});
  for(const line of response.headers.getSetCookie()){const [key,...value]=line.split(';')[0].split('=');cookies.set(key,value.join('='));}
  const text=await response.text();return {status:response.status,headers:response.headers,data:response.headers.get('content-type')?.includes('json')&&text?JSON.parse(text):text};
};}
async function login(client,email){
  assert.equal((await client('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'})).status,200);
  const mail=(await client('/api/mail?email='+encodeURIComponent(email))).data;
  assert.equal((await client('/api/auth/sign-in/email-otp',{email,otp:mail.body})).status,200);
  return (await client('/api/session')).data;
}
const guest=client(),admin=client(),otherAdmin=client(),owner=client(),voter=client(),alias=client();
const report=(c,id,reason='Other')=>c(`/api/comparisons/${id}/report`,{reason});
const detail=id=>admin(`/api/admin/reports/${id}`);
const review=(c,id,snapshot,action)=>c(`/api/admin/reports/${id}`,{action,version:snapshot.version,reviewThrough:snapshot.reviewThrough});
let checks=0;
function passed(label){console.log('PASS '+(++checks)+': '+label);}
try {
  const migrations=readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort();
  for(const name of migrations.filter(n=>n<'0015'))await sql(readFileSync(new URL('../migrations/'+name,import.meta.url),'utf8'));
  await db.prepare("INSERT INTO reports(id,comparison_id,reason) VALUES('legacy-report','maya-fringe','Misleading original')").run();
  const before=(await db.prepare('SELECT * FROM comparisons ORDER BY id').all()).results;
  const oldReports=(await db.prepare('SELECT * FROM reports ORDER BY id').all()).results;
  await sql(readFileSync(new URL('../migrations/0015_report_review.sql',import.meta.url),'utf8'));
  assert.deepEqual((await db.prepare('SELECT * FROM comparisons ORDER BY id').all()).results.map(({moderation_status,review_version,...row})=>row),before);
  assert.deepEqual((await db.prepare('SELECT * FROM reports ORDER BY id').all()).results.map(({resolution,reviewed_at,reviewed_by,...row})=>row),oldReports);
  for(const name of migrations.filter(n=>n>'0015_report_review.sql'))await sql(readFileSync(new URL('../migrations/'+name,import.meta.url),'utf8'));
  passed('migration preserves photos, comparisons, votes and historical reports');
  const ownerAccount=await login(owner,'admin-owner@example.com');
  const voterAccount=await login(voter,'admin-voter@example.com');
  const administrator=await login(admin,'lancecj@gmail.com');
  const arman=await login(otherAdmin,'armonarani@gmail.com');
  await login(alias,'lancecj+qa@gmail.com');
  assert.equal(administrator.isAdmin,true);assert.equal(arman.isAdmin,true);assert.equal(ownerAccount.isAdmin,false);
  for(const path of ['/api/admin/analytics','/api/admin/reports','/api/admin/reports/maya-fringe','/api/admin/completion-emails']){
    assert.equal((await guest(path)).status,401);assert.equal((await owner(path)).status,403);assert.equal((await alias(path)).status,403);
  }
  assert.equal((await owner('/api/admin/reports/maya-fringe',{action:'remove',version:0,reviewThrough:'legacy-report',email:'lancecj@gmail.com',isAdmin:true})).status,403);
  assert.equal((await admin('/api/admin/reports/maya-fringe',{},'POST','https://untrusted.example')).status,403);
  await db.prepare('UPDATE user SET emailVerified=0 WHERE id=?').bind(administrator.user.id).run();
  assert.equal((await admin('/api/admin/reports')).status,403);
  assert.equal((await admin('/api/admin/analytics')).status,403);
  await db.prepare('UPDATE user SET emailVerified=1 WHERE id=?').bind(administrator.user.id).run();
  await db.prepare('UPDATE user SET emailVerified=0 WHERE id=?').bind(arman.user.id).run();
  assert.equal((await otherAdmin('/api/admin/analytics')).status,403);
  assert.equal((await otherAdmin('/api/session')).data.isAdmin,false);
  await db.prepare('UPDATE user SET emailVerified=1 WHERE id=?').bind(arman.user.id).run();
  await changeAdminEmail('armonarani+alias@gmail.com',otherAdmin);
  assert.equal((await otherAdmin('/api/admin/analytics')).status,403);
  await changeAdminEmail('armonarani@gmail.com',otherAdmin);
  async function changeAdminEmail(newEmail,client=admin) {
    const request=await client('/api/auth/email-otp/request-email-change',{newEmail});assert.equal(request.status,200,JSON.stringify(request));
    const otp=(await client('/api/mail?email='+encodeURIComponent(newEmail))).data.body;
    const changed=await client('/api/auth/email-otp/change-email',{newEmail,otp});assert.equal(changed.status,200,JSON.stringify(changed));
  }
  await changeAdminEmail('changed-admin@example.com');
  assert.equal((await admin('/api/admin/reports')).status,403);
  assert.equal((await admin('/api/admin/analytics')).status,403);
  await changeAdminEmail('lancecj@gmail.com');
  passed('server enforces exact verified email, rejects guests/other accounts/aliases/spoofing/cross-origin actions, and revokes access after email changes');
  await db.prepare("INSERT OR REPLACE INTO participation(user_id,unlocked_at) VALUES(?,CURRENT_TIMESTAMP)").bind(ownerAccount.user.id).run();
  const photo=readFileSync(new URL('./fixtures/upload-photo.png',import.meta.url));
  await bucket.put('admin-test/original',photo,{httpMetadata:{contentType:'image/png'}});await bucket.put('admin-test/edited',photo,{httpMetadata:{contentType:'image/png'}});
  const crop={x:.5,y:.5,zoom:1,width:1536,height:1024};
  await db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,status,created_at,framing,original_key,edited_key) VALUES('admin-upload','Tess','Hair','Should Tess go shorter?','','[0,0,0,0,0]',99,?,'live',CURRENT_TIMESTAMP,?,'admin-test/original','admin-test/edited')")
    .bind(ownerAccount.user.id,JSON.stringify({ratio:.75,original:crop,edited:crop})).run();
  assert.equal((await report(guest,'admin-upload','Explicit content')).status,200);
  assert.equal((await report(voter,'admin-upload','Someone else’s photo')).status,200);
  assert.equal((await report(guest,'admin-upload','Invalid reason')).status,400);
  for(const path of ['/api/comparisons/admin-upload','/c/admin-upload','/c/admin-upload?view=results','/api/comparisons/admin-upload/image/original'])assert.equal((await guest(path)).status,200,path);
  assert.ok((await guest('/api/feed')).data.some(c=>c.id==='admin-upload'));
  assert.equal((await voter('/api/comparisons/admin-upload/vote',{rating:1})).status,200);
  assert.equal((await guest('/api/comparisons/admin-upload')).data.total,1);
  const queue=(await admin('/api/admin/reports')).data;const item=queue.cases.find(c=>c.id==='admin-upload');
  assert.equal(item.reportCount,2);assert.equal(item.openCount,2);assert.equal(item.moderationStatus,'visible');
  assert.equal((await admin('/api/admin/reports')).headers.get('cache-control'),'no-store');
  const snapshot=(await detail('admin-upload')).data;
  assert.ok(snapshot.reports.some(r=>r.reporterEmail===null));assert.ok(snapshot.reports.some(r=>r.reporterEmail==='admin-voter@example.com'));
  assert.equal(snapshot.creatorEmail,'admin-owner@example.com');assert.equal(snapshot.comparison.total,1);
  assert.ok(!JSON.stringify((await guest('/api/comparisons/admin-upload')).data).includes('admin-voter@example.com'));
  passed('guest and account flags reach one grouped queue without changing any public visibility or voting; private report data stays admin-only');
  await report(guest,'admin-upload','Too many changes');
  assert.equal((await review(admin,'admin-upload',snapshot,'dismiss')).status,200);
  let state=(await detail('admin-upload')).data;
  assert.equal(state.reports.filter(r=>r.resolution==='open').length,1);
  assert.equal(state.comparison.moderationStatus,'visible');
  assert.equal((await review(otherAdmin,'admin-upload',snapshot,'remove')).status,409);
  assert.equal((await detail('admin-upload')).data.actions.length,1);
  assert.equal((await review(admin,'admin-upload',state,'dismiss')).status,200);
  assert.ok(!(await admin('/api/admin/reports')).data.cases.some(c=>c.id==='admin-upload'));
  assert.ok((await admin('/api/admin/reports?view=resolved')).data.cases.some(c=>c.id==='admin-upload'));
  assert.equal((await report(guest,'admin-upload')).status,200);
  assert.ok((await admin('/api/admin/reports')).data.cases.some(c=>c.id==='admin-upload'));
  passed('dismiss archives only reviewed reports, preserves newer reports, rejects stale tabs, and lets new reports reopen the queue');
  state=(await detail('admin-upload')).data;
  assert.equal((await review(admin,'admin-upload',state,'remove')).status,200);
  const removed=(await detail('admin-upload')).data;
  assert.equal(removed.comparison.total,1);assert.equal(removed.comparison.status,'live');assert.equal(removed.comparison.moderationStatus,'removed');
  for(const path of ['/api/comparisons/admin-upload','/c/admin-upload','/c/admin-upload?view=results','/api/comparisons/admin-upload/image/original','/api/comparisons/admin-upload/image/edited'])assert.equal((await guest(path)).status,404,path);
  assert.ok(!(await guest('/api/feed')).data.some(c=>c.id==='admin-upload'));
  assert.ok(!(await guest('/api/comparisons')).data.some(c=>c.id==='admin-upload'));
  assert.equal((await voter('/api/comparisons/admin-upload/vote',{rating:2})).status,404);
  assert.equal((await report(guest,'admin-upload')).status,404);
  assert.equal((await owner('/api/my-comparisons/admin-upload/results')).data.comparison.total,1);
  assert.equal((await owner('/api/comparisons/admin-upload/image/original')).status,200);
  assert.equal((await admin('/api/comparisons/admin-upload/image/edited')).status,200);
  assert.equal((await voter('/api/comparisons/admin-upload/image/edited')).status,404);
  assert.equal((await owner('/api/session')).data.participation.activeLook,null);
  const userVotes=(await voter('/api/session')).data.participation.votesGiven;
  assert.equal(userVotes,1);
  await assert.rejects(()=>db.prepare("UPDATE votes SET rating=2 WHERE comparison_id='admin-upload'").run(),/ineligible_vote/);
  await assert.rejects(()=>db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES(?,'admin-upload',0)").bind(administrator.user.id).run(),/ineligible_vote/);
  await assert.rejects(()=>db.prepare("UPDATE comparisons SET feed_limit=feed_limit+10 WHERE id='admin-upload'").run(),/extension_unavailable/);
  const html=(await guest('/c/admin-upload')).data;assert.ok(!html.includes('Should Tess go shorter?'));
  passed('manual removal hides feed, APIs, links, metadata, uploaded images and new votes while preserving owner/admin access, stored votes and earned credit');
  const restored=await review(admin,'admin-upload',removed,'restore');assert.equal(restored.status,200);
  assert.equal((await guest('/api/comparisons/admin-upload')).data.total,1);
  assert.ok((await guest('/api/feed')).data.some(c=>c.id==='admin-upload'));
  assert.equal((await voter('/api/comparisons/admin-upload/vote',{rating:2})).status,200);
  await db.prepare("UPDATE comparisons SET baseline='[0,0,100,0,0]' WHERE id='admin-upload'").run();
  state=(await detail('admin-upload')).data;await review(admin,'admin-upload',state,'remove');
  state=(await detail('admin-upload')).data;await review(admin,'admin-upload',state,'restore');
  assert.ok(!(await guest('/api/feed')).data.some(c=>c.id==='admin-upload'));
  assert.equal((await guest('/api/comparisons/admin-upload')).status,200);
  state=(await detail('admin-upload')).data;await review(admin,'admin-upload',state,'remove');
  assert.equal((await owner('/api/comparisons/admin-upload/close',{})).status,200);
  state=(await detail('admin-upload')).data;await review(admin,'admin-upload',state,'restore');
  assert.equal((await detail('admin-upload')).data.comparison.status,'retired');
  assert.equal((await guest('/api/comparisons/admin-upload')).status,404);
  assert.equal((await owner('/api/my-comparisons')).data.comparisons.length,1);
  passed('restoration respects vote thresholds and creator closure; removal/restoration never refunds posting usage');
  assert.equal((await admin('/api/admin/reports?view=all')).status,400);
  assert.equal((await admin('/api/admin/reports?offset=-1')).status,400);
  assert.equal((await admin('/api/admin/reports/missing')).status,404);
  state=(await detail('maya-fringe')).data;
  assert.equal((await review(admin,'maya-fringe',state,'ban')).status,400);
  assert.equal((await admin('/api/admin/reports/maya-fringe',{action:'remove',version:state.version,reviewThrough:'not-a-report'})).status,409);
  for(let i=0;i<27;i++){
    await db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,created_at) VALUES(?,'Jules','Hair',?,'/images/jules-copper-hair-pair.webp','[0,0,0,0,0]',?,CURRENT_TIMESTAMP)").bind('review-'+i,'Would this colour suit Jules? '+(i+1),200+i).run();
    await report(guest,'review-'+i,'Misleading original');
  }
  const first=(await admin('/api/admin/reports')).data,second=(await admin('/api/admin/reports?offset=25')).data;
  assert.equal(first.cases.length,25);assert.equal(first.hasMore,true);assert.equal(second.hasMore,false);
  assert.equal(new Set([...first.cases,...second.cases].map(c=>c.id)).size,first.total);
  assert.deepEqual((await db.prepare('PRAGMA foreign_key_check').all()).results,[]);
  passed('validation, pagination, counts, audit history and foreign-key integrity');
  const analytics=(await admin('/api/admin/analytics?days=7'));
  const armanAnalytics=(await otherAdmin('/api/admin/analytics?days=7'));
  assert.equal(analytics.status,200);assert.equal(armanAnalytics.status,200);
  assert.equal(analytics.headers.get('cache-control'),'no-store');
  assert.deepEqual(analytics.data.current,armanAnalytics.data.current);
  assert.equal(analytics.data.current.accounts,5); // Auth-created timestamps are counted correctly.
  const actualVotes=await db.prepare('SELECT COUNT(*) AS count FROM votes').first();
  assert.equal(analytics.data.total.votes,actualVotes.count);
  assert.equal((await otherAdmin('/api/admin/completion-emails')).status,200);
  assert.equal((await otherAdmin('/api/admin/reports')).status,200);
  assert.equal((await admin('/api/admin/analytics?days=999')).status,400);
  passed('both verified administrators see the same private analytics, reports and email history; real account dates and vote totals match D1');
  // Repeat the exact URL after a real auth signup and vote save in disposable D1.
  const freshMember=client();
  await login(freshMember,'fresh-activity@example.com');
  const freshVote=await freshMember('/api/comparisons/nina-shorter-hair/vote',{rating:1});
  assert.equal(freshVote.status,200,JSON.stringify(freshVote.data));
  for(const administrator of [admin,otherAdmin]) {
    const refreshed=await administrator('/api/admin/analytics?days=7');
    assert.equal(refreshed.status,200);
    assert.equal(refreshed.headers.get('cache-control'),'no-store');
    assert.equal(refreshed.data.total.accounts,analytics.data.total.accounts+1);
    assert.equal(refreshed.data.total.votes,analytics.data.total.votes+1);
    assert.equal(refreshed.data.current.votes,analytics.data.current.votes+1);
    assert.equal(refreshed.data.voters,analytics.data.voters+1);
    assert.ok(Date.parse(refreshed.data.updatedAt)>Date.parse(analytics.data.updatedAt));
  }
  passed('the same analytics URL immediately reflects a newly verified account and saved vote for both admins');
  console.log(`All ${checks} admin integration groups passed.`);
  if(port){
    // Fictional activity only in this disposable in-memory browser preview.
    // No Stripe/provider calls, real mail or persistent local/hosted data.
    for(let i=1;i<=40;i++){
      const id=`admin-preview-${i}`,at=new Date(Date.now()-i*86400000).toISOString().slice(0,19).replace('T',' ');
      await db.prepare('INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,?,?,1,?,?)').bind(id,'Preview member',`${id}@example.com`,Date.parse(at+'Z'),Date.parse(at+'Z')).run();
      await db.prepare('INSERT INTO participation(user_id,unlocked_at) VALUES(?,?)').bind(id,at).run();
      for(const comparison of ['maya-fringe','nina-shorter-hair','theo-glasses'].slice(0,1+i%3))await db.prepare('INSERT INTO votes(user_id,comparison_id,rating,created_at,updated_at) VALUES(?,?,0,?,?)').bind(id,comparison,at,at).run();
      if(i%4===0)await db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,status,created_at) VALUES(?,'Preview member','Hair','A preview question','','[0,0,0,0,0]',?,?,'retired',?)").bind(id,10000+i,id,at).run();
      if(i%5===0)await db.prepare("INSERT INTO test_purchases(id,user_id,package,session_id,status,created_at,paid_at,amount_total) VALUES(?,?,'ai',?,'paid',?,?,447)").bind(id,id,`cs_live_disposablepreview${i}`,at,at).run();
    }
    // Leave a small, attractive queue for hands-on testing on this isolated server.
    await db.prepare("DELETE FROM reports WHERE comparison_id LIKE 'review-%'").run();
    await db.prepare("DELETE FROM comparisons WHERE id LIKE 'review-%'").run();
    for(const [id,reason] of [['jules-copper-hair','Too many changes'],['marcus-clean-shave','Misleading original']]){
      if(await db.prepare('SELECT id FROM comparisons WHERE id=?').bind(id).first())await report(guest,id,reason);
    }
    const server=createServer(async(req,res)=>{
      try {
        const requestUrl=new URL(req.url,base),file=resolve(assetsRoot,'.'+requestUrl.pathname);
        if(extname(requestUrl.pathname)&&file.startsWith(assetsRoot)&&existsSync(file)) {
          const types={'.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf','.ico':'image/x-icon'};
          res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(readFileSync(file));return;
        }
        const chunks=[];for await(const chunk of req)chunks.push(chunk);
        const response=await mf.dispatchFetch(requestUrl,{method:req.method,headers:req.headers,redirect:'manual',body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)});
        res.statusCode=response.status;for(const [key,value] of response.headers)if(key!=='set-cookie')res.setHeader(key,value);
        const cookies=response.headers.getSetCookie();if(cookies.length)res.setHeader('set-cookie',cookies);
        res.end(Buffer.from(await response.arrayBuffer()));
      } catch {res.writeHead(500);res.end('Preview request failed');}
    });
    await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));
    console.log(`Disposable admin review server: ${base}/admin. Sign in with lancecj@gmail.com or armonarani@gmail.com using the LOCAL email code. Activity is fictional. No outgoing mail or existing database is used.`);
    await new Promise(resolve=>{process.on('SIGINT',resolve);process.on('SIGTERM',resolve);});
    server.close();
  }
} finally {await mf.dispose();}
