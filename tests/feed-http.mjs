// Exercises the built Worker against disposable D1/R2; no saved local or hosted data is touched.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {Miniflare,convertV4MiniflareOptions} from 'miniflare';
const root=fileURLToPath(new URL('../dist/worker/',import.meta.url));
const modules=['index.js',...readdirSync(root+'assets').filter(n=>n.endsWith('.js')).map(n=>'assets/'+n)].map(n=>({type:'ESModule',path:root+n,contents:readFileSync(root+n,'utf8')}));
const mf=new Miniflare(convertV4MiniflareOptions({scriptPath:root+'index.js',modules,modulesRoot:root,compatibilityDate:'2026-11-23',compatibilityFlags:['nodejs_compat'],d1Databases:['DB'],r2Buckets:['IMAGES'],bindings:{AUTH_SECRET:'isolated-feed-test-secret-123456789',APP_ORIGIN:'https://feed.example',NO_INDEX:'true'}}));
try {
 const db=await mf.getD1Database('DB');
 const sql=readdirSync(new URL('../release-migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)).sort().map(n=>readFileSync(new URL('../release-migrations/'+n,import.meta.url),'utf8')).join('\n');
 const statements=JSON.parse(execFileSync('python3',['-c',"import sqlite3,sys,json\ns='';out=[]\nfor line in sys.stdin:\n s+=line\n if sqlite3.complete_statement(s):out.append(s);s=''\nprint(json.dumps(out))"],{input:sql,encoding:'utf8'}));
 for(const statement of statements)await db.prepare(statement).run();
 const fixtures=JSON.parse(readFileSync(new URL('./fixtures/launch-feed.json',import.meta.url),'utf8'));
 let position=0;
 async function insert(id,change,isSeed,total=0,limit=100,extra={}){
  const owner=isSeed?null:'owner-'+id;
  if(owner){await db.prepare('INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,?,?,1,0,0)').bind(owner,'Feed test',owner+'@example.com').run();await db.prepare('INSERT INTO participation(user_id,unlocked_at) VALUES(?,CURRENT_TIMESTAMP)').bind(owner).run();}
  await db.prepare('INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,created_at,feed_limit,is_seed,status,moderation_status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,'Feed test',change,'Question','',JSON.stringify([0,0,total,0,0]),++position,owner,isSeed?'2026-01-01 00:00:00':new Date().toISOString(),limit,isSeed?1:0,extra.status||'live',extra.moderation_status||'visible').run();
 }
 for(const row of fixtures)await insert(row.id,row.change,true);
 await insert('member-new','A moth tattoo',false);
 await insert('member-extended','A phoenix tattoo',false,109,200);
 const memberIds=new Set(['member-new','member-extended']);
 // These are real saved vote rows inside this disposable fixture, not an assumption of zero-vote seeds.
 for(const user of ['owner-member-new','owner-member-extended'])await db.prepare('INSERT INTO votes(user_id,comparison_id,rating) VALUES(?,?,1)').bind(user,fixtures[0].id).run();
 const votedSeed=await (await mf.dispatchFetch('https://feed.example/api/comparisons/'+fixtures[0].id)).json();assert.equal(votedSeed.total,2);
 const comparisons=await (await mf.dispatchFetch('https://feed.example/api/comparisons')).json();
 assert.deepEqual(comparisons.map(row=>row.id),[...fixtures.map(row=>row.id),...memberIds]);
 assert.deepEqual(comparisons[0],votedSeed);
 assert.deepEqual(votedSeed.counts,[0,0,2,0,0]);
 assert.equal(votedSeed.myVote,null);
 assert.doesNotMatch(JSON.stringify(comparisons),/owner_id|is_seed|seed_metadata|original_key|originalVotes|neutralVotes|proposedVotes|response_ms|medianMs/);

 async function feed(seen=[],recent=[]){
  const response=await mf.dispatchFetch('https://feed.example/api/feed?'+new URLSearchParams({seen:seen.join(','),recent:recent.join(',')}));
  assert.equal(response.status,200);const data=await response.json();assert.ok(data.length<=20);
  assert.ok(data.every(row=>!('is_seed' in row)&&!('seed_metadata' in row)),'Seed metadata remains internal');
  return data;
 }
 let page=await feed([],['member-new']);
 for(const row of page)assert.deepEqual(row,comparisons.find(item=>item.id===row.id));
 assert.deepEqual(page.slice(0,2).map(r=>r.id),['member-new','member-extended']);
 assert.equal(page.length,20);assert.ok(page.slice(2).every(r=>r.id.startsWith('launch-')));
 assert.equal((await feed(['member-new'],['member-extended']))[0].id,'member-extended');
 for(const [id,extra,total] of [['retired-member',{status:'retired'},0],['removed-member',{moderation_status:'removed'},0],['completed-member',{},100]])await insert(id,'New glasses',false,total,100,extra);
 page=await feed();assert.ok(page.every(r=>!['retired-member','removed-member','completed-member'].includes(r.id)));
 for(let i=0;i<19;i++){const id='member-extra-'+i;memberIds.add(id);await insert(id,'New glasses',false);}
 page=await feed();assert.equal(page.length,20);assert.ok(page.every(row=>memberIds.has(row.id)),'Full member page has no seeds');
 const seen=[];
 for(let i=0;i<memberIds.size+fixtures.length;i++){
  page=await feed(seen,seen.slice(-3));const next=page[0];assert.ok(next);assert.ok(!seen.includes(next.id));
  assert.equal(memberIds.has(next.id),i<memberIds.size,'All eligible members precede all seeds');seen.push(next.id);
 }
 assert.equal(seen.length,131);assert.deepEqual(await feed(seen,seen.slice(-3)),[]);
 // Reaching the limit removes a seed from feed selection, not from public retrieval/results.
 const completedSeed=fixtures[1].id;
 await db.prepare("UPDATE comparisons SET baseline='[0,99,0]' WHERE id=?").bind(completedSeed).run();
 await db.prepare('INSERT INTO votes(user_id,comparison_id,rating) VALUES(?,?,1)').bind('owner-member-new',completedSeed).run();
 const completedResponse=await mf.dispatchFetch('https://feed.example/api/comparisons/'+completedSeed);assert.equal(completedResponse.status,200);
 const completed=await completedResponse.json();assert.equal(completed.total,100);assert.equal(completed.inFeed,false);assert.equal(completed.status,'live');
 assert.ok(!(await feed()).some(r=>r.id===completedSeed));
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM completion_emails WHERE comparison_id=?').bind(completedSeed).first()).n,0);
 assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM votes').first()).n,3);
 assert.deepEqual((await db.prepare('PRAGMA foreign_key_check').all()).results,[]);
 console.log('Feed HTTP passed: real D1 seed flags, member-first pagination, extended members, seed fallback, private metadata, exclusions, voted-on seeds, threshold exit without retirement/email, and 131 unique changes to exhaustion.');
} finally {await mf.dispose();}
