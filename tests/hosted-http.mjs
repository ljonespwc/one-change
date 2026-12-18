// Disposable hosted runtime: no mail, user files, or remote resources touched.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
import sharp from 'sharp';
const socialPath='/brand/homepage-social-20261128.jpg';
const socialBytes=readFileSync(new URL('../public'+socialPath,import.meta.url));
const indexHtml=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
for(const settings of [config,config.env.staging,config.env.production])assert.ok(settings.assets.run_worker_first.includes('/welcome'),'Homepage preview must receive server metadata in every environment');
const imageInfo=await sharp(socialBytes).metadata();
assert.deepEqual([imageInfo.width,imageInfo.height,imageInfo.format],[1200,630,'jpeg']);
assert.ok(socialBytes.length<300_000,'Keep the homepage sharing image lightweight');
const root=fileURLToPath(new URL('../dist/worker/',import.meta.url));
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'isolated-hosted-test-secret-123456789',APP_ORIGIN:'https://onechange.me',NO_INDEX:'true',LOCAL_EMAIL:'true'},serviceBindings:{ASSETS:request=>{const isImage=new URL(request.url).pathname===socialPath;return new Response(request.method==='HEAD'?null:isImage?socialBytes:indexHtml,{headers:{'Content-Type':isImage?'image/jpeg':'text/html'}});}}}));
try {
 const db=await mf.getD1Database('DB');
 const sql=readdirSync(new URL('../release-migrations/',import.meta.url)).sort().map(n=>readFileSync(new URL('../release-migrations/'+n,import.meta.url),'utf8')).join('\n');
 const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor line in sys.stdin:\n s+=line\n if sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:sql,encoding:'utf8'}));
 for(const statement of statements)await db.prepare(statement).run();
 const get=path=>mf.dispatchFetch('https://onechange.me'+path,{redirect:'manual'});
 assert.equal((await get('/api/mail?email=test@example.com')).status,404);
 assert.equal((await get('/mail?email=test@example.com')).status,404);
 assert.equal((await get('/api/health')).status,200);
 const contactPage=await get('/contact');assert.equal(contactPage.status,200);
 const contactMarkup=await contactPage.text();assert.match(contactMarkup,/<title>Contact Lance — OneChange<\/title>/);assert.ok(contactMarkup.includes('https://onechange.me/contact'));
 assert.equal((await get('/api/contact')).status,405);
 assert.equal((await mf.dispatchFetch('https://onechange.me/api/contact',{method:'POST',headers:{origin:'https://outside.example','content-type':'application/json'},body:'{}'})).status,403);
 assert.equal((await mf.dispatchFetch('https://onechange.me/api/contact',{method:'POST',headers:{origin:'https://onechange.me','content-type':'application/json'},body:'{}'})).status,400);
 assert.equal((await mf.dispatchFetch('https://onechange.me/api/contact',{method:'POST',headers:{origin:'https://onechange.me','content-type':'application/json'},body:JSON.stringify({name:'Contact check',email:'check@example.com',message:'This disposable runtime has no email binding.'})})).status,503);

 assert.deepEqual(await (await get('/api/feed')).json(),[]);
 assert.equal((await get('/c/missing')).status,404);
 const userAgents=['Twitterbot/1.0','facebookexternalhit/1.1','LinkedInBot/1.0','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'];
 for(const path of ['/', '/?utm_source=shared', '/welcome', '/welcome?returnTo=%2Fc%2Fexact%3Fview%3Dresults']) {
  for(const userAgent of userAgents) {
   const page=await mf.dispatchFetch('https://onechange.me'+path,{headers:{'User-Agent':userAgent}});
   assert.equal(page.status,200);assert.equal(page.headers.get('Cache-Control'),'no-store');
   assert.equal(page.headers.get('X-Robots-Tag'),'noindex, nofollow');
   const markup=await page.text();
   assert.match(markup,/<title>OneChange — A new look. A big decision.<\/title>/);
   assert.match(markup,/<link rel="canonical" href="https:\/\/onechange.me\/">/);
   const entries=[...markup.matchAll(/<meta\b[^>]*(?:name|property)="([^"]+)"[^>]*content="([^"]*)"[^>]*>/g)].map(m=>[m[1],m[2]]);
   const metadata=Object.fromEntries(entries);
   assert.equal(new Set(entries.map(e=>e[0])).size,entries.length,'Metadata must not be duplicated');
   assert.equal(metadata['og:title'],'A new look. A big decision.');
   assert.equal(metadata['og:site_name'],'OneChange');
   assert.equal(metadata['og:type'],'website');
   assert.equal(metadata['og:url'],'https://onechange.me/');
   assert.equal(metadata['og:image'],'https://onechange.me'+socialPath+'?v=preferences-20261209');
   assert.equal(metadata['og:image:type'],'image/jpeg');
   assert.equal(metadata['og:image:width'],'1200');assert.equal(metadata['og:image:height'],'630');
   assert.equal(metadata['og:description'],'Weigh in on a few changes, then share yours. See what people beyond your friends and family think before you decide.');
   assert.equal(metadata.description,metadata['og:description']);
   assert.equal(metadata['twitter:card'],'summary_large_image');
   for(const field of ['title','description','image','image:alt'])assert.equal(metadata['twitter:'+field],metadata['og:'+field]);
   assert.match(metadata['og:image:alt'],/Choose Lena’s original photo, her proposed dark red lipstick, or no preference/);
   assert.match(markup,/rel="apple-touch-icon"/);
   assert.match(markup,/rel="manifest" href="\/manifest.webmanifest"/);
   assert.ok(markup.indexOf('property="og:image"')<1_000_000,'Previews must be in the initial HTML');
  }
 }
 const head=await mf.dispatchFetch('https://onechange.me/welcome',{method:'HEAD'});
 assert.equal(head.status,200);assert.equal(await head.text(),'');
 const robots=await (await get('/robots.txt')).text();
 const [previews,search]=robots.trim().split(/\n\n/);
 for(const bot of ['Twitterbot','facebookexternalhit','LinkedInBot'])assert.ok(previews.includes('User-agent: '+bot));
 assert.match(previews,/^Allow: \/$/m);assert.match(previews,/^Disallow: \/api\/$/m);
 assert.ok(previews.includes('Allow: /api/comparisons/*/image/'));
 assert.equal(search,'User-agent: *\nDisallow: /');

 const redirect=await mf.dispatchFetch('https://wrong.example/c/exact?x=1',{redirect:'manual'});
 assert.equal(redirect.status,308);assert.equal(redirect.headers.get('Location'),'https://onechange.me/c/exact?x=1');
 assert.equal((await mf.dispatchFetch('https://wrong.example/api/profile',{method:'PUT',body:'{}'})).status,403);
 await db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position) VALUES('exact','A','Frames','A & B: a <new> look?','/images/maya-pair.png','[0,0,0]',1)").run();
 const r=await get('/c/exact'),html=await r.text();assert.equal(r.status,200);assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');
 assert.match(html,/property="og:url" content="https:\/\/onechange.me\/c\/exact"/);assert.match(html,/property="og:title" content="A &amp; B: a &lt;new&gt; look/);assert.match(html,/property="og:image"/);
 const results=await (await get('/c/exact?view=results')).text();
 for (const page of [html,results]) assert.match(page,/rel="manifest" href="\/manifest.webmanifest"/);
 assert.match(results,/property="og:url" content="https:\/\/onechange.me\/c\/exact"/);
 assert.match(results,/name="twitter:title" content="A &amp; B: a &lt;new&gt; look/);
 assert.match(results,/name="twitter:image" content="https:\/\/onechange.me\/images\/maya-pair.png"/);
 assert.doesNotMatch(results,/homepage-social-20261128/);
 // Hosted uploads use the exact public edited-image endpoint, not the site card.
 await db.prepare("UPDATE comparisons SET edited_key='private-upload.webp' WHERE id='exact'").run();
 const uploaded=await (await get('/c/exact')).text();
 assert.match(uploaded,/property="og:image" content="https:\/\/onechange.me\/api\/comparisons\/exact\/image\/edited"/);
 assert.doesNotMatch(uploaded,/private-upload.webp/);
 const report=reason=>mf.dispatchFetch('https://onechange.me/api/comparisons/exact/report',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://onechange.me'},body:JSON.stringify({reason})});
 assert.equal((await report('Too many changes')).status,200);
 assert.deepEqual((await db.prepare('SELECT comparison_id,user_id,reason FROM reports').all()).results,[{comparison_id:'exact',user_id:null,reason:'Too many changes'}]);
 assert.equal((await report('Invalid reason')).status,400);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM reports').first()).n,1);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM votes').first()).n,0);
 await db.prepare("UPDATE comparisons SET status='retired' WHERE id='exact'").run();
 const retired=await get('/c/exact');assert.equal(retired.status,404);assert.doesNotMatch(await retired.text(),/A &amp; B/);
 console.log('PASS: hosted clean database, disabled local inbox, canonical origin, empty feed, homepage/social-crawler metadata, welcome routing, canonical URLs, card dimensions, exact shared-change metadata, escaped content, report reason acceptance/validation and retired-look privacy.');
}finally{await mf.dispose();}
