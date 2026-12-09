// Disposable Worker/D1/R2 verification. All analytics providers are intercepted.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const root=fileURLToPath(new URL('../dist/worker/',import.meta.url));
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
const outbound=[];let unavailable=false;
// Explicit opt-in sends only synthetic test events to the existing OneChange providers.
// No live application database, account, vote or upload is touched.
const live=process.env.ONECHANGE_LIVE_MEASUREMENT_TEST==='1';
const credentials=live?JSON.parse(readFileSync(homedir()+'/.config/onechange/measurement-test.json','utf8')):{};
if(live)assert.match(credentials.META_TEST_EVENT_CODE,/^TEST\d+$/);
const run=live?'conversion-qa-'+Date.now():'conversions-http',receipts=[];
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'isolated-conversion-test-secret-123456789',LOCAL_EMAIL:'true',ANALYTICS_ENVIRONMENT:'test',POSTHOG_PROJECT_TOKEN:credentials.POSTHOG_PROJECT_TOKEN||'phc_isolated',META_TRACKING_ENABLED:'true',META_PIXEL_ID:'2664792614036750',META_CAPI_TOKEN:credentials.META_CAPI_TOKEN||'isolated-test-token',META_TEST_EVENT_CODE:credentials.META_TEST_EVENT_CODE||'TEST_ISOLATED'},outboundService:async request=>{
 const host=new URL(request.url).hostname;assert.ok(['us.i.posthog.com','graph.facebook.com'].includes(host));
 if(unavailable)throw Error('Simulated provider outage');
 const payload=await request.json();outbound.push({host,body:payload});
 if(live){
  assert.ok(host==='graph.facebook.com'?payload.test_event_code===credentials.META_TEST_EVENT_CODE:payload.batch.every(e=>e.properties.is_test===true));
  const response=await fetch(request.url,{method:request.method,headers:{'Content-Type':'application/json',...(host==='graph.facebook.com'?{Authorization:request.headers.get('Authorization')}:{})},body:JSON.stringify(payload)}),result=await response.json();
  receipts.push({provider:host,status:response.status,events_received:result.events_received,result:result.status,error:result.error?.message});
  return Response.json(result,{status:response.status});
 }
 return Response.json(host==='graph.facebook.com'?{events_received:1}:{status:1});
}}));
const db=await mf.getD1Database('DB'),base='http://localhost';let count=0;
const events=()=>outbound.filter(r=>r.host==='us.i.posthog.com').flatMap(r=>r.body.batch);
const meta=()=>outbound.filter(r=>r.host==='graph.facebook.com').flatMap(r=>r.body.data);
function client(headers={},country='US'){const cookies=new Map(),ip=`192.0.2.${++count}`;return async(path,body)=>{
 const multipart=body instanceof FormData;
 const encoded=multipart?new Response(body):null;
 const response=await mf.dispatchFetch(new URL(path,base),{cf:{country},method:body===undefined?'GET':'POST',redirect:'manual',headers:{origin:base,'cf-connecting-ip':ip,'user-agent':'OneChange disposable browser',cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...headers,...(encoded?{'content-type':encoded.headers.get('content-type')}:body!==undefined?{'content-type':'application/json'}:{})},body:body===undefined?undefined:encoded?await encoded.arrayBuffer():JSON.stringify(body)});
 for(const line of response.headers.getSetCookie()){const [k,...v]=line.split(';')[0].split('=');cookies.set(k,v.join('='));}
 const text=await response.text();return {status:response.status,location:response.headers.get('location'),data:response.headers.get('content-type')?.includes('json')&&text?JSON.parse(text):text};
};}
async function waitFor(check){for(let i=0;i<250;i++){if(check())return;await new Promise(r=>setTimeout(r,20));}assert.ok(check(),'Background measurement settled');}
async function codeLogin(c,email){assert.equal((await c('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'})).status,200);const mail=(await c('/api/mail?email='+encodeURIComponent(email))).data;assert.equal((await c('/api/auth/sign-in/email-otp',{email,otp:mail.body})).status,200);return (await c('/api/session')).data.user;}
const anonymous=randomUUID(),session=randomUUID(),fbc='fb.1.1796750000000.TestClick_123';
const attribution={properties:{first_utm_source:'instagram',first_ad_id:'123456',visit_ad_id:'123456',email:'private-canary@example.com',question:'private-canary-question',rating:-1},sourcePath:'/c/maya-fringe?token=private-canary-secret',distinctId:anonymous,sessionId:session,testRun:run,ads:{enabled:true,fbc,userAgent:'forged-agent',ip:'forged-ip'}};
try{
 for(const n of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort()){
  const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor c in sys.stdin.read():\n s+=c\n if c==';' and sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8'),encoding:'utf8'}));for(const statement of statements)await db.prepare(statement).run();
 }
 const source=client({'X-OC-Measurement':JSON.stringify(attribution)}),receiver=client(),email='cross-device@example.com';
 if(live){const r=await fetch('https://us.i.posthog.com/batch/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({api_key:credentials.POSTHOG_PROJECT_TOKEN,batch:[{event:'$pageview',uuid:randomUUID(),properties:{distinct_id:anonymous,environment:'test',is_test:true,test_run:run,screen:'voting',$geoip_disable:true,$process_person_profile:false}}]})});assert.equal(r.ok,true);}
 assert.equal((await source('/api/auth/sign-in/magic-link',{email,callbackURL:'/c/maya-fringe'})).status,200);
 assert.equal(events().length,0,'Requesting email is not a verified signup');
 const mail=(await source('/api/mail?email='+email)).data;
 assert.equal((await receiver(mail.body)).status,302);
 const user=(await receiver('/api/session')).data.user;assert.ok(user.id);
 await waitFor(()=>events().some(e=>e.event==='registration_completed')&&meta().length===1);
 const registration=events().find(e=>e.event==='registration_completed');
 assert.equal(registration.properties.distinct_id,'oc_user_'+user.id);
 assert.equal(registration.properties.first_ad_id,'123456');assert.equal(registration.properties.test_run,run);
 assert.equal(events().find(e=>e.event==='$identify').properties.$anon_distinct_id,anonymous);
 assert.equal(meta()[0].event_name,'CompleteRegistration');assert.equal(meta()[0].event_id,'registration:'+user.id);
 assert.equal(meta()[0].user_data.fbc,fbc);assert.equal(meta()[0].user_data.client_user_agent,'OneChange disposable browser');
 assert.equal(meta()[0].event_source_url,'http://localhost/c/maya-fringe');
 assert.equal((await codeLogin(receiver,email)).id,user.id);
 assert.equal(events().filter(e=>e.event==='registration_completed').length,1,'Returning login does not create a registration');
 const rejected=client({'X-OC-Measurement':JSON.stringify({...attribution,distinctId:randomUUID(),sessionId:randomUUID()}),cookie:'oc_ad_measurement=deny'});
 await codeLogin(rejected,'denied@example.com');await waitFor(()=>events().filter(e=>e.event==='registration_completed').length===2);
 assert.equal(meta().length,1,'An opt-out suppresses Meta');
 const dntSource=client({'X-OC-Measurement':JSON.stringify({disabled:true}),DNT:'1'}),dntReceiver=client();
 await dntSource('/api/auth/sign-in/magic-link',{email:'dnt@example.com',callbackURL:'/'});
 await dntReceiver((await dntSource('/api/mail?email=dnt@example.com')).data.body);
 await new Promise(r=>setTimeout(r,100));assert.equal(events().filter(e=>e.event==='registration_completed').length,2,'DNT carries through a cross-device email link');
 const publisher=client({'X-OC-Measurement':JSON.stringify({...attribution,distinctId:randomUUID(),sessionId:randomUUID(),properties:{...attribution.properties,upload_method:'upload',has_context:true,is_replacement:false}})});
 const creator=await codeLogin(publisher,'creator-conversion@example.com');await waitFor(()=>events().filter(e=>e.event==='registration_completed').length===3);
 await db.prepare('INSERT INTO participation(user_id,unlocked_at) VALUES(?,CURRENT_TIMESTAMP)').bind(creator.id).run();
 const id=randomUUID(),crop={x:.5,y:.5,zoom:1,width:600,height:800};
 const state={mode:'upload',step:2,ratio:.75,request:'',referenceNote:'',name:'private-canary-name',question:'private-canary-question',context:'private-canary-context',originalCrop:crop,editedCrop:crop};
 assert.equal((await publisher('/api/generation/'+id,{state})).status,200);
 assert.equal((await publisher(`/api/generation/${id}/publish`,{})).status,400);
 assert.equal(events().filter(e=>e.event==='change_published').length,0,'Failed publication emits no conversion');
 const photo=readFileSync(new URL('../public/images/marketing/20261128/maya-original.webp',import.meta.url));
 for(const side of ['original','edited']){const form=new FormData();form.set('image',new Blob([photo],{type:'image/webp'}),'photo.webp');const upload=await publisher(`/api/generation/${id}/photo/${side}`,form);assert.equal(upload.status,200,JSON.stringify(upload));}
 const publication=await publisher(`/api/generation/${id}/publish`,{});assert.equal(publication.status,201,JSON.stringify(publication));
 await waitFor(()=>events().some(e=>e.event==='change_published')&&meta().some(e=>e.event_name==='ChangePublished'));
 const published=events().find(e=>e.event==='change_published');assert.equal(published.properties.comparison_id,id);assert.equal(published.properties.has_context,true);
 assert.equal(meta().find(e=>e.event_name==='ChangePublished').event_id,`publish:${creator.id}:${id}`);
 assert.equal((await publisher(`/api/generation/${id}/publish`,{})).status,200);
 await waitFor(()=>events().filter(e=>e.event==='change_published').length===2);
 assert.equal(events().filter(e=>e.event==='change_published')[1].uuid,published.uuid,'Retries use the same PostHog deduplication UUID');
 assert.equal(new Set(meta().filter(e=>e.event_name==='ChangePublished').map(e=>e.event_id)).size,1);
 assert.ok(outbound.filter(r=>r.host==='graph.facebook.com').every(r=>r.body.test_event_code===(credentials.META_TEST_EVENT_CODE||'TEST_ISOLATED')));
 const beforeRegion=meta().length;
 const outside=client({'X-OC-Measurement':JSON.stringify(attribution),'CF-IPCountry':'US'},'CA');
 const outsideUser=await codeLogin(outside,'outside-us@example.com');await waitFor(()=>events().some(e=>e.event==='registration_completed'&&e.properties.distinct_id==='oc_user_'+outsideUser.id));
 await new Promise(r=>setTimeout(r,100));assert.equal(meta().length,beforeRegion,'Client headers cannot enable Meta outside the U.S.');
 await source('/api/auth/sign-in/magic-link',{email:'moved-country@example.com',callbackURL:'/'});
 await outside((await source('/api/mail?email=moved-country@example.com')).data.body);
 await new Promise(r=>setTimeout(r,100));assert.equal(meta().length,beforeRegion,'A stored U.S. context cannot bypass the completing request geography');
 assert.doesNotMatch(JSON.stringify(outbound),/private-canary|cross-device@example|creator-conversion@example|forged-/);
 if(live){await waitFor(()=>receipts.length===outbound.length);mkdirSync(new URL('../verification/',import.meta.url),{recursive:true});const receipt={run,anonymous,userId:user.id,creatorId:creator.id,comparisonId:id,receipts};writeFileSync(new URL('../verification/'+run+'.json',import.meta.url),JSON.stringify(receipt,null,2));console.log(JSON.stringify(receipt));assert.ok(receipts.every(r=>r.status===200),'Providers accept all test events');}
 unavailable=true;const offline=client({'X-OC-Measurement':JSON.stringify(attribution)});assert.ok((await codeLogin(offline,'offline@example.com')).id,'Provider outage cannot prevent signup');
 console.log('PASS: cross-device signup attribution, identity bridge, returning login, opt-outs, trusted U.S. geography, DNT, publication, retry deduplication, privacy and provider failure isolation.');
}finally{await mf.dispose();}
