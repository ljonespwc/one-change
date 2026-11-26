import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:3436';
const email = `checks-${Date.now()}@example.com`;
function client() {
  const cookies = new Map();
  return async (path, body, method='POST', origin=base) => {
    const response = await fetch(base+path, { method:body === undefined ? 'GET' : method, redirect:'manual', headers:{origin,'content-type':'application/json',cookie:[...cookies].map(([k,v])=>`${k}=${v}`).join('; ')}, body:body === undefined ? undefined : JSON.stringify(body) });
    for (const line of response.headers.getSetCookie()) { const [key,...rest]=line.split(';')[0].split('='); cookies.set(key,rest.join('=')); }
    const text = await response.text(); let data; try {data=JSON.parse(text);} catch {data=text;}
    return {status:response.status,data,location:response.headers.get('location')};
  };
}
const guest=client(), voter=client(), secondDevice=client();
assert.equal((await guest('/api/comparisons/maya-fringe/vote',{rating:1})).status,401);
assert.equal((await guest('/api/comparisons/maya-fringe/vote',{rating:1},'POST','https://elsewhere.invalid')).status,403);
assert.equal((await guest('/api/comparisons/does-not-exist')).status,404);
assert.equal((await voter('/api/auth/email-otp/send-verification-otp',{email,type:'sign-in'})).status,200);
const mail=(await voter('/api/mail?email='+encodeURIComponent(email))).data;
assert.equal(mail.kind,'code');
assert.equal((await voter('/api/auth/sign-in/email-otp',{email,otp:'000000'})).status,400);
assert.equal((await voter('/api/auth/sign-in/email-otp',{email,otp:mail.body})).status,200);
assert.equal((await voter('/api/comparisons/maya-fringe/vote',{rating:1})).status,403);
assert.equal((await voter('/api/profile',{gender:'Prefer not to say',ageRange:'Prefer not to say',personalStyle:'Prefer not to say'},'PUT')).status,200);
const before=(await voter('/api/comparisons/maya-fringe')).data;
assert.equal(before.myVote,null);
assert.equal((await voter('/api/comparisons/maya-fringe/vote',{rating:3})).status,400);
await Promise.all([voter('/api/comparisons/maya-fringe/vote',{rating:1}),voter('/api/comparisons/maya-fringe/vote',{rating:-1})]);
const after=(await voter('/api/comparisons/maya-fringe/vote',{rating:0})).data;
assert.equal(after.total,before.total+1); assert.equal(after.myVote,0);
assert.equal((await secondDevice('/api/auth/sign-in/magic-link',{email,callbackURL:'/c/maya-fringe'})).status,200);
const linkMail=(await secondDevice('/api/mail?email='+encodeURIComponent(email))).data;
assert.equal(linkMail.kind,'link');
const delivered=new URL(linkMail.body);
assert.equal(delivered.origin,base);
assert.equal(delivered.pathname,'/api/auth/magic-link/verify');
const token=delivered.searchParams.get('token');
const legacy=await secondDevice('/auth/confirm'+delivered.search);
assert.equal(legacy.status,302);
assert.equal(new URL(legacy.location).pathname,'/api/auth/magic-link/verify');
const verified=await secondDevice(delivered.pathname+delivered.search);
assert.equal(verified.status,302);
assert.ok(verified.location.endsWith('/c/maya-fringe'));
const restored=(await secondDevice('/api/session')).data;
assert.equal(restored.profile.gender,'Prefer not to say');
assert.equal((await secondDevice('/api/comparisons/maya-fringe')).data.myVote,0);
const used=await client()('/api/auth/magic-link/verify?token='+encodeURIComponent(token)+'&callbackURL=%2F');
assert.ok(used.status !== 302 || used.location.includes('error'));
assert.equal((await guest('/api/comparisons/maya-fringe/report',{reason:'More than one change'})).status,200);
assert.equal((await guest('/api/comparisons/maya-fringe')).data.total,after.total);
console.log('Passed: direct magic links, old-link redirect, sign-in code + magic link, invalid code, profile gate, no automatic vote, exact URL, single-use link, second-session continuity, concurrent vote replacement, neutral counting, reports, and origin checks.');
