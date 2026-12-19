import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const launchFeed=JSON.parse(readFileSync(new URL('./fixtures/launch-feed.json',import.meta.url),'utf8'));
import {orderFeed,changeCategory} from '../worker/feed.ts';
import {canResume, comparisonLibrary, feedQuery} from '../src/navigation.ts';
const now=Date.parse('2026-11-24T12:00:00Z');
const look=(id,extra={})=>({id,owner_id:null,change:'Hair',created_at:'2026-11-24 12:00:00',total:0,feed_limit:100,myVote:null,status:'live',...extra});
const order=(items,seen=[],recent=[])=>orderFeed(items,'me',seen,recent,now,()=>0).map(c=>c.id);
test('switching pages never consumes an opinion and checking again keeps pending and saved votes excluded',()=>{
  const guest=[{id:'pending'}], recent=['left','right','last'];
  const choices=[...recent.map(id=>look(id)),look('pending'),look('saved',{myVote:0}),look('own',{owner_id:'me'})];
  const available=query=>order(choices,query.get('seen').split(','));
  const back=feedQuery(guest,recent);
  assert.equal(back.get('recent'),'left,right,last');
  assert.deepEqual(available(back),['last','left','right']);
  assert.equal(back.has('preview'),false);
  const preview=feedQuery(guest,recent,recent);
  assert.equal(preview.get('preview'),'1');
  assert.deepEqual(available(preview),[]);
  assert.deepEqual(available(feedQuery(guest,recent)),['last','left','right']);
});
test('resume only a still-open, unanswered pair, including a neutral vote as answered',()=>{
  const pair=look('pair');
  assert.ok(canResume(pair,[]));
  assert.ok(!canResume(pair,[{id:'pair'}]));
  for(const fields of [{isOwner:true},{myVote:0},{myVote:1},{myVote:-1},{inFeed:false},{status:'retired'},{moderationStatus:'removed'}])
    assert.ok(!canResume({...pair,...fields},[]),JSON.stringify(fields));
});
test('creator lists share pending reads, refresh in place and isolate late responses from other accounts',async t=>{
  const queue=[];
  t.mock.method(globalThis,'fetch',()=>new Promise(resolve=>queue.push(resolve)));
  const first=comparisonLibrary();
  const read=first.load();
  assert.equal(read,first.load());
  assert.equal(queue.length,1);
  const second=comparisonLibrary();
  queue.shift()(Response.json({total:2}));
  await read;
  assert.equal(second.current,null);
  const refresh=first.load();
  assert.equal(first.current.total,2);
  queue.shift()(Response.json({total:3}));
  await refresh;
  assert.equal(first.current.total,3);
  const failure=first.load();
  queue.shift()(Response.json({error:'temporary'},{status:503}));
  await assert.rejects(failure,/temporary/);
  assert.equal(first.current.total,3);
  const expired=first.load();
  queue.shift()(Response.json({error:'expired'},{status:401}));
  await assert.rejects(expired,/expired/);
  assert.equal(first.current,null);
});
test('feed excludes owned, rated, seen, retired and completed looks, retaining an extended look below its new limit',()=>{
 assert.deepEqual(order([look('own',{owner_id:'me'}),look('rated',{myVote:0}),look('seen'),look('retired',{status:'retired'}),look('done',{total:100}),look('extended',{total:100,feed_limit:110})],['seen']),['extended']);
});
test('base 100 takes precedence over extensions; waiting time and shortfall both matter',()=>{
 assert.deepEqual(order([look('extension',{total:100,feed_limit:110,created_at:'2026-11-20 00:00:00'}),look('base',{total:99})]),['base','extension']);
 assert.deepEqual(order([look('new',{total:40}),look('waiting',{total:50,created_at:'2026-11-22 12:00:00'})]),['waiting','new']);
 assert.deepEqual(order([look('many',{total:90}),look('few',{total:5})]),['few','many']);
});
test('variety changes near-equal choices without discarding the only eligible look',()=>{
 const hair=look('hair'),glasses=look('glasses',{change:'Round frames'}),recent=[look('previous')];
 assert.deepEqual(order([hair,glasses],[],recent),['glasses','hair']);
 assert.deepEqual(order([hair],[],recent),['hair']);
 assert.equal(changeCategory('A clean shave'),'facial hair');
 assert.equal(changeCategory('A warmer hair colour'),'hair');
});

test('local preview includes owned and previously rated changes but respects closed, seen and feed-cap exclusions',()=>{
 const candidates=[look('own',{owner_id:'me'}),look('rated',{myVote:1}),look('closed',{status:'retired'}),look('seen'),look('done',{total:100})];
 assert.deepEqual(orderFeed(candidates,'me',['seen'],[],now,()=>0,true).map(c=>c.id),['own','rated']);
 assert.deepEqual(orderFeed(candidates,'me',['seen'],[],now,()=>0).map(c=>c.id),[]);
});

test('member uploads outrank even older zero-vote seeds despite urgency, repeat penalties and extension traffic',()=>{
 const member=look('member',{owner_id:'member-owner',is_seed:0,total:109,feed_limit:200});
 const recent=[look('recent',{owner_id:'member-owner'})];
 const seeds=Array.from({length:25},(_,i)=>look('seed-'+i,{is_seed:1,change:'Glasses',created_at:'2026-11-01 00:00:00'}));
 const ranked=order([...seeds,member],[],recent);
 assert.equal(ranked[0],'member');
 assert.equal(ranked.length,26);
 assert.equal(ranked.slice(0,20).filter(id=>id.startsWith('seed-')).length,19);
});

test('seeds fill only remaining feed slots and their flag, not their ID or owner, controls priority',()=>{
 const members=Array.from({length:21},(_,i)=>look('seed-looking-member-'+i,{owner_id:'owner-'+i,is_seed:0}));
 const seed=look('plain-id',{owner_id:'seed-owner',is_seed:1,created_at:'2026-11-01 00:00:00'});
 assert.ok(order([seed,...members]).slice(0,20).every(id=>id.startsWith('seed-looking-member-')));
 assert.equal(order([seed,...members]).at(-1),'plain-id');
 assert.deepEqual(order([seed,look('untagged')]),['untagged','plain-id']);
 assert.deepEqual(order([seed],[],[]),['plain-id']);
});

test('priority never reintroduces ineligible members and seed urgency/variety still works',()=>{
 const excluded=[look('own',{owner_id:'me'}),look('rated',{myVote:-2}),look('seen'),look('retired',{status:'retired'}),look('done',{total:100})];
 assert.deepEqual(order([...excluded,look('seed',{is_seed:1})],['seen']),['seed']);
 const seed=extra=>look(extra.id,{...extra,is_seed:1});
 assert.deepEqual(order([seed({id:'extension',total:100,feed_limit:110,created_at:'2026-11-01 00:00:00'}),seed({id:'base',total:99})]),['base','extension']);
 assert.deepEqual(order([seed({id:'new',total:40}),seed({id:'waiting',total:50,created_at:'2026-11-22 12:00:00'})]),['waiting','new']);
 const recent=[look('previous',{change:'A phoenix tattoo'})];
 assert.deepEqual(order([seed({id:'tattoo',change:'A moth tattoo'}),seed({id:'lips',change:'Fuller lips'})],[],recent),['lips','tattoo']);
});

test('category matching handles feature words, normal questions and misleading substrings',()=>{
 for(const [text,expected] of [
  ['Should I shave my head?','hair'],['A fully shaved head','hair'],['A short textured crop','hair'],['A textured curly top','hair'],['A full eyebrow-length fringe','hair'],['A chin-length bob','hair'],['A natural toupée','hair'],
  ['Without the goatee','facial hair'],['Could I go clean-shaven?','facial hair'],['A beard instead of stubble','facial hair'],
  ['A nose ring','piercings'],['A lip piercing','piercings'],['A silver hoop earring','piercings'],
  ['A tattoo of a rose on my chest','tattoos'],['Remove the chest tattoo','tattoos'],['Pink hair','hair'],
  ['Would lip filler suit me?','lips'],['Red lipstick','makeup'],['A bare-faced look','makeup'],['Bold eyeliner','makeup'],
  ['A narrower nose tip','cosmetic'],['A facelift','cosmetic'],['Softer smile lines','cosmetic'],['A slimmer waist','body'],['A GLP‑1 appearance experiment','body'],
  ['Whiter teeth','teeth'],['A brighter white smile','teeth'],['Round eyeglasses','glasses'],['Would contacts suit me?','glasses'],
  ['A new crop top','clothing'],['A necklace','accessories'],['What do you think?','other'],['Should I stop here?','other'],['An address update','other'],['Something different','other'],
 ])assert.equal(changeCategory(text),expected,text);
});

test('all 110 launch labels have reviewed categories and remain reachable without repeats',()=>{
 assert.equal(launchFeed.length,110);
 assert.equal(new Set(launchFeed.map(r=>r.id)).size,110);
 for(const row of launchFeed)assert.equal(changeCategory(row.change),row.category,row.id+': '+row.change);
 const candidates=launchFeed.map(r=>look(r.id,{change:r.change,is_seed:1}));
 const seen=[],recent=[];
 while(seen.length<candidates.length){
  const next=orderFeed(candidates,undefined,seen,recent,now,()=>0)[0];
  assert.ok(next);assert.ok(!seen.includes(next.id));seen.push(next.id);recent.push(next);if(recent.length>3)recent.shift();
 }
 assert.equal(orderFeed(candidates,undefined,seen,recent,now,()=>0).length,0);
 assert.ok(new Set(seen.slice(0,10).map(id=>launchFeed.find(r=>r.id===id).category)).size>=5,'Opening ten should span at least five kinds of change');
});

test('member priority uses the seed flag at every vote count, and completed seeds leave the feed',()=>{
 const member=look('member',{owner_id:'another-member',is_seed:0,total:99});
 for(const votes of [0,1,25,64,99]){
  const seed=look('seed',{is_seed:1,total:votes,created_at:'2026-11-01 00:00:00'});
  assert.deepEqual(order([seed,member]),['member','seed'],'Seed votes: '+votes);
 }
 assert.deepEqual(order([look('completed-seed',{is_seed:1,total:100}),member]),['member']);
 assert.deepEqual(order([look('already-rated-seed',{is_seed:1,myVote:2,total:1}),member]),['member']);
});
