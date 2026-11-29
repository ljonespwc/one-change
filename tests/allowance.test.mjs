import assert from 'node:assert/strict';
import test from 'node:test';
import {publicationAllowance} from '../worker/allowance.ts';
const now=Date.parse('2026-11-30T23:30:00Z');
test('only the rolling daily limit blocks new publications',()=>{
 const dates=['2026-11-01 00:00:00','2026-11-30 22:00:00','2026-11-30 22:10:00','2026-11-30 23:00:00'];
 const a=publicationAllowance(dates,now);assert.equal(a.dailyUsed,3);assert.equal(a.nextPostAt,'2026-12-01T22:00:01.000Z');
 const after=publicationAllowance(dates,Date.parse(a.nextPostAt));assert.equal(after.dailyUsed,2);assert.equal(after.nextPostAt,null);
});
test('empty accounts and exact rolling boundaries produce usable reset times',()=>{
 assert.equal(publicationAllowance([],now).nextPostAt,null);
 const boundary=Date.parse('2026-12-01T00:30:00Z'),dates=['2026-11-30 00:30:00','2026-11-30 01:00:00','2026-11-30 02:00:00'];
 const a=publicationAllowance(dates,boundary);assert.equal(a.dailyUsed,3);assert.equal(a.nextPostAt,'2026-12-01T00:30:01.000Z');
 assert.equal(publicationAllowance(dates,boundary+500).nextPostAt,a.nextPostAt);
});
test('earlier monthly publications never block a replacement',()=>{
 const dates=Array.from({length:25},(_,i)=>`2026-11-${String(i+1).padStart(2,'0')} 12:00:00`);
 assert.equal(publicationAllowance(dates,now).nextPostAt,null);
 assert.equal(publicationAllowance([...dates,'2026-11-30 22:00:00'],now).nextPostAt,null);
});
