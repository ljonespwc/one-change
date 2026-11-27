import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {contact} from '../worker/contact.ts';

function fixture() {
  const sqlite=new DatabaseSync(':memory:');
  const initial=readFileSync(new URL('../migrations/0001_initial.sql',import.meta.url),'utf8');
  sqlite.exec(initial.match(/CREATE TABLE rateLimit[^;]+;/)[0]);
  const DB={prepare(sql){let values=[];return {bind(...args){values=args;return this;},async first(){return sqlite.prepare(sql).get(...values)||null;}};}};
  const sent=[];
  const sender={async send(mail){sent.push(mail);return {messageId:'test-message'};}};
  const env={DB,AUTH_SECRET:'contact-test-secret',EMAIL:sender,EMAIL_ENABLED:'true',LOCAL_EMAIL:'true'};
  const input={name:'Alex & Taylor',email:'alex@example.com',message:'A useful idea.\n<script>Do not render me</script>'};
  const request=(body=input,headers={},url='https://onechange.me/api/contact',method='POST')=>new Request(url,{method,headers:{origin:new URL(url).origin,'content-type':'application/json','cf-connecting-ip':'192.0.2.1',...headers},...(method==='POST'?{body:typeof body==='string'?body:JSON.stringify(body)}:{})});
  return {sqlite,env,sender,sent,input,request};
}

test('contact delivers only to Lance, supports Reply, escapes HTML and preserves plain text',async()=>{
  const f=fixture();try {
    const response=await contact(f.request({...f.input,to:'attacker@example.com',from:'attacker@example.com'}),f.env);
    assert.equal(response.status,200);assert.deepEqual(await response.json(),{ok:true});assert.equal(f.sent.length,1);
    const mail=f.sent[0];assert.equal(mail.to,'lancecj@gmail.com');assert.equal(mail.from.email,'hello@onechange.me');
    assert.deepEqual(mail.replyTo,{name:f.input.name,email:f.input.email});assert.ok(mail.text.includes(f.input.message));
    assert.ok(mail.html.includes('Alex &amp; Taylor'));assert.ok(mail.html.includes('&lt;script&gt;'));assert.ok(!mail.html.includes('<script>'));
    assert.equal(response.headers.get('cache-control'),'no-store');
  } finally {f.sqlite.close();}
});

test('contact rejects cross-origin, malformed, wrong-method and non-JSON requests without sending',async()=>{
  const f=fixture();try {
    for(const [request,status] of [[f.request(f.input,{origin:'https://elsewhere.example'}),403],[f.request('{'),400],[f.request(null),400],[f.request([]),400],[f.request(f.input,{},undefined,'GET'),405],[f.request(f.input,{'content-type':'text/plain'}),415],[f.request(f.input,{'content-type':'x-application/json-evil'}),415]]) {
      assert.equal((await contact(request,f.env)).status,status);
    }
    assert.equal(f.sent.length,0);assert.equal(f.sqlite.prepare('SELECT count(*) n FROM rateLimit').get().n,0);
  } finally {f.sqlite.close();}
});

test('contact rejects missing fields, limits and header injection; honeypot sends nothing',async()=>{
  const f=fixture();try {
    for(const bad of [{name:' '},{name:'x'.repeat(81)},{name:'Alex\r\nBcc:other@example.com'},{email:'alex@example.com\r\nBcc:other@example.com'},{email:'one@example.com,two@example.com'},{email:'bad'},{message:' '},{message:'x'.repeat(4001)},{message:'\u0000'}]) assert.equal((await contact(f.request({...f.input,...bad}),f.env)).status,400);
    assert.equal((await contact(f.request({...f.input,website:'spam.example'}),f.env)).status,200);
    assert.equal(f.sent.length,0);
  } finally {f.sqlite.close();}
});

test('contact bounds streamed bodies even without content-length',async()=>{
  const f=fixture();try {
    assert.equal((await contact(f.request('x'.repeat(17_000)),f.env)).status,413);
    assert.equal((await contact(f.request(f.input,{'content-length':'17000'}),f.env)).status,413);
    assert.equal(f.sent.length,0);
  } finally {f.sqlite.close();}
});

test('contact preserves email isolation: local sends require the explicit contact binding',async()=>{
  const f=fixture();try {
    const local=()=>f.request(f.input,{},'http://127.0.0.1:3436/api/contact');
    assert.equal((await contact(local(),f.env)).status,503);assert.equal(f.sent.length,0);
    assert.equal((await contact(local(),{...f.env,CONTACT_EMAIL:f.sender})).status,200);assert.equal(f.sent.length,1);
    assert.equal((await contact(f.request(),{...f.env,EMAIL_ENABLED:'false',CONTACT_EMAIL:f.sender})).status,503);
  } finally {f.sqlite.close();}
});

test('contact reports provider failure and allows a retained-message retry',async()=>{
  const f=fixture();try {
    const failed=await contact(f.request(),{...f.env,EMAIL:{async send(){throw Error('private provider detail');}}});
    assert.equal(failed.status,502);assert.ok(!(await failed.text()).includes('private provider detail'));
    assert.equal((await contact(f.request(),f.env)).status,200);assert.equal(f.sent.length,1);
  } finally {f.sqlite.close();}
});

test('contact limits concurrent sends per visitor and resets after the window',async()=>{
  const f=fixture();try {
    const responses=await Promise.all(Array.from({length:8},()=>contact(f.request(),f.env)));
    assert.equal(responses.filter(r=>r.status===200).length,3);assert.equal(f.sent.length,3);
    assert.equal(responses.filter(r=>r.status===429).length,5);assert.equal(responses.find(r=>r.status===429).headers.get('retry-after'),'900');
    assert.ok(!f.sqlite.prepare('SELECT key FROM rateLimit WHERE key LIKE ?').get('contact:ip:%').key.includes('192.0.2.1'));
    f.sqlite.prepare("UPDATE rateLimit SET lastRequest=? WHERE key LIKE 'contact:ip:%'").run(Date.now()-16*60_000);
    assert.equal((await contact(f.request(),f.env)).status,200);
  } finally {f.sqlite.close();}
});

test('contact daily budget is separate from authentication and bounds different visitors',async()=>{
  const f=fixture();try {
    f.sqlite.prepare('INSERT INTO rateLimit VALUES(?,?,?,?)').run('daily','contact:daily',59,Date.now());
    assert.equal((await contact(f.request(),f.env)).status,200);
    const blocked=await contact(f.request(f.input,{'cf-connecting-ip':'192.0.2.2'}),f.env);
    assert.equal(blocked.status,429);assert.equal(blocked.headers.get('retry-after'),'86400');assert.equal(f.sent.length,1);
    f.sqlite.prepare("UPDATE rateLimit SET lastRequest=? WHERE key='contact:daily'").run(Date.now()-25*60*60_000);
    assert.equal((await contact(f.request(f.input,{'cf-connecting-ip':'192.0.2.2'}),f.env)).status,200);
  } finally {f.sqlite.close();}
});
