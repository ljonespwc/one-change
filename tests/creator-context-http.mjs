// Real Worker requests against disposable in-memory D1/R2; never .wrangler/state.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';

const root = fileURLToPath(new URL('../dist/worker/', import.meta.url));
const modules = ['index.js', ...readdirSync(root + 'assets').filter(n => n.endsWith('.js')).map(n => 'assets/' + n)]
  .map(n => ({ type: 'ESModule', path: root + n, contents: readFileSync(root + n, 'utf8') }));
const mf = new Miniflare(convertV4MiniflareOptions({
  scriptPath: root + 'index.js', modules, modulesRoot: root,
  compatibilityDate: '2026-11-23', compatibilityFlags: ['nodejs_compat'],
  d1Databases: ['DB'], r2Buckets: ['IMAGES'],
  bindings: { AUTH_SECRET: 'isolated-context-testing-secret-123456789', LOCAL_EMAIL: 'true' },
}));
const base = 'http://localhost';
let clientNumber = 0;
function client() {
  const cookies = new Map(), ip = `127.0.0.${++clientNumber}`;
  return async (path, body, method = 'POST') => {
    const multipart = body instanceof FormData;
    const request = new Request(base + path, {
      method: body === undefined ? 'GET' : method, redirect: 'manual',
      headers: { origin: base, 'cf-connecting-ip': ip, cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join('; '),
        ...(!multipart && body !== undefined ? { 'content-type': 'application/json' } : {}) },
      body: body === undefined ? undefined : multipart ? body : JSON.stringify(body),
    });
    const response = await mf.dispatchFetch(request.url, { method: request.method, redirect: 'manual', headers: Object.fromEntries(request.headers), body: body === undefined ? undefined : await request.arrayBuffer() });
    for (const line of response.headers.getSetCookie()) {
      const [key, ...value] = line.split(';')[0].split('='); cookies.set(key, value.join('='));
    }
    return { status: response.status, data: (response.headers.get('content-type') || '').includes('json') ? await response.json() : await response.arrayBuffer() };
  };
}
const photo = readFileSync(new URL('./fixtures/upload-photo.png', import.meta.url));
const crop = { x: .2, y: .7, zoom: 1.55, width: 1536, height: 1024 };
function upload(overrides = {}) {
  const form = new FormData();
  form.set('metadata', JSON.stringify({ id: crypto.randomUUID(), name: 'Context check', description: 'Should I try these glasses?',
    framing: { ratio: .75, original: crop, edited: { ...crop, x: .8 } }, replaceId: null, ...overrides }));
  for (const side of ['original', 'edited']) form.set(side, new Blob([photo], { type: 'image/png' }), side + '.png');
  return form;
}
try {
  const db = await mf.getD1Database('DB');
  const sql = readdirSync(new URL('../migrations/', import.meta.url)).filter(n => /^\d+.*\.sql$/.test(n)).sort()
    .map(n => readFileSync(new URL('../migrations/' + n, import.meta.url), 'utf8')).join('\n');
  const statements = JSON.parse(execFileSync('python3', ['-c', "import sqlite3,json,sys\nout=[];part=''\nfor line in sys.stdin:\n part+=line\n if sqlite3.complete_statement(part):out.append(part);part=''\nprint(json.dumps(out))"], { input: sql, encoding: 'utf8' }));
  for (const statement of statements) await db.prepare(statement).run();
  async function login(c, email) {
    assert.equal((await c('/api/auth/email-otp/send-verification-otp', { email, type: 'sign-in' })).status, 200);
    const mail = (await c('/api/mail?email=' + encodeURIComponent(email))).data;
    assert.equal((await c('/api/auth/sign-in/email-otp', { email, otp: mail.body })).status, 200);
    return (await c('/api/session')).data.user.id;
  }
  const guest = client(), owner = client(), secondDevice = client(), other = client();
  const userId = await login(owner, 'context-owner@example.com');
  await login(secondDevice, 'context-owner@example.com');
  const otherId = await login(other, 'context-other@example.com');
  for (const id of [userId, otherId]) await db.prepare('INSERT INTO participation(user_id,unlocked_at) VALUES (?,CURRENT_TIMESTAMP)').bind(id).run();
  const legacy = (await guest('/api/comparisons/nina-shorter-hair')).data;
  assert.equal(legacy.context, '');
  assert.equal((await guest('/api/comparisons', upload())).status, 401);
  for (const context of ['x'.repeat(251), null, 3, {}, []]) {
    const result = await owner('/api/comparisons', upload({ context }));
    assert.equal(result.status, 400, JSON.stringify(result.data));
    assert.match(result.data.error, /250 characters/);
  }
  for (const description of ['', '   ', 'x'.repeat(161)]) assert.equal((await owner('/api/comparisons', upload({ description }))).status, 400);
  assert.equal((await owner('/api/my-comparisons')).data.comparisons.length, 0);
  assert.equal((await (await mf.getR2Bucket('IMAGES')).list()).objects.length, 0);

  const id = crypto.randomUUID();
  const context = 'I’m considering this for a wedding.\nI want a subtle change. <script>literal text</script>';
  const result = await owner('/api/comparisons', upload({ id, context: '  ' + context + '  ', change: 'Stale hair suggestion' }));
  assert.equal(result.status, 201, JSON.stringify(result.data));
  assert.equal(result.data.context, context);
  assert.equal(result.data.change, result.data.description, 'Use the final question, not an obsolete chip or client label');
  assert.equal(result.data.total, 0);
  assert.deepEqual(result.data.framing.original, crop);
  assert.equal((await owner('/api/comparisons', upload({ id, context: 'Retry cannot replace saved context' }))).data.context, context);
  const saved = (await guest('/api/comparisons/' + id)).data;
  assert.equal(saved.context, context);
  assert.equal(saved.owner_id, undefined);
  assert.equal((await guest('/api/feed')).data.find(item => item.id === id).context, context);
  assert.equal((await secondDevice('/api/my-comparisons')).data.comparisons[0].context, context);
  assert.equal((await secondDevice('/api/my-comparisons/' + id + '/results')).data.comparison.context, context);
  assert.equal((await other('/api/my-comparisons/' + id + '/results')).status, 404);
  const resultsPath = '/api/my-comparisons/' + id + '/results';
  const voters = Array.from({length:21}, (_,i) => 'voter-'+i);
  await db.batch(voters.map(voter => db.prepare("INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,'Test',?,1,0,0)").bind(voter,voter+'@example.test')));
  const insert = voters.map((voter,i) => db.prepare('INSERT INTO votes(user_id,comparison_id,rating,response_ms) VALUES(?,?,?,?)')
    .bind(voter,id,i<10 ? -1 : i<16 ? 0 : 1,i===0 ? null : i*250));
  await db.batch(insert.slice(0,20));
  assert.equal((await owner(resultsPath)).data.timing, undefined);
  await insert[20].run();
  const detailed = (await secondDevice(resultsPath)).data;
  assert.equal(detailed.comparison.total,21);
  assert.deepEqual(detailed.comparison.counts,[10,6,5]);
  assert.deepEqual((await owner('/api/my-comparisons')).data.comparisons.find(item=>item.id===id), detailed.comparison);
  assert.deepEqual((await owner('/api/comparisons')).data.find(item=>item.id===id), detailed.comparison);
  assert.deepEqual(detailed.timing, {count:20,medianMs:2625,choices:[null,null,null],ranges:[3,4,12,1]});
  assert.doesNotMatch(JSON.stringify(detailed),/response_ms|responseMs/);
  assert.equal((await other(resultsPath)).status,404);
  assert.equal((await guest(resultsPath)).status,401);
  for (const data of [detailed.comparison, detailed.audience, (await guest('/api/comparisons/'+id)).data,
    (await guest('/api/feed')).data, (await owner('/api/my-comparisons')).data]) {
    assert.doesNotMatch(JSON.stringify(data),/response_ms|responseMs|medianMs|"timing"/);
  }
  assert.equal((await guest(saved.originalImage)).status, 200);
  assert.deepEqual(Buffer.from((await guest(saved.editedImage)).data), photo);
  assert.equal((await owner('/api/comparisons', upload({ replaceId: id, context: 'x'.repeat(251) }))).status, 400);
  assert.equal((await guest('/api/comparisons/' + id)).data.context, context);

  const replacement = await owner('/api/comparisons', upload({ replaceId: id }));
  assert.equal(replacement.status, 201, JSON.stringify(replacement.data));
  assert.equal(replacement.data.context, '', 'Context may be omitted and no change field is required');
  assert.equal((await guest('/api/comparisons/' + id)).status, 404);
  assert.equal((await guest(saved.originalImage)).status, 404);
  const history = (await owner('/api/my-comparisons')).data;
  assert.equal(history.comparisons.find(item => item.id === id).context, context);
  assert.equal(history.comparisons.find(item => item.id === id).status, 'retired');
  assert.deepEqual(history.comparisons.find(item => item.id === id).counts,[10,6,5]);
  assert.deepEqual((await owner(resultsPath)).data.timing,detailed.timing);
  assert.equal(history.comparisons.length, 2);

  const maximum = await other('/api/comparisons', upload({ context: 'x'.repeat(250), description: 'q'.repeat(160) }));
  assert.equal(maximum.status, 201, JSON.stringify(maximum.data));
  assert.equal(maximum.data.context.length, 250);
  assert.equal(maximum.data.change.length, 160, 'Do not truncate the question to the old 60-character label limit');
  const blank = await other('/api/comparisons', upload({ replaceId: maximum.data.id, context: '  \n ' }));
  assert.equal(blank.status, 201);
  assert.equal(blank.data.context, '');
  const legacyAfter = (await guest('/api/comparisons/nina-shorter-hair')).data;
  assert.deepEqual(legacyAfter, legacy);
  console.log('PASS: optional/blank/250-character context, validation before writes, question-derived labels, real upload/framing, public/feed/owner/cross-device retrieval, retry, replacement/history/privacy, and unchanged legacy post.');
} finally { await mf.dispose(); }
