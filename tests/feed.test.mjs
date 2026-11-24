import test from 'node:test';
import assert from 'node:assert/strict';
import {orderFeed,changeCategory} from '../worker/feed.ts';
const now=Date.parse('2026-11-24T12:00:00Z');
const look=(id,extra={})=>({id,owner_id:null,change:'Hair',created_at:'2026-11-24 12:00:00',total:0,feed_limit:100,myVote:null,status:'live',...extra});
const order=(items,seen=[],recent=[])=>orderFeed(items,'me',seen,recent,now,()=>0).map(c=>c.id);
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
