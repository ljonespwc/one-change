import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {flushCompletionEmails,completionPreference,unsubscribeCompletion,completionEmailHistory} from '../worker/completionEmails.ts';
import {renderCompletionEmail} from '../worker/completionEmailTemplate.ts';
function fixture({beforeMigration}={}) {
 const sqlite=new DatabaseSync(':memory:');sqlite.exec('PRAGMA foreign_keys=ON');
 for(const name of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)&&!n.startsWith('0022')&&!n.startsWith('0027')).sort())sqlite.exec(readFileSync(new URL('../migrations/'+name,import.meta.url),'utf8'));
 sqlite.exec("INSERT INTO user VALUES('owner','Owner','owner@example.com',1,NULL,0,0),('voter','Voter','voter@example.com',1,NULL,0,0),('other','Other','other@example.com',1,NULL,0,0)");
 const DB={prepare(sql){let values=[];return {bind(...args){values=args;return this;},async first(){return sqlite.prepare(sql).get(...values)||null;},async all(){return {results:sqlite.prepare(sql).all(...values)};},_run(){return {meta:sqlite.prepare(sql).run(...values)};},async run(){return this._run();}};},async batch(items){sqlite.exec('BEGIN');try{const result=items.map(s=>s._run());sqlite.exec('COMMIT');return result;}catch(e){sqlite.exec('ROLLBACK');throw e;}}};
 // Historical mail fixtures bypass publication-only limits, covered by creator/billing suites.
 sqlite.exec("INSERT INTO participation(user_id,unlocked_at) VALUES('owner',CURRENT_TIMESTAMP),('voter',CURRENT_TIMESTAMP),('other',CURRENT_TIMESTAMP); DROP INDEX IF EXISTS one_live_free_comparison; DROP INDEX IF EXISTS one_live_comparison; DROP TRIGGER comparison_publication_limit;");
 sqlite.exec("INSERT INTO profiles(user_id,gender,age_range,country,personal_style) SELECT id,'Prefer not to say','35–44','','Mostly understated' FROM user");
 let position=100;
 const add=(id,target=100,owner='owner',total=0)=>{sqlite.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,status,created_at) VALUES(?,'Person','Hair',?,'/images/maya-pair.png',?,?,?,'live',CURRENT_TIMESTAMP)").run(id,'Question '+id,JSON.stringify([0,0,total,0,0]),++position,owner);sqlite.prepare('UPDATE comparisons SET feed_limit=? WHERE id=?').run(target,id);};
 beforeMigration?.({sqlite,add});
 sqlite.exec(readFileSync(new URL('../migrations/0022_completion_emails.sql',import.meta.url),'utf8'));
 // Apply the target-column migration after its completion-email dependency.
 sqlite.exec(readFileSync(new URL('../migrations/0027_automatic_opinion_targets.sql',import.meta.url),'utf8'));
 sqlite.exec('DROP TRIGGER extension_guard');
 const sent=[],env={DB,APP_ORIGIN:'https://onechange.me',EMAIL_ENABLED:'true',COMPLETION_EMAIL_ENABLED:'true',EMAIL_FROM:'hello@onechange.me',EMAIL:{async send(message){sent.push(message);return {messageId:'provider-'+sent.length};}}};
 const finish=(id,target=100,owner='owner')=>{add(id,target,owner,target-1);sqlite.prepare('INSERT INTO votes(user_id,comparison_id,rating) VALUES(?,?,1)').run(owner==='voter'?'other':'voter',id);};
 const row=id=>sqlite.prepare('SELECT * FROM completion_emails WHERE comparison_id=?').get(id);
 return {sqlite,DB,env,sent,add,finish,row};
}
test('migration preserves existing data and suppresses historical completion mail',async()=>{
 const f=fixture({beforeMigration:({add})=>add('old',100,'owner',100)});
 assert.equal(f.row('old').last_error,'completed_before_email_launch');
 await flushCompletionEmails(f.env);assert.equal(f.sent.length,0);
 assert.equal(f.sqlite.prepare("SELECT baseline FROM comparisons WHERE id='old'").get().baseline,'[0,0,100,0,0]');f.sqlite.close();
});
test('qualifying votes queue once at the actual 100/120/200 target; edits and extensions do not repeat',async()=>{
 const f=fixture();
 for(const target of [100,120,200]) {
  const id='target-'+target;f.add(id,target,'owner',target-2);
  f.sqlite.prepare('INSERT INTO votes(user_id,comparison_id,rating) VALUES(?,?,0)').run('voter',id);assert.equal(f.row(id),undefined);
  f.sqlite.prepare('INSERT INTO votes(user_id,comparison_id,rating) VALUES(?,?,0)').run('other',id);assert.equal(f.row(id).opinion_target,target);
  assert.throws(()=>f.sqlite.prepare('UPDATE votes SET rating=1 WHERE comparison_id=?').run(id),/preference_locked/);
 }
 for(let n=0;n<3;n++)await flushCompletionEmails(f.env);
 assert.equal(f.sent.length,3);assert.match(f.sent[0].text,/I’m Lance/);assert.match(f.sent[1].text,/coming back/);assert.match(f.sent[2].text,/continuing to bring/);
 assert.ok(f.sent.slice(1).every(m=>!m.text.includes('share it on the site')));
 assert.ok(f.sent.every(m=>m.from.name==='Lance at OneChange'&&m.replyTo.email==='lancecj@gmail.com'));
 f.sqlite.prepare("UPDATE comparisons SET feed_limit=200,baseline='[0,0,300,0,0]' WHERE id='target-100'").run();
 await flushCompletionEmails(f.env);assert.equal(f.sent.length,3);
 f.finish('fourth');await flushCompletionEmails(f.env);assert.equal(f.row('fourth').sequence,4);assert.match(f.sent[3].text,/continuing to bring/);
 assert.deepEqual(f.sqlite.prepare('PRAGMA foreign_key_check').all(),[]);f.sqlite.close();
});
test('overlapping scheduled runs cannot double-send or duplicate a first note',async()=>{
 const f=fixture();f.finish('one');f.finish('two');
 await Promise.all([flushCompletionEmails(f.env),flushCompletionEmails(f.env),flushCompletionEmails(f.env)]);
 await flushCompletionEmails(f.env);
 assert.equal(f.sent.length,2);assert.deepEqual([f.row('one').sequence,f.row('two').sequence],[1,2]);
 assert.equal(f.sent.filter(m=>m.text.includes('I’m Lance')).length,1);f.sqlite.close();
});
test('background catch-up needs no owner visit; completed changes still send after closing, removed ones do not',async()=>{
 const f=fixture();f.add('offline',120,'owner',120);f.finish('closed');f.finish('removed');
 f.sqlite.prepare("UPDATE comparisons SET status='retired' WHERE id='closed'").run();f.sqlite.prepare("UPDATE comparisons SET moderation_status='removed' WHERE id='removed'").run();
 await flushCompletionEmails(f.env);await flushCompletionEmails(f.env);assert.equal(f.row('offline').status,'sent');assert.equal(f.row('closed').status,'sent');assert.equal(f.row('removed').status,'skipped');assert.equal(f.sent.length,2);assert.ok(f.sent.some(m=>m.text.includes('/your-comparisons/closed')));f.sqlite.close();
});
test('preferences skip pending work, persist across address changes, and do not backfill on re-enable',async()=>{
 const f=fixture(),user={id:'owner',emailVerified:true};f.finish('off');
 const req=value=>new Request('https://onechange.me/api/account/completion-emails',{method:'PUT',body:JSON.stringify({enabled:value})});
 await completionPreference(req(false),f.env,user);await flushCompletionEmails(f.env);assert.equal(f.sent.length,0);assert.equal(f.row('off').last_error,'opted_out');
 f.sqlite.exec("INSERT INTO verification(id,identifier,value,expiresAt,createdAt,updatedAt) VALUES('mail-change','one-change-email:owner','{\"oldEmail\":\"owner@example.com\",\"newEmail\":\"changed@example.com\"}',strftime('%Y-%m-%dT%H:%M:%fZ','now','+10 minutes'),0,0)");
 f.sqlite.prepare("UPDATE user SET email='changed@example.com' WHERE id='owner'").run();
 assert.equal((await (await completionPreference(new Request('https://onechange.me/api/account/completion-emails'),f.env,user)).json()).enabled,false);
 await completionPreference(req(true),f.env,user);await flushCompletionEmails(f.env);assert.equal(f.sent.length,0);
 f.finish('on');await flushCompletionEmails(f.env);assert.equal(f.sent[0].to,'changed@example.com');assert.equal(f.row('on').sequence,1);
 assert.equal((await completionPreference(req('false'),f.env,user)).status,400);assert.equal((await completionPreference(req(false),f.env,null)).status,401);f.sqlite.close();
});
test('unsubscribe GET is inert; confirmed same-origin POST opts out without revealing account or results',async()=>{
 const f=fixture();f.finish('one');await flushCompletionEmails(f.env);
 const token=f.sqlite.prepare("SELECT unsubscribe_token FROM completion_email_preferences WHERE user_id='owner'").get().unsubscribe_token;
 const url='https://onechange.me/email-preferences/'+token;
 assert.equal((await unsubscribeCompletion(new Request(url),f.env,token)).status,200);
 assert.equal(f.sqlite.prepare('SELECT enabled FROM completion_email_preferences').get().enabled,1);
 assert.equal((await unsubscribeCompletion(new Request(url,{method:'POST',headers:{origin:'https://evil.example'}}),f.env,token)).status,403);
 const response=await unsubscribeCompletion(new Request(url,{method:'POST',headers:{origin:'https://onechange.me'}}),f.env,token);
 assert.equal(response.status,200);assert.doesNotMatch(await response.text(),/owner@example|Question one/);assert.equal(f.sqlite.prepare('SELECT enabled FROM completion_email_preferences').get().enabled,0);
 assert.equal((await unsubscribeCompletion(new Request(url),f.env,'f'.repeat(64))).status,404);f.sqlite.close();
});
test('known pre-acceptance throttling retries with backoff and is bounded',async()=>{
 const f=fixture();f.finish('retry');let calls=0;
 f.env.EMAIL.send=async()=>{calls++;throw Object.assign(new Error('Throttled'),{code:'E_RATE_LIMIT_EXCEEDED'});};
 await flushCompletionEmails(f.env);assert.equal(f.row('retry').status,'pending');assert.equal(f.row('retry').attempts,1);
 await flushCompletionEmails(f.env);assert.equal(calls,1);
 for(let i=0;i<4;i++){f.sqlite.prepare("UPDATE completion_emails SET next_attempt_at=datetime('now','-1 minute')").run();await flushCompletionEmails(f.env);}
 assert.equal(calls,5);assert.equal(f.row('retry').status,'failed');f.sqlite.close();
});
test('ambiguous send errors and interrupted receipts are held, never automatically resent',async()=>{
 const f=fixture();f.finish('unknown');let calls=0;
 f.env.EMAIL.send=async()=>{calls++;throw new Error('Connection lost after request');};
 await flushCompletionEmails(f.env);assert.equal(f.row('unknown').status,'uncertain');await flushCompletionEmails(f.env);assert.equal(calls,1);
 f.finish('later');f.env.EMAIL.send=async message=>{f.sent.push(message);return{messageId:'receipt'};};await flushCompletionEmails(f.env);assert.equal(f.row('later').sequence,2);
 f.finish('interrupted');f.sqlite.prepare("UPDATE completion_emails SET status='sending',sequence=3,claimed_at=datetime('now','-20 minutes') WHERE comparison_id='interrupted'").run();
 await flushCompletionEmails(f.env);assert.equal(f.row('interrupted').status,'uncertain');assert.equal(f.sent.length,1);f.sqlite.close();
});
test('a receipt write failure after provider acceptance never queues the same message again',async()=>{
 const f=fixture();f.finish('receipt-failure');let calls=0;
 f.env.EMAIL.send=async()=>{calls++;return{messageId:'accepted-receipt'};};
 const prepare=f.DB.prepare.bind(f.DB);
 f.DB.prepare=sql=>{
  const statement=prepare(sql);
  if(sql.startsWith("UPDATE completion_emails SET status='sent'"))statement.run=async()=>{throw new Error('Receipt write failed');};
  return statement;
 };
 await assert.rejects(flushCompletionEmails(f.env),/Receipt write failed/);
 assert.equal(f.row('receipt-failure').status,'sending');
 f.DB.prepare=prepare;await flushCompletionEmails(f.env);assert.equal(calls,1);
 f.sqlite.prepare("UPDATE completion_emails SET claimed_at=datetime('now','-20 minutes') WHERE comparison_id='receipt-failure'").run();
 await flushCompletionEmails(f.env);assert.equal(f.row('receipt-failure').status,'uncertain');assert.equal(calls,1);f.sqlite.close();
});
test('permanent rejection stops retries and does not count as a delivered first note',async()=>{
 const f=fixture();f.finish('blocked');f.env.EMAIL.send=async()=>{throw Object.assign(new Error('Suppressed'),{code:'E_RECIPIENT_SUPPRESSED'});};
 await flushCompletionEmails(f.env);assert.equal(f.row('blocked').status,'failed');
 f.finish('new');f.env.EMAIL.send=async m=>{f.sent.push(m);return{messageId:'ok'};};await flushCompletionEmails(f.env);assert.equal(f.row('new').sequence,1);f.sqlite.close();
});
test('unverified accounts and disabled hosted config cannot send; local mode never sends real mail',async()=>{
 const f=fixture();f.finish('safe');await flushCompletionEmails({...f.env,COMPLETION_EMAIL_ENABLED:'false'});assert.equal(f.sent.length,0);
 f.sqlite.prepare("UPDATE user SET emailVerified=0 WHERE id='owner'").run();await flushCompletionEmails(f.env);assert.equal(f.sent.length,0);
 f.sqlite.prepare("UPDATE user SET emailVerified=1 WHERE id='owner'").run();await flushCompletionEmails({...f.env,APP_ORIGIN:'http://localhost:3443',LOCAL_EMAIL:'true'});
 assert.equal(f.sent.length,0);assert.equal(f.row('safe').provider_message_id,'local:safe');
 const body=JSON.parse(f.sqlite.prepare("SELECT body FROM local_mail WHERE kind='completion'").get().body);assert.match(body.text,/http:\/\/localhost:3443\/your-comparisons\/safe/);f.sqlite.close();
});
test('approved templates escape content and link to the exact private change, never public results',()=>{
 for(const variant of [1,2,3]) {
  const m=renderCompletionEmail({variant,question:'<script>alert("x")</script> & hair',target:120,comparisonId:'change-123',origin:'https://onechange.me',unsubscribeToken:'a'.repeat(64)});
  assert.ok(m.html.includes('href="https://onechange.me/your-comparisons/change-123"'));assert.ok(m.text.includes('https://onechange.me/your-comparisons/change-123'));
  assert.doesNotMatch(m.html,/<script>/);assert.match(m.html,/&lt;script&gt;/);assert.match(m.text,/120 opinions/);assert.doesNotMatch(m.subject,/Preview/);
 }
});
test('admin history shows per-account counts, versions, recipient, time, failure and skipped status',async()=>{
 const f=fixture();f.finish('logged');await flushCompletionEmails(f.env);
 const result=await(await completionEmailHistory(f.env,new URL('https://onechange.me/api/admin/completion-emails?email=owner%40example.com'))).json();
 assert.equal(result.counts.sent,1);assert.equal(result.rows[0].accountSent,1);assert.equal(result.rows[0].sequence,1);assert.ok(result.rows[0].sentAt);assert.equal(result.rows[0].messageId,'provider-1');
 assert.equal((await completionEmailHistory(f.env,new URL('https://onechange.me/api/admin/completion-emails?offset=-1'))).status,400);f.sqlite.close();
});

test('unowned launch seeds send no completion emails and do not consume a member first-email sequence',async()=>{
 const f=fixture();
 try {
  f.add('seed-at-target',100,null,99);
  f.add('seed-catchup',100,null,100);
  f.sqlite.prepare("UPDATE comparisons SET is_seed=1 WHERE id IN ('seed-at-target','seed-catchup')").run();
  f.sqlite.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('voter','seed-at-target',1)").run();
  assert.equal(f.row('seed-at-target'),undefined,'Vote trigger must not queue an unowned seed');
  await flushCompletionEmails(f.env);
  assert.equal(f.row('seed-at-target'),undefined);
  assert.equal(f.row('seed-catchup'),undefined,'Scheduled catch-up must not queue an unowned seed');
  assert.equal(f.sent.length,0);
  f.finish('real-member-first');await flushCompletionEmails(f.env);
  assert.equal(f.sent.length,1);assert.equal(f.sent[0].to,'owner@example.com');
  assert.equal(f.row('real-member-first').sequence,1);
  assert.match(f.sent[0].text,/I’m Lance/);
 } finally {f.sqlite.close();}
});

test('completion is queued at the five-opinion target of 115',()=>{
 const f=fixture();f.finish('five-opinion-target',115);
 assert.equal(f.row('five-opinion-target').opinion_target,115);
 assert.equal(f.row('five-opinion-target').status,'pending');f.sqlite.close();
});
