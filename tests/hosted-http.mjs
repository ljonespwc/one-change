// Disposable hosted runtime: no mail, user files, or remote resources touched.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const root=fileURLToPath(new URL('../dist/worker/',import.meta.url));
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'isolated-hosted-test-secret-123456789',APP_ORIGIN:'https://onechange.me',NO_INDEX:'true',LOCAL_EMAIL:'true'},serviceBindings:{ASSETS:()=>new Response('<html><head><title>Old title</title><meta name="description" content="Old description"></head><body>App</body></html>',{headers:{'Content-Type':'text/html'}})}}));
try {
 const db=await mf.getD1Database('DB');
 const sql=readdirSync(new URL('../release-migrations/',import.meta.url)).sort().map(n=>readFileSync(new URL('../release-migrations/'+n,import.meta.url),'utf8')).join('\n');
 const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor line in sys.stdin:\n s+=line\n if sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:sql,encoding:'utf8'}));
 for(const statement of statements)await db.prepare(statement).run();
 const get=path=>mf.dispatchFetch('https://onechange.me'+path,{redirect:'manual'});
 assert.equal((await get('/api/mail?email=test@example.com')).status,404);
 assert.equal((await get('/mail?email=test@example.com')).status,404);
 assert.equal((await get('/api/health')).status,200);
 assert.deepEqual(await (await get('/api/feed')).json(),[]);
 assert.equal((await get('/c/missing')).status,404);
 const redirect=await mf.dispatchFetch('https://wrong.example/c/exact?x=1',{redirect:'manual'});
 assert.equal(redirect.status,308);assert.equal(redirect.headers.get('Location'),'https://onechange.me/c/exact?x=1');
 assert.equal((await mf.dispatchFetch('https://wrong.example/api/profile',{method:'PUT',body:'{}'})).status,403);
 await db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position) VALUES('exact','A','Frames','A & B: a <new> look?','/images/maya-pair.png','[0,0,0,0,0]',1)").run();
 const r=await get('/c/exact'),html=await r.text();assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');
 assert.match(html,/property="og:url" content="https:\/\/onechange.me\/c\/exact"/);assert.match(html,/property="og:title" content="A &amp; B: a &lt;new&gt; look/);assert.match(html,/property="og:image"/);
 const report=reason=>mf.dispatchFetch('https://onechange.me/api/comparisons/exact/report',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://onechange.me'},body:JSON.stringify({reason})});
 assert.equal((await report('Too many changes')).status,200);
 assert.deepEqual((await db.prepare('SELECT comparison_id,user_id,reason FROM reports').all()).results,[{comparison_id:'exact',user_id:null,reason:'Too many changes'}]);
 assert.equal((await report('Invalid reason')).status,400);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM reports').first()).n,1);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM votes').first()).n,0);
 await db.prepare("UPDATE comparisons SET status='retired' WHERE id='exact'").run();
 const retired=await get('/c/exact');assert.equal(retired.status,404);assert.doesNotMatch(await retired.text(),/A &amp; B/);
 console.log('PASS: hosted clean database, disabled local inbox, canonical origin, empty feed, exact social metadata, escaped content, report reason acceptance/validation and retired-look privacy.');
}finally{await mf.dispose();}
