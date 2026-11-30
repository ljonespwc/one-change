// Disposable browser test server. Never deploy this harness or its mock widget.
import {createServer} from 'node:http';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join,extname} from 'node:path';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const repo=fileURLToPath(new URL('../',import.meta.url)),root=join(repo,'dist/worker/');
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
const port=Number(process.env.HUMAN_PREVIEW_PORT||3482),origin=`http://localhost:${port}`;
let verificationCalls=0;
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const mock=`<script>
let sequence=0;const widgets=new Map();
function mode(){return document.querySelector('#test-mode')?.value||'silent';}
function start(id){const w=widgets.get(id);if(!w)return;clearTimeout(w.timer);w.node.replaceChildren();
const selected=mode();
const finish=()=>{if(!widgets.has(id))return;w.node.replaceChildren();w.options['after-interactive-callback']?.();w.options.callback(w.options.action+':'+selected+':'+(++sequence)+':'+Date.now());};
const checkbox=()=>{w.options['before-interactive-callback']?.();const label=document.createElement('label');label.style.cssText='display:flex;gap:12px;align-items:center;padding:16px;border:1px solid #ccc;background:white;'+(w.options.size==='compact'?'width:150px;height:140px':'min-width:300px');const input=document.createElement('input');input.type='checkbox';input.onchange=finish;label.append(input,document.createTextNode('Test checkbox (local fixture)'));w.node.append(label);};
if(selected==='checkbox')checkbox();
else if(selected==='delayed-checkbox')w.timer=setTimeout(checkbox,2000);
else w.timer=setTimeout(()=>selected==='error'?w.options['error-callback']('fixture-error'):finish(),selected==='slow'?2000:80);}
window.turnstile={render(node,options){if(options.appearance!=='interaction-only'||options.execution!=='render')throw Error('Wrong widget configuration');const id=String(++sequence);widgets.set(id,{node,options});start(id);return id;},reset:start,remove(id){const w=widgets.get(id);if(w){clearTimeout(w.timer);w.node.replaceChildren();widgets.delete(id);}}};
window.addEventListener('DOMContentLoaded',()=>{const bar=document.createElement('aside');bar.style.cssText='padding:8px;background:#fff4c0;font:14px sans-serif';bar.innerHTML='<strong>Disposable verification test</strong> <label>Mode <select id="test-mode"><option>silent</option><option>checkbox</option><option>delayed-checkbox</option><option>error</option><option>outage</option><option>expired</option><option>slow</option></select></label> <button id="test-restart">Apply mode</button> <a href="/__test">Test records</a>';document.body.prepend(bar);document.querySelector('#test-mode').value=new URLSearchParams(location.search).get('testMode')||sessionStorage.getItem('human-check-test-mode')||'silent';document.querySelector('#test-restart').onclick=()=>{sessionStorage.setItem('human-check-test-mode',mode());for(const [id,w] of widgets){w.options['expired-callback']?.();start(id);}};});
</script>`;
async function asset(request){
 const path=new URL(request.url).pathname;
 const file=join(repo,'dist/client',path.includes('..')?'/index.html':path);
 if(existsSync(file)&&extname(file)&&extname(file)!=='.html')return new Response(readFileSync(file),{headers:{'content-type':mime[extname(file)]||'application/octet-stream'}});
 return new Response(readFileSync(join(repo,'dist/client/index.html'),'utf8').replace('<head>','<head>'+mock),{headers:{'content-type':'text/html'}});
}
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'local-browser-test-only-1234567890',LOCAL_EMAIL:'true',HUMAN_CHECK_ENABLED:'true',TURNSTILE_SITE_KEY:'isolated-site',TURNSTILE_SECRET_KEY:'isolated-secret'},serviceBindings:{ASSETS:asset},outboundService:async request=>{
 if(request.url!=='https://challenges.cloudflare.com/turnstile/v0/siteverify')throw Error('Unexpected outbound request');
 verificationCalls++;
 const {response}=await request.json();const [action,kind]=response.split(':');
 if(kind==='outage')return new Response('Unavailable',{status:503});
 return Response.json({success:true,action,hostname:'localhost',challenge_ts:new Date(Date.now()-(kind==='expired'?310_000:0)).toISOString()});
}}));
const db=await mf.getD1Database('DB');
for(const name of readdirSync(join(repo,'migrations')).filter(n=>/^\d+.*\.sql$/.test(n)).sort()){
 const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor c in sys.stdin.read():\n s+=c\n if c==';' and sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:readFileSync(join(repo,'migrations',name),'utf8'),encoding:'utf8'}));
 for(const statement of statements)await db.prepare(statement).run();
}
// Real public imagery makes layout checks useful; only the disposable fixture rows change.
const images=await mf.getR2Bucket('IMAGES');
for(const side of ['original','proposed'])await images.put(side,readFileSync(join(repo,'public/images/marketing/20261128/maya-'+side+'.webp')),{httpMetadata:{contentType:'image/webp'}});
await db.prepare('UPDATE comparisons SET original_key=?,edited_key=?,framing=?').bind('original','proposed',JSON.stringify({ratio:.75,original:{x:.5,y:.5,zoom:1,width:600,height:800},edited:{x:.5,y:.5,zoom:1,width:600,height:800}})).run();
const server=createServer({maxHeaderSize:131072},async(req,res)=>{try{
 const url=new URL(req.url,origin);
 const staticFile=join(repo,'dist/client',url.pathname);
 if(url.pathname==='/__test/expire' && req.method==='POST'){
  await db.prepare("UPDATE verification SET expiresAt=? WHERE id LIKE 'human:session:%'").bind(new Date(Date.now()-1).toISOString()).run();
  res.writeHead(303,{Location:'/__test'});res.end();return;
 }
 if(!url.pathname.includes('..')&&extname(staticFile)&&extname(staticFile)!=='.html'&&existsSync(staticFile)){
  const response=await asset(new Request(url));res.setHeader('content-type',response.headers.get('content-type'));res.end(Buffer.from(await response.arrayBuffer()));return;
 }
 if(url.pathname==='/__test'){
  const votes=await db.prepare('SELECT comparison_id,rating FROM votes').all();
  const users=await db.prepare('SELECT email FROM user').all();
  const mail=await db.prepare('SELECT email,kind,body FROM local_mail ORDER BY created_at DESC LIMIT 5').all();
  const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  res.setHeader('Content-Type','text/html');res.end(`<h1>Disposable test records</h1><a href="/c/maya-fringe">Open voting</a><form action="/__test/expire" method="post"><button>Expire voting verification</button></form><pre>${escape(JSON.stringify({verificationCalls,votes:votes.results,users:users.results},null,2))}</pre>${mail.results.map(m=>`<p>${escape(m.email)} ${escape(m.kind)} ${m.kind==='link'?`<a href="${escape(m.body)}">Open test sign-in link</a>`:escape(m.body)}</p>`).join('')}`);return;
 }
 const chunks=[];for await(const chunk of req)chunks.push(chunk);
 const response=await mf.dispatchFetch(url.href,{method:req.method,headers:{...req.headers,'cf-connecting-ip':'192.0.2.50'},body:chunks.length?Buffer.concat(chunks):undefined,redirect:'manual'});
 res.statusCode=response.status;for(const [key,value]of response.headers)if(key!=='set-cookie')res.setHeader(key,value);
 if(response.headers.getSetCookie().length)res.setHeader('set-cookie',response.headers.getSetCookie());
 res.end(Buffer.from(await response.arrayBuffer()));
}catch(error){res.statusCode=500;res.end(String(error));}});
server.listen(port,'127.0.0.1',()=>console.log('Disposable browser checks: '+origin+'/c/maya-fringe'));
async function close(){server.close();await mf.dispose();process.exit();}
process.on('SIGINT',close);process.on('SIGTERM',close);
