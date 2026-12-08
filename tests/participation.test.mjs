import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const migration=n=>readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8');
function setup(after=true) {
 const db=new DatabaseSync(':memory:');
 for(const n of ['0001_initial.sql','0002_creator.sql','0003_email_change.sql','0004_notice_copy.sql']) db.exec(migration(n));
 db.exec("INSERT INTO user VALUES('new','New','new@example.com',1,NULL,0,0),('existing','Existing','existing@example.com',1,NULL,0,0),('unverified','Unverified','unverified@example.com',0,NULL,0,0)");
 db.exec("INSERT INTO profiles VALUES('new','Woman','25–34','Canada'),('existing','Man','25–34','Canada'),('unverified','Woman','25–34','Canada')");
 for(let i=0;i<110;i++) db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,created_at) VALUES(?,'Other','Hair','Question','','[0,0,0,0,0]',?,CURRENT_TIMESTAMP)").run('sample-'+i,i+4);
 db.exec("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,created_at) VALUES('existing-look','Existing','Hair','Question','','[0,0,0,0,0]',114,'existing',CURRENT_TIMESTAMP)");
 if(after)db.exec(migration('0005_participation.sql'));
 return db;
}
function vote(db,i,user='new',rating=0) {db.prepare('INSERT INTO votes(user_id,comparison_id,rating) VALUES(?,?,?) ON CONFLICT(user_id,comparison_id) DO UPDATE SET rating=excluded.rating').run(user,'sample-'+i,rating);}
function publish(db,id) {db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,owner_id,created_at) SELECT ?,'New','Hair','Question','','[0,0,0,0,0]',MAX(position)+1,'new',CURRENT_TIMESTAMP FROM comparisons").run(id);}
test('ten distinct saved votes unlock; editing and reports add no progress; existing creators keep access',()=>{
 const db=setup();assert.ok(db.prepare("SELECT unlocked_at FROM participation WHERE user_id='existing'").get().unlocked_at);
 for(let i=0;i<9;i++)vote(db,i);
 vote(db,0,'new',2);
 db.exec("INSERT INTO reports(id,comparison_id,user_id,reason) VALUES('report','sample-9','new','Other')");
 assert.equal(db.prepare("SELECT COUNT(*) n FROM qualifying_votes WHERE user_id='new'").get().n,9);
 assert.throws(()=>publish(db,'locked'),/creation_locked/);
 assert.equal(db.prepare("SELECT COUNT(*) n FROM comparisons WHERE id='locked'").get().n,0);
 vote(db,9);assert.ok(db.prepare("SELECT unlocked_at FROM participation WHERE user_id='new'").get().unlocked_at);
 publish(db,'first');assert.equal(db.prepare("SELECT feed_limit FROM comparisons WHERE id='first'").get().feed_limit,110);
 assert.equal(db.prepare("SELECT spent_votes FROM participation WHERE user_id='new'").get().spent_votes,10);
 assert.throws(()=>db.exec("UPDATE comparisons SET feed_limit=120 WHERE id='first'"),/extension_unavailable/);
 db.close();
});
test('earlier votes backfill, unverified accounts cannot earn access, and credit follows account rather than address',()=>{
 const db=setup(false);for(let i=0;i<10;i++){vote(db,i);vote(db,i,'unverified');}
 db.exec(migration('0005_participation.sql'));
 assert.ok(db.prepare("SELECT unlocked_at FROM participation WHERE user_id='new'").get().unlocked_at);
 assert.equal(db.prepare("SELECT unlocked_at FROM participation WHERE user_id='unverified'").get().unlocked_at,null);
 publish(db,'first');
 const now=Date.now();db.prepare('INSERT INTO verification VALUES(?,?,?,?,?,?)').run('change','one-change-email:new',JSON.stringify({oldEmail:'new@example.com',newEmail:'changed@example.com'}),new Date(now+600000).toISOString(),new Date(now).toISOString(),new Date(now).toISOString());
 db.exec("UPDATE user SET email='changed@example.com' WHERE id='new'");
 assert.equal(db.prepare("SELECT spent_votes FROM participation WHERE user_id='new'").get().spent_votes,10);db.close();
});
test('extension credit is consumed once, caps at 200, and cannot be reused on replacement',()=>{
 const db=setup();for(let i=0;i<10;i++)vote(db,i);publish(db,'first');
 for(let i=10;i<20;i++)vote(db,i);
 const claim=()=>db.exec("UPDATE comparisons SET feed_limit=feed_limit+10 WHERE id='first'");
 claim();assert.throws(claim,/extension_unavailable/);
 for(let i=20;i<100;i++)vote(db,i);
 for(let i=0;i<8;i++)claim();
 assert.equal(db.prepare("SELECT feed_limit FROM comparisons WHERE id='first'").get().feed_limit,200);
 assert.equal(db.prepare("SELECT spent_votes FROM participation WHERE user_id='new'").get().spent_votes,100);
 assert.throws(claim);
 db.exec("UPDATE comparisons SET status='retired' WHERE id='first'");publish(db,'replacement');
 assert.equal(db.prepare("SELECT feed_limit FROM comparisons WHERE id='replacement'").get().feed_limit,100);
 assert.throws(()=>db.exec("UPDATE comparisons SET feed_limit=110 WHERE id='replacement'"),/extension_unavailable/);db.close();
});
test('feed cap does not close direct voting; failed publication rolls back its extension spending',()=>{
 const db=setup();for(let i=0;i<10;i++)vote(db,i);
 db.exec('BEGIN');publish(db,'first');db.exec('ROLLBACK');
 assert.equal(db.prepare("SELECT spent_votes FROM participation WHERE user_id='new'").get().spent_votes,0);
 publish(db,'first');
 db.exec("UPDATE comparisons SET baseline='[0,0,200,0,0]' WHERE id='first'");
 db.exec("INSERT INTO votes(user_id,comparison_id,rating) VALUES('existing','first',0)");
 assert.equal(db.prepare("SELECT COUNT(*) n FROM votes WHERE comparison_id='first'").get().n,1);
 assert.equal(db.prepare("SELECT status FROM comparisons WHERE id='first'").get().status,'live');db.close();
});

// Current schema: keep the historical migration tests above and exercise the
// upgrade with genuine earned/spent records, plus automatic five-vote rewards.
import {readdirSync} from 'node:fs';
function automaticFixture(upgrade=true) {
 const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');
 for(const n of readdirSync(new URL('../migrations/',import.meta.url)).filter(n=>/^\d+.*\.sql$/.test(n)&&!n.startsWith('0027')).sort())db.exec(migration(n));
 db.exec("INSERT INTO user VALUES('new','New','new@example.com',1,NULL,0,0),('other','Other','other@example.com',1,NULL,0,0)");
 db.exec("INSERT INTO profiles(user_id,gender,age_range,country,personal_style) SELECT id,'Prefer not to say','35–44','','Prefer not to say' FROM user");
 for(let i=0;i<120;i++)db.prepare("INSERT INTO comparisons(id,name,change,description,image,baseline,position,created_at) VALUES(?,'Other','Hair','Question','','[0,0,0,0,0]',?,CURRENT_TIMESTAMP)").run('sample-'+i,i+1000);
 if(upgrade)db.exec(migration('0027_automatic_opinion_targets.sql'));
 return db;
}
const target=(db,id='first')=>db.prepare('SELECT feed_limit FROM comparisons WHERE id=?').get(id).feed_limit;
const spent=db=>db.prepare("SELECT spent_votes FROM participation WHERE user_id='new'").get().spent_votes;

test('upgrade preserves data, claimed rewards and partial progress while applying banked fives',()=>{
 const db=automaticFixture(false);for(let i=0;i<10;i++)vote(db,i);publish(db,'first');
 for(let i=10;i<20;i++)vote(db,i);
 db.exec("UPDATE comparisons SET feed_limit=120,original_key='keep-original',edited_key='keep-edited',framing='{\"ratio\":1}' WHERE id='first'");
 for(let i=20;i<27;i++)vote(db,i);
 db.exec("INSERT INTO reports(id,comparison_id,user_id,reason) VALUES('keep-report','sample-0','other','Other')");
 const tables=['user','profiles','votes','reports','session','completion_emails'];
 const before=Object.fromEntries(tables.map(t=>[t,db.prepare('SELECT * FROM '+t).all()]));
 const photo=db.prepare("SELECT original_key,edited_key,framing,status FROM comparisons WHERE id='first'").get();
 db.exec(migration('0027_automatic_opinion_targets.sql'));
 assert.equal(target(db),125);assert.equal(spent(db),25);
 for(const t of tables)assert.deepEqual(db.prepare('SELECT * FROM '+t).all(),before[t]);
 assert.deepEqual(db.prepare("SELECT original_key,edited_key,framing,status FROM comparisons WHERE id='first'").get(),photo);
 assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 vote(db,27);vote(db,28);assert.equal(target(db),125);vote(db,29);assert.equal(target(db),130);
 db.close();
});
test('fifth distinct opinion raises target atomically; edits, retries and rolled-back votes do not',()=>{
 const db=automaticFixture();for(let i=0;i<10;i++)vote(db,i);publish(db,'first');
 assert.equal(target(db),110);assert.equal(spent(db),10);
 for(let i=10;i<14;i++){vote(db,i);assert.equal(target(db),110);}
 vote(db,14);assert.equal(target(db),115);assert.equal(spent(db),15);
 vote(db,14,'new',2);assert.equal(target(db),115);assert.equal(spent(db),15);
 assert.throws(()=>db.exec("UPDATE comparisons SET feed_limit=120 WHERE id='first'"),/extension_unavailable/);
 db.exec('BEGIN');for(let i=15;i<20;i++)vote(db,i);assert.equal(target(db),120);db.exec('ROLLBACK');
 assert.equal(target(db),115);assert.equal(spent(db),15);
 assert.equal(db.prepare("SELECT COUNT(*) n FROM qualifying_votes WHERE user_id='new'").get().n,15);
 db.close();
});
test('200 target caps automatic spending; banked opinions survive closing and apply once to a replacement',()=>{
 const db=automaticFixture();for(let i=0;i<10;i++)vote(db,i);publish(db,'first');
 for(let i=10;i<107;i++)vote(db,i);
 assert.equal(target(db),200);assert.equal(spent(db),100);
 db.exec("UPDATE comparisons SET status='retired' WHERE id='first'");
 vote(db,107);assert.equal(target(db),200);assert.equal(spent(db),100);
 db.exec('BEGIN');publish(db,'rolled-back');assert.equal(target(db,'rolled-back'),105);db.exec('ROLLBACK');
 assert.equal(spent(db),100);
 publish(db,'replacement');assert.equal(target(db,'replacement'),105);assert.equal(spent(db),105);
 vote(db,108);assert.equal(target(db,'replacement'),105);vote(db,109);assert.equal(target(db,'replacement'),110);
 assert.equal(target(db),200);assert.equal(spent(db),110);db.close();
});
test('removed changes do not consume rewards; restoring applies banked progress',()=>{
 const db=automaticFixture();for(let i=0;i<10;i++)vote(db,i);publish(db,'first');
 db.exec("UPDATE comparisons SET moderation_status='removed' WHERE id='first'");
 for(let i=10;i<17;i++)vote(db,i);
 assert.equal(target(db),110);assert.equal(spent(db),10);
 assert.throws(()=>db.exec("UPDATE comparisons SET feed_limit=115 WHERE id='first'"),/extension_unavailable/);
 db.exec("UPDATE comparisons SET moderation_status='visible' WHERE id='first'");
 assert.equal(target(db),115);assert.equal(spent(db),15);db.close();
});
