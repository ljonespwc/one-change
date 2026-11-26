import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
function db() {
  const db=new DatabaseSync(':memory:');
  for(const name of ['0001_initial.sql','0002_creator.sql','0003_email_change.sql','0004_notice_copy.sql','0009_onechange_brand.sql']) db.exec(readFileSync(new URL('../migrations/'+name,import.meta.url),'utf8'));
  db.exec("INSERT INTO user VALUES ('owner','Owner','old@example.com',1,NULL,0,0),('taken','Taken','taken@example.com',1,NULL,0,0)"); return db;
}
function verification(db,id,value,expires=Date.now()+600000) { db.prepare('INSERT INTO verification VALUES (?,?,?,?,?,?)').run(id,id,value,new Date(expires).toISOString(),new Date().toISOString(),new Date().toISOString()); }
test('email changes require a fresh guard for this exact account and pair of addresses', () => {
  const data=db();
  const update=data.prepare("UPDATE user SET email=? WHERE id='owner'");
  assert.throws(()=>update.run('new@example.com'),/email_change_expired/);
  verification(data,'one-change-email:owner',JSON.stringify({oldEmail:'old@example.com',newEmail:'new@example.com'}),Date.now()-1000);
  assert.throws(()=>update.run('new@example.com'),/email_change_expired/);
  data.exec('DELETE FROM verification');
  verification(data,'one-change-email:owner',JSON.stringify({oldEmail:'old@example.com',newEmail:'new@example.com'}));
  assert.throws(()=>update.run('other@example.com'),/email_change_expired/);
  update.run('new@example.com');
  assert.throws(()=>update.run('old@example.com'),/email_change_expired/);
  assert.equal(data.prepare("SELECT id FROM user WHERE email='new@example.com'").get().id,'owner'); data.close();
});
test('changing email atomically invalidates outstanding credentials and notifies the old mailbox', () => {
  const data=db();
  verification(data,'one-change-email:owner',JSON.stringify({oldEmail:'old@example.com',newEmail:'new@example.com'}));
  for(const id of ['sign-in-otp-old@example.com','sign-in-otp-new@example.com','email-verification-otp-old@example.com','change-email-otp-owner:new@example.com','change-email-otp-owner:other@example.com']) verification(data,id,'hashed-value:0');
  verification(data,'magic-link:old',JSON.stringify({type:'magic-link',email:'old@example.com'}));
  verification(data,'magic-link:new',JSON.stringify({type:'magic-link',email:'new@example.com'}));
  verification(data,'sign-in-otp-taken@example.com','unrelated:0');
  data.exec("UPDATE user SET email='new@example.com' WHERE id='owner'");
  assert.deepEqual(data.prepare('SELECT identifier FROM verification').all().map(v=>v.identifier),['sign-in-otp-taken@example.com']);
  const notice=data.prepare('SELECT email,kind,body FROM local_mail').get();
  assert.equal(notice.email,'old@example.com'); assert.equal(notice.kind,'notice'); assert.match(notice.body,/new@example.com/);
  data.close();
});
