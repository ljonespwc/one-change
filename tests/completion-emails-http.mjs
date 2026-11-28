// Disposable Worker/D1/email inbox. --serve keeps this isolated fixture open for visual QA.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createServer} from 'node:http';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const serve=process.argv.includes('--serve'),base=serve?'http://127.0.0.1:3458':'http://localhost';
const root=fileURLToPath(new URL('../dist/worker/',import.meta.url)),clientRoot=fileURLToPath(new URL('../dist/client/',import.meta.url));
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'isolated-founder-email-test-secret-123456789',LOCAL_EMAIL:'true',APP_ORIGIN:base,COMPLETION_EMAIL_ENABLED:'true'},serviceBindings:{ASSETS:()=>new Response(readFileSync(clientRoot+'index.html'),{headers:{'Content-Type':'text/html'}})}}));
const db=await mf.getD1Database('DB');
async function sql(source){const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor c in sys.stdin.read():\n s+=c\n if c==';' and sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:source,encoding:'utf8'}));for(const statement of statements)await db.prepare(statement).run();}
let number=0;
function client(){const ip='127.0.0.'+(++number),cookies=new Map();return async(path,body,method='POST',origin=base)=>{
 const headers={origin,'cf-connecting-ip':ip,cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...(body===undefined?{}:{'Content-Type':'application/json'})};
 const r=await mf.dispatchFetch(new URL(path,base).href,{method:body===undefined?'GET':method,headers,redirect:'manual',body:body===undefined?undefined:JSON.stringify(body)});
 for(const line of r.headers.getSetCookie()){const [key,...value]=line.split(';')[0].split('=');cookies.set(key,value.join('='));}
 const text=await r.text();return{status:r.status,location:r.headers.get('location'),data:(r.headers.get('Content-Type')||'').includes('json')&&text?JSON.parse(text):text};
};}
const owner=client(),other=client(),guest=client();
async function login(c,email){assert.equal((await c('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'})).status,200);const otp=(await c('/api/mail?email='+encodeURIComponent(email))).data.body;assert.equal((await c('/api/auth/sign-in/email-otp',{email,otp})).status,200);return(await c('/api/session')).data.user;}
async function scheduled(){const result=await(await mf.getWorker()).scheduled({cron:'*/5 * * * *'});assert.equal(result.outcome,'ok',JSON.stringify(result));}
let keep=false;
try{
 for(const name of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort())await sql(readFileSync(new URL('../migrations/'+name,import.meta.url),'utf8'));
 const account=await login(owner,'lancecj@gmail.com'),stranger=await login(other,'founder-other@example.com');
 for(const [c,u] of [[owner,account],[other,stranger]]){await db.prepare('INSERT OR IGNORE INTO participation(user_id,unlocked_at) VALUES(?,CURRENT_TIMESTAMP)').bind(u.id).run();assert.equal((await c('/api/profile',{gender:'Prefer not to say',ageRange:'35–44',personalStyle:'Mostly understated'},'PUT')).status,200);}
 assert.equal((await guest('/api/account/completion-emails')).status,401);
 assert.equal((await guest('/api/admin/completion-emails')).status,401);
 assert.equal((await other('/api/admin/completion-emails')).status,403);
 assert.equal((await owner('/api/account/completion-emails',{enabled:false},'PUT','https://other.example')).status,403);
 const ids=['founder-first','founder-second','founder-later'];
 for(const [n,id] of ids.entries()){
  const target=[100,120,200][n];
  if(n)await db.prepare("UPDATE comparisons SET status='retired' WHERE id=?").bind(ids[n-1]).run();
  await db.prepare(`INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,status,created_at,feed_limit)
    VALUES(?,'Lance','Copper hair',?,'/images/jules-copper-hair-pair.webp',?,?,?,'live',datetime('now','-40 days'),?)`).bind(id,['Would copper suit me?','Should I lose the beard?','My first tattoo?'][n],JSON.stringify([0,0,target-1,0,0]),200+n,account.id,target).run();
  assert.equal((await other('/api/comparisons/'+id+'/vote',{rating:1})).status,200);
  assert.equal((await db.prepare('SELECT status FROM completion_emails WHERE comparison_id=?').bind(id).first()).status,'pending');
  if(n===0)await db.prepare("UPDATE comparisons SET status='retired' WHERE id=?").bind(id).run();
  await scheduled();await scheduled();
  const delivery=await db.prepare('SELECT * FROM completion_emails WHERE comparison_id=?').bind(id).first();
  assert.equal(delivery.status,'sent');assert.equal(delivery.sequence,n+1);assert.equal(delivery.attempts,1);
  const message=JSON.parse((await db.prepare("SELECT body FROM local_mail WHERE id=?").bind('completion:'+id).first()).body);
  assert.ok(message.html.includes(`href="${base}/your-comparisons/${id}"`));
  assert.equal((await guest('/api/my-comparisons/'+id+'/results')).status,401);
  assert.equal((await other('/api/my-comparisons/'+id+'/results')).status,404);
  const results=await owner('/api/my-comparisons/'+id+'/results');assert.equal(results.status,200);assert.equal(results.data.comparison.id,id);assert.equal(results.data.comparison.total,target);
 }
 const signedOut=client(),destination='/your-comparisons/founder-first';
 assert.equal((await signedOut('/api/auth/sign-in/magic-link',{email:'lancecj@gmail.com',callbackURL:destination,errorCallbackURL:destination})).status,200);
 const link=(await signedOut('/api/mail?email=lancecj%40gmail.com')).data.body;
 const confirmed=await signedOut(link);assert.equal(confirmed.status,302);assert.equal(new URL(confirmed.location,base).pathname,destination);
 assert.equal((await signedOut('/api/my-comparisons/founder-first/results')).data.comparison.id,'founder-first');
 const history=(await owner('/api/admin/completion-emails')).data;assert.equal(history.counts.sent,3);assert.equal(history.rows[0].accountSent,3);assert.equal(history.rows[0].sequence,3);
 assert.equal((await other('/api/admin/completion-emails?email=lancecj%40gmail.com')).status,403);
 const preference=await db.prepare('SELECT unsubscribe_token FROM completion_email_preferences WHERE user_id=?').bind(account.id).first();
 const unsubscribe='/email-preferences/'+preference.unsubscribe_token;
 assert.equal((await guest(unsubscribe)).status,200);assert.equal((await owner('/api/account/completion-emails')).data.enabled,true);
 assert.equal((await guest(unsubscribe,{},'POST','https://evil.example')).status,403);
 assert.equal((await guest(unsubscribe,{})).status,200);assert.equal((await owner('/api/account/completion-emails')).data.enabled,false);
 await owner('/api/account/completion-emails',{enabled:true},'PUT');
 assert.equal((await owner('/api/account/completion-emails')).data.enabled,true);
 await db.prepare('UPDATE comparisons SET completion_shown_at=CURRENT_TIMESTAMP WHERE owner_id=?').bind(account.id).run();
 assert.deepEqual((await db.prepare('PRAGMA foreign_key_check').all()).results,[]);
 console.log('PASS: real vote trigger + scheduled Worker + local delivery; three approved versions; exact private results; signed-out magic-link return; guest and other-account denial; protected admin history; authenticated preference and scanner-safe unsubscribe.');
 if(serve){
  const types={'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
  const server=createServer(async(req,res)=>{try{
   const url=new URL(req.url,base),relative=decodeURIComponent(url.pathname).replace(/^\//,'');
   if(relative&&!relative.includes('..')&&existsSync(clientRoot+relative)&&statSync(clientRoot+relative).isFile()){
    const ext='.'+relative.split('.').at(-1);res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream'});res.end(readFileSync(clientRoot+relative));return;
   }
   const parts=[];for await(const part of req)parts.push(part);
   const response=await mf.dispatchFetch(url.href,{method:req.method,headers:req.headers,redirect:'manual',body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(parts)});
   const headers=Object.fromEntries(response.headers);const cookies=response.headers.getSetCookie();if(cookies.length)headers['set-cookie']=cookies;
   res.writeHead(response.status,headers);res.end(Buffer.from(await response.arrayBuffer()));
  }catch(error){res.writeHead(500);res.end('Local fixture failed');console.error(error.message);}});
  await new Promise(resolve=>server.listen(3458,'127.0.0.1',resolve));keep=true;
  console.log('Isolated visual fixture ready at '+base+'; local inbox only. Private results: /your-comparisons/founder-first; account: /account; admin: /admin.');
  const stop=async()=>{server.close();await mf.dispose();process.exit(0);};process.on('SIGINT',stop);process.on('SIGTERM',stop);
 }
}finally{if(!keep)await mf.dispose();}
