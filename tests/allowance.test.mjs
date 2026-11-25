import assert from 'node:assert/strict';
import test from 'node:test';
import {publicationAllowance} from '../worker/allowance.ts';
const now=Date.parse('2026-11-30T23:30:00Z');
test('monthly reset is UTC; retired publications still use allowance and the later blocking window wins',()=>{
 const dates=['2026-11-01 00:00:00','2026-11-30 22:00:00','2026-11-30 22:10:00','2026-11-30 23:00:00'];
 const a=publicationAllowance(dates,now);assert.equal(a.monthlyUsed,4);assert.equal(a.dailyUsed,3);assert.equal(a.monthlyResetsAt,'2026-12-01T00:00:00.000Z');assert.equal(a.nextPostAt,'2026-12-01T22:00:01.000Z');
 const after=publicationAllowance(dates,Date.parse(a.nextPostAt));assert.equal(after.monthlyUsed,0);assert.equal(after.dailyUsed,2);assert.equal(after.nextPostAt,null);
});
test('empty accounts, year rollover and exact rolling boundary produce usable reset times',()=>{
 assert.equal(publicationAllowance([],now).nextPostAt,null);
 assert.equal(publicationAllowance([],Date.parse('2026-12-31T12:00:00Z')).monthlyResetsAt,'2027-01-01T00:00:00.000Z');
 const boundary=Date.parse('2026-12-01T00:30:00Z'), dates=['2026-11-30 00:30:00','2026-11-30 01:00:00','2026-11-30 02:00:00'];
 const a=publicationAllowance(dates,boundary);assert.equal(a.monthlyUsed,0);assert.equal(a.dailyUsed,3);assert.equal(a.nextPostAt,'2026-12-01T00:30:01.000Z');
 assert.equal(publicationAllowance(dates,boundary+500).nextPostAt,a.nextPostAt);
});

test('two monthly publications exhaust Free allowance until UTC month reset',()=>{
 assert.equal(publicationAllowance([],now).monthlyLimit,2);
 assert.equal(publicationAllowance(['2026-11-10 12:00:00'],now).nextPostAt,null);
 const a=publicationAllowance(['2026-11-10 12:00:00','2026-11-20 12:00:00'],now);
 assert.equal(a.monthlyUsed,2);assert.equal(a.nextPostAt,'2026-12-01T00:00:00.000Z');
 const reset=publicationAllowance(['2026-11-10 12:00:00','2026-11-20 12:00:00'],Date.parse(a.nextPostAt));
 assert.equal(reset.monthlyUsed,0);assert.equal(reset.nextPostAt,null);
});
