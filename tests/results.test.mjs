import test from 'node:test';
import assert from 'node:assert/strict';
import { audienceView, resultSummary } from '../src/resultMath.ts';
test('neutral votes stay in the denominator and summaries do not invent a winner', () => {
  assert.deepEqual(resultSummary([5,10,25,40,20]), { total:100,positive:60,negative:15,neutral:25,title:'The change is winning people over.' });
  assert.match(resultSummary([0,0,0,0,0]).title,/first vote/);
  assert.match(resultSummary([0,0,0,0,9]).title,/First impressions/);
  assert.match(resultSummary([5,5,1,5,5]).title,/split decision/);
  assert.match(resultSummary([0,0,12,0,0]).title,/toss-up/);
  assert.match(resultSummary([5,6,4,4,4]).title,/mixed/);
});
test('ten is the minimum; hide the entire dimension to prevent subtraction of a small group', () => {
  assert.deepEqual(audienceView([]), {status:'empty',groups:[]});
  assert.deepEqual(audienceView([{group:'Woman',rating:2,count:9}]), {status:'waiting',groups:[]});
  assert.deepEqual(audienceView([{group:'Woman',rating:2,count:10},{group:'Man',rating:0,count:1}]), {status:'waiting',groups:[]});
  const complete=audienceView([{group:'Woman',rating:2,count:6},{group:'Woman',rating:0,count:4},{group:'Prefer not to say',rating:-1,count:10}]);
  assert.equal(complete.status,'ready'); assert.equal(complete.groups.length,2);
  assert.equal(complete.groups.reduce((sum,g)=>sum+g.total,0),20);
  assert.deepEqual(complete.groups.find(g=>g.label==='Woman').counts,[0,0,4,0,6]);
});
