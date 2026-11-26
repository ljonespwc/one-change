import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {deliver,localMail,mailReady,renderEmail} from '../worker/email.ts';
test('hosted migrations have identical schema and no local accounts, photos or synthetic votes',()=>{
 const setup=dir=>{const d=new DatabaseSync(':memory:');for(const f of readdirSync(new URL('../'+dir+'/',import.meta.url)).filter(f=>/^\d+.*\.sql$/.test(f)).sort())d.exec(readFileSync(new URL('../'+dir+'/'+f,import.meta.url),'utf8'));return d;};
 const local=setup('migrations'),hosted=setup('release-migrations');
 const schema=d=>d.prepare("SELECT type,name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all();
 assert.deepEqual(schema(hosted),schema(local));
 for(const table of ['comparisons','user','votes','local_mail'])assert.equal(hosted.prepare('SELECT COUNT(*) AS n FROM '+table).get().n,0);
 assert.equal(local.prepare('SELECT COUNT(*) AS n FROM comparisons').get().n,11);
 local.close();hosted.close();
});
test('hosted email uses the app sender and never saves login codes or links in local mail',async()=>{
 const sent=[];const env={LOCAL_EMAIL:'true',EMAIL_ENABLED:'true',EMAIL_FROM:'hello@onechange.me',EMAIL:{async send(message){sent.push(message);}},DB:{prepare(){throw Error('Hosted credentials must not enter local_mail');}}};
 const req=new Request('https://onechange.me');
 assert.equal(localMail(req,env),false);assert.equal(mailReady(req,env),true);
 await deliver(req,env,'person@example.com','code','012345');
 await deliver(req,env,'person@example.com','link','https://onechange.me/api/auth/magic-link/verify?token=TEST');
 assert.equal(sent.length,2);assert.equal(sent[0].from.email,'hello@onechange.me');assert.match(sent[0].text,/012345/);assert.match(sent[1].text,/https:\/\/onechange.me/);
 await assert.rejects(()=>deliver(req,{...env,EMAIL_ENABLED:'false'},'person@example.com','code','123456'),/not configured/);
});
test('local delivery needs both the private flag and loopback hostname',()=>{
 assert.equal(localMail(new Request('http://localhost'),{LOCAL_EMAIL:'true'}),true);
 assert.equal(localMail(new Request('http://localhost'),{}),false);
 assert.equal(localMail(new Request('https://localhost.example.com'),{LOCAL_EMAIL:'true'}),false);
});

test('branded email keeps credentials in readable HTML and plain text, with escaped links',()=>{
 const origin='https://staging.example.com';
 const code=renderEmail('code','012345',origin);
 assert.match(code.text,/For a change, ask a human\./);
 assert.match(code.text,/012345/);assert.match(code.html,/>012345</);
 assert.match(code.html,/https:\/\/staging.example.com\/brand\/logo-email.png/);
 assert.match(code.html,/alt="OneChange — For a change, ask a human."/);
 const url=origin+'/api/auth/magic-link/verify?token=TEST&callbackURL=%2F';
 const link=renderEmail('link',url,origin);
 assert.ok(link.text.includes(url));assert.ok(link.html.includes('token=TEST&amp;callbackURL=%2F'));
 assert.match(link.html,/Sign in to OneChange/);
 const notice=renderEmail('notice','Your One Change sign-in email is now a&b@example.com. <keep safe>',origin);
 assert.match(notice.text,/Your OneChange/);assert.match(notice.html,/a&amp;b@example.com/);
 assert.ok(notice.html.includes('&lt;keep safe&gt;'));assert.ok(!notice.html.includes('<keep safe>'));
 assert.throws(()=>renderEmail('link','javascript:alert(1)',origin),/Invalid sign-in link/);
});
