// Disposable UI test. Pixel calls are recorded locally; no Meta script or events leave this server.
import {createServer} from 'node:http';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join,extname} from 'node:path';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const repo=fileURLToPath(new URL('../',import.meta.url)),root=join(repo,'dist/worker/');
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
const port=3492,origin=`http://localhost:${port}`;
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const mock=`<script>
const calls=[];function render(){const out=document.querySelector('#measurement-test-records');if(out)out.textContent=JSON.stringify({calls,cookies:document.cookie.split(';').map(v=>v.trim()).filter(v=>/^(oc_ad_measurement|_fbp|_fbc)=/.test(v))},null,2);}
window.fbq=(...args)=>{calls.push(args);render();};
const append=document.head.appendChild.bind(document.head);document.head.appendChild=node=>{if(node.tagName==='SCRIPT'&&node.src.startsWith('https://connect.facebook.net/')){calls.push(['script-request',node.src]);render();return node;}return append(node);};
if(new URLSearchParams(location.search).has('test_gpc'))Object.defineProperty(navigator,'globalPrivacyControl',{value:true});
addEventListener('DOMContentLoaded',()=>{const box=document.createElement('details');box.style.cssText='margin:40px auto;max-width:800px;white-space:pre-wrap';box.innerHTML='<summary>Disposable measurement test records</summary><pre id="measurement-test-records"></pre>';document.body.append(box);render();});
</script>`;
async function asset(request){const path=new URL(request.url).pathname,file=join(repo,'dist/client',path);if(!path.includes('..')&&existsSync(file)&&extname(file)&&extname(file)!=='.html')return new Response(readFileSync(file),{headers:{'content-type':mime[extname(file)]||'application/octet-stream'}});return new Response(readFileSync(join(repo,'dist/client/index.html'),'utf8').replace('<head>','<head>'+mock),{headers:{'content-type':'text/html'}});}
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'disposable-ad-choice-preview-secret',LOCAL_EMAIL:'true'},serviceBindings:{ASSETS:asset},outboundService:()=>{throw Error('No external services in this fixture');}}));
const db=await mf.getD1Database('DB');
for(const name of readdirSync(join(repo,'migrations')).filter(n=>/^\d+.*\.sql$/.test(n)).sort()){
 const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor c in sys.stdin.read():\n s+=c\n if c==';' and sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:readFileSync(join(repo,'migrations',name),'utf8'),encoding:'utf8'}));for(const statement of statements)await db.prepare(statement).run();
}
const images=await mf.getR2Bucket('IMAGES');for(const side of ['original','proposed'])await images.put(side,readFileSync(join(repo,'public/images/marketing/20261128/maya-'+side+'.webp')),{httpMetadata:{contentType:'image/webp'}});
await db.prepare('UPDATE comparisons SET original_key=?,edited_key=?,framing=?').bind('original','proposed',JSON.stringify({ratio:.75,original:{x:.5,y:.5,zoom:1,width:600,height:800},edited:{x:.5,y:.5,zoom:1,width:600,height:800}})).run();
const server=createServer({maxHeaderSize:131072},async(req,res)=>{try{
 const url=new URL(req.url,origin);let response;
 if(!url.pathname.includes('..')&&extname(url.pathname)&&existsSync(join(repo,'dist/client',url.pathname)))response=await asset(new Request(url));
 else if(url.pathname==='/api/analytics/config')response=Response.json({enabled:false,meta:{enabled:true,eligible:!req.headers.referer?.includes('test_region=CA'),pixelId:'2664792614036750',browser:true}});
 else {const chunks=[];for await(const chunk of req)chunks.push(chunk);response=await mf.dispatchFetch(url.href,{method:req.method,headers:{...req.headers,'cf-connecting-ip':'192.0.2.50'},body:chunks.length?Buffer.concat(chunks):undefined,redirect:'manual'});}
 res.statusCode=response.status;for(const[key,value]of response.headers)if(key!=='set-cookie')res.setHeader(key,value);if(response.headers.getSetCookie().length)res.setHeader('set-cookie',response.headers.getSetCookie());res.end(Buffer.from(await response.arrayBuffer()));
}catch(error){res.statusCode=500;res.end(String(error));}});
server.listen(port,'127.0.0.1',()=>console.log('Disposable ad measurement UI: '+origin+'/c/maya-fringe'));
async function close(){server.close();await mf.dispose();process.exit();}process.on('SIGINT',close);process.on('SIGTERM',close);
