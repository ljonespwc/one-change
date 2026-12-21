// Full local Worker/D1/R2/Durable Object regression. Provider requests are mocked;
// this suite never reads credentials or sends a request to OpenAI or Stripe.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
const root = fileURLToPath(new URL('../dist/worker/', import.meta.url));
const modules = ['index.js', ...readdirSync(root+'assets').filter(n => n.endsWith('.js')).map(n => 'assets/'+n)].map(n => ({ type: 'ESModule', path: root+n, contents: readFileSync(root+n, 'utf8') }));
const photo = readFileSync(new URL('../public/images/marketing/20261128/maya-original.webp', import.meta.url));
let calls = 0, failNext = true;
const bodies = [];
const mf = new Miniflare(convertV4MiniflareOptions({ scriptPath: root+'index.js', modules, modulesRoot: root, compatibilityDate: '2026-11-23', compatibilityFlags: ['nodejs_compat'], d1Databases: ['DB'], r2Buckets: ['IMAGES'], durableObjects: { IMAGE_JOBS: { className: 'ImageGenerationJob', useSQLite: true } }, bindings: { AUTH_SECRET: 'isolated-generation-testing-secret-123456789', LOCAL_EMAIL: 'true', BILLING_MODE: 'test', STRIPE_TEST_SECRET_KEY: 'sk_test_isolated', STRIPE_TEST_WEBHOOK_SECRET: 'whsec_isolated', OPENAI_API_KEY: 'sk-test-fixture', AI_GENERATION_ENABLED: 'true', AI_TEST_BUDGET_USD: '10', AI_IMAGE_MODEL: 'gpt-image-2.6-sunburst' }, outboundService: async request => {
  const url = new URL(request.url);
  assert.equal(url.hostname, 'api.openai.com'); assert.equal(url.pathname, '/v1/images/edits');
  const body = await request.json(); bodies.push(body); calls++;
  assert.equal(body.n, 1); assert.equal(body.images[0].image_url, 'data:image/webp;base64,'+photo.toString('base64'));
  assert.equal(body.size, '1152x1536', 'Generated preview dimensions must match the requested output');
  assert.match(body.safety_identifier, /^[a-f0-9]{64}$/); assert.equal(body.quality, 'high');
  if (failNext) { failNext = false; return Response.json({ error: { message: 'Simulated interruption' } }, { status: 503 }); }
  return Response.json({ data: [{ b64_json: Buffer.concat([photo, Buffer.from([calls])]).toString('base64') }], usage: { input_tokens_details: { text_tokens: 100, image_tokens: 1000 }, output_tokens: 1000 } }, { headers: { 'x-request-id': 'req_isolated_'+calls } });
} }));
const db = await mf.getD1Database('DB'), base = 'http://localhost';
async function sql(source) { const statements = JSON.parse(execFileSync('python3', ['-c', "import sqlite3,sys,json\ns='';out=[]\nfor c in sys.stdin.read():\n s+=c\n if c==';' and sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"], { input: source, encoding: 'utf8' })); for (const s of statements) await db.prepare(s).run(); }
let ip = 0;
function client() { const cookies = new Map(), address = '127.0.0.'+(++ip); return async (path, body, host = base) => {
  const multipart = body instanceof FormData;
  const request = new Request(new URL(path, host), { method: body === undefined ? 'GET' : 'POST', headers: { origin: host, 'cf-connecting-ip': address, cookie: [...cookies].map(([k,v]) => k+'='+v).join('; '), ...(!multipart && body !== undefined ? { 'content-type': 'application/json' } : {}) }, body: body === undefined ? undefined : multipart ? body : JSON.stringify(body) });
  const response = await mf.dispatchFetch(request.url, { method: request.method, headers: Object.fromEntries(request.headers), body: body === undefined ? undefined : await request.arrayBuffer() });
  for (const line of response.headers.getSetCookie()) { const [key, ...value] = line.split(';')[0].split('='); cookies.set(key, value.join('=')); }
  const json = (response.headers.get('content-type') || '').includes('json'); return { status: response.status, data: json ? await response.json() : new Uint8Array(await response.arrayBuffer()) };
}; }
async function login(c, email) { assert.equal((await c('/api/auth/email-otp/send-verification-otp', { email, type: 'sign-in' })).status, 200); const code = (await c('/api/mail?email='+email)).data.body; assert.equal((await c('/api/auth/sign-in/email-otp', { email, otp: code })).status, 200); return (await c('/api/session')).data.user.id; }
async function paid(user, kind = 'ai') { const id = randomUUID(); await db.prepare("INSERT INTO test_purchases(id,user_id,package,status,paid_at,payment_intent_id,amount_total,amount_subtotal) VALUES(?,?,?,'paid',datetime('now'),?,447,399)").bind(id, user, kind, 'pi_'+id).run(); return id; }
const crop = { x: 0, y: .62, zoom: 1.23, width: 816, height: 1088 };
const state = { mode: 'ai', step: 0, ratio: .75, request: 'Try copper hair. Keep my current cut and waves.', referenceNote: 'Use only this colour.', name: 'Local test', question: 'Should I try copper hair?', context: '', originalCrop: crop, editedCrop: crop };
async function draft(c) { const id = randomUUID(); assert.equal((await c('/api/generation/'+id, { state })).status, 200); const form = new FormData(); form.set('image', new Blob([photo], { type: 'image/webp' }), 'original.webp'); assert.equal((await c(`/api/generation/${id}/photo/original`, form)).status, 200); return id; }
async function settled(c, id) { for (let i=0;i<100;i++) { const r = await c('/api/generation/'+id); if (!r.data.jobs.some(j => ['queued', 'running'].includes(j.status))) return r.data; await new Promise(r => setTimeout(r,100)); } throw Error('Jobs did not settle'); }
try {
  for (const file of readdirSync(new URL('../migrations/',import.meta.url)).filter(n => /^\d+.*\.sql$/.test(n)).sort()) await sql(readFileSync(new URL('../migrations/'+file,import.meta.url),'utf8'));
  const alice=client(),bob=client(),guest=client(),user=await login(alice,'generation-test@example.com');const other=await login(bob,'generation-other@example.com');
  await db.prepare('INSERT INTO participation(user_id,unlocked_at) VALUES(?,CURRENT_TIMESTAMP)').bind(user).run();
  assert.equal((await bob('/api/generation/'+randomUUID(),{state})).status,403,'Locked accounts cannot start drafts');
  assert.equal((await bob('/api/billing/checkout',{package:'ai',requestId:randomUUID()})).status,403,'Locked accounts cannot pay');
  await db.prepare('INSERT INTO participation(user_id,unlocked_at) VALUES(?,CURRENT_TIMESTAMP)').bind(other).run();
  assert.equal((await guest('/api/generation')).status,401);
  assert.equal((await guest('/api/generation',undefined,'https://onechange.me')).status,401);
  // Explicit removal clears only the owned, unstarted draft photo and survives reopening.
  const removable=await draft(alice),removePath='/api/generation/'+removable;
  const proposedPhoto=new FormData();proposedPhoto.set('image',new Blob([photo],{type:'image/webp'}),'proposed.webp');
  assert.equal((await alice(removePath+'/photo/edited',proposedPhoto)).status,200);
  assert.equal((await alice(removePath+'/photo/edited',new FormData())).status,400);
  const removeForm=new FormData();removeForm.set('remove','true');
  assert.equal((await bob(removePath+'/photo/edited',removeForm)).status,404);
  assert.equal((await alice(removePath+'/photo/edited',removeForm)).status,200);
  let removed=(await alice(removePath)).data;assert.equal(removed.hasEdited,false);assert.equal(removed.hasOriginal,true);
  assert.equal((await alice(removePath+'/image/edited')).status,404);
  assert.equal((await alice(removePath+'/photo/edited',removeForm)).status,200);
  assert.equal((await alice(removePath+'/photo/original',removeForm)).status,200);
  removed=(await alice(removePath)).data;assert.equal(removed.hasOriginal,false);assert.equal(removed.hasEdited,false);
  assert.equal((await alice(removePath+'/image/original')).status,404);
  assert.equal((await alice(removePath+'/photo/original',proposedPhoto)).status,200);
  assert.equal((await alice(removePath)).data.hasOriginal,true);assert.equal(calls,0);
  const id=await draft(alice),path='/api/generation/'+id;
  assert.equal((await bob(path)).status,404);assert.equal((await bob(path+'/image/original')).status,404);
  assert.equal((await alice(path+'/start',{})).status,409);assert.equal(calls,0);
  await paid(user);
  const reference=new FormData();reference.set('image',new Blob([photo],{type:'image/webp'}),'reference.webp');
  assert.equal((await alice(path+'/photo/reference',reference)).status,200);
  assert.equal((await alice(path+'/start',{})).status,202);
  let result=await settled(alice,id);assert.equal(calls,1);assert.equal(result.outputs.filter(o=>o.status==='delivered').length,0);assert.equal(result.format,'edits');
  assert.equal((await alice(path,{state:{...state,request:'Different change'}})).status,409);
  assert.equal((await alice(path+'/photo/original',reference)).status,409);
  assert.equal((await alice(path+'/photo/original',removeForm)).status,409);
  assert.equal((await alice(path+'/retry',{})).status,202);result=await settled(alice,id);assert.equal(calls,2);
  assert.equal(result.outputs.filter(o=>o.status==='delivered').length,1);
  assert.equal((await alice(path+'/start',{})).status,202);await settled(alice,id);assert.equal(calls,2);
  const first=result.outputs.find(o=>o.status==='delivered');
  const edit={outputId:first.id,edit:'A softer copper tone.',requestId:randomUUID()};
  assert.equal((await alice(path+'/refine',edit)).status,202);result=await settled(alice,id);assert.equal(calls,3);
  assert.equal(bodies[2].images[1].image_url,'data:image/webp;base64,'+Buffer.concat([photo,Buffer.from([2])]).toString('base64'));
  assert.equal(bodies[2].images.length,3);assert.ok(bodies[2].prompt.includes(state.referenceNote));
  assert.equal((await alice(path+'/refine',edit)).status,200);assert.equal(calls,3);
  for(const source of [{source:'original'},{outputId:first.id},{outputId:edit.requestId}])assert.equal((await alice(path+'/refine',{...source,edit:'Another adjustment',requestId:randomUUID()})).status,409);
  assert.equal(calls,3);assert.equal(result.outputs.filter(o=>o.status==='delivered').length,2);
  // Quality recovery remains separate from the one optional aesthetic edit.
  assert.equal((await alice(path+'/repair',{outputId:first.id,reason:'The image ignored the requested colour.'})).status,202);result=await settled(alice,id);assert.equal(calls,4);
  assert.equal((await alice(path+'/repair',{outputId:first.id,reason:'The image ignored the requested colour.'})).status,200);assert.equal(calls,4);
  assert.equal((await alice(path+'/review',{outputId:first.id,reason:'Please review the remaining colour problem.'})).status,200);
  assert.equal((await db.prepare('SELECT COUNT(*) n FROM generation_reviews').first()).n,1);
  assert.equal((await alice(path+'/image/'+first.id)).status,200);assert.equal((await bob(path+'/image/'+first.id)).status,404);
  const editedCrop={...crop,width:1152,height:1536};
  const versionCrops={ [first.id]:editedCrop, [edit.requestId]:{...editedCrop,x:.5,zoom:1.5} };
  assert.equal((await alice(path,{state:{...state,ratio:1,editedCrop,versionCrops,selectedOutput:first.id,accepted:true,step:2}})).status,200);
  const publication=await alice(path+'/publish',{replaceId:null});assert.equal(publication.status,201,JSON.stringify(publication));
  const framing={ratio:1,original:crop,edited:editedCrop};
  assert.deepEqual((await guest('/api/comparisons/'+id)).data.framing,framing);
  assert.deepEqual((await alice('/api/my-comparisons')).data.comparisons.find(item=>item.id===id).framing,framing);
  assert.equal((await alice(path+'/publish',{replaceId:null})).status,200);
  const resumed=await alice(path+'/resume',{});assert.equal(resumed.status,200);assert.notEqual(resumed.data.id,id);
  const resumedPath='/api/generation/'+resumed.data.id,restored=(await alice(resumedPath)).data;
  assert.equal(restored.outputs.filter(o=>o.status==='delivered').length,2);assert.equal(restored.state.selectedOutput,first.id);assert.equal(restored.publishedId,null);
  assert.deepEqual(restored.state.versionCrops,versionCrops);
  assert.deepEqual(restored.state.editedCrop,editedCrop);
  assert.equal((await alice(resumedPath+'/refine',{source:'original',edit:'Try again',requestId:randomUUID()})).status,409);
  // Starting from the original shares the same single edit and permits retry after failure.
  const fresh=await draft(alice),freshPath='/api/generation/'+fresh;
  const originalEdit={source:'original',edit:'A subtler copper colour.',requestId:randomUUID()};
  assert.equal((await alice(freshPath+'/refine',originalEdit)).status,400);assert.equal(calls,4);
  await paid(user);assert.equal((await alice(freshPath+'/start',{})).status,202);
  let freshResult=await settled(alice,fresh);assert.equal(calls,5);const freshFirst=freshResult.outputs.find(o=>o.status==='delivered');
  assert.equal((await bob(freshPath+'/refine',originalEdit)).status,404);
  assert.equal((await alice(freshPath+'/refine',{...originalEdit,outputId:freshFirst.id})).status,400);
  assert.equal((await alice(freshPath+'/refine',{outputId:first.id,edit:'Wrong package',requestId:randomUUID()})).status,400);
  assert.equal((await alice(freshPath+'/repair',{source:'original',reason:'Not a saved result.'})).status,400);
  failNext=true;assert.equal((await alice(freshPath+'/refine',originalEdit)).status,202);freshResult=await settled(alice,fresh);assert.equal(calls,6);
  assert.equal(freshResult.outputs.filter(o=>o.status==='delivered').length,1);
  assert.equal((await alice(freshPath+'/refine',originalEdit)).status,200);assert.equal(calls,6);
  const retry={...originalEdit,requestId:randomUUID()};assert.equal((await alice(freshPath+'/refine',retry)).status,202);freshResult=await settled(alice,fresh);assert.equal(calls,7);
  assert.equal(bodies[6].images.length,1);assert.match(bodies[6].prompt,/Start again from the original photo/);assert.ok(bodies[6].prompt.includes(state.request));assert.ok(bodies[6].prompt.includes(originalEdit.edit));
  assert.equal(freshResult.outputs.find(o=>o.id===retry.requestId).slot,2);assert.equal(freshResult.outputs.find(o=>o.id===retry.requestId).parent_id,null);
  assert.equal((await alice(freshPath+'/refine',retry)).status,200);assert.equal(calls,7);
  assert.equal((await alice(freshPath+'/refine',{outputId:freshFirst.id,edit:retry.edit,requestId:retry.requestId})).status,409);
  assert.equal((await alice(freshPath+'/refine',{...retry,edit:'Changed request'})).status,409);
  for(const source of [{source:'original'},{outputId:freshFirst.id},{outputId:retry.requestId}])assert.equal((await alice(freshPath+'/refine',{...source,edit:'A second edit',requestId:randomUUID()})).status,409);
  assert.equal(calls,7);assert.equal(freshResult.outputs.filter(o=>o.status==='delivered').length,2);
  assert.deepEqual((await alice(freshPath+'/image/original')).data,new Uint8Array(photo));
  for(const output of freshResult.outputs.filter(o=>o.status==='delivered'))assert.equal((await alice(freshPath+'/image/'+output.id)).status,200);
  const limited=await draft(alice);await paid(user);await db.prepare('UPDATE generation_jobs SET cost_micros=9000000 WHERE id=(SELECT id FROM generation_jobs LIMIT 1)').run();
  assert.equal((await alice('/api/generation/'+limited+'/start',{})).status,409);assert.equal(calls,7);
  assert.equal((await db.prepare('SELECT COUNT(*) n FROM test_ai_packages').first()).n,2);
  console.log('PASS: one generation + one optional edit; original and generated sources; failed retries, duplicate/source-changed requests, second-edit rejection before provider calls, corrective retry, saved selection/publication/resume, owner isolation and budget cap. No external API calls.');
} finally { await mf.dispose(); }
