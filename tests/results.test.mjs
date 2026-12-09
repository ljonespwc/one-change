import test from 'node:test';
import assert from 'node:assert/strict';
import { audienceView, resultSummary } from '../src/resultMath.ts';
test('neutral votes stay in the denominator and summaries do not invent a winner', () => {
  assert.deepEqual(resultSummary([15,25,60]), { total:100,positive:60,negative:15,neutral:25,title:'More people prefer the proposed change.' });
  assert.match(resultSummary([0,0,0]).title,/first vote/);
  assert.match(resultSummary([0,0,9]).title,/First impressions/);
  for(const counts of [[10,1,10],[10,10,0],[0,10,10],[10,10,10]]) assert.match(resultSummary(counts).title,/split decision/);
  assert.match(resultSummary([0,12,0]).title,/No preference leads/);
  assert.match(resultSummary([10,4,9]).title,/mixed/);
});
test('ten is the minimum; hide the entire dimension to prevent subtraction of a small group', () => {
  assert.deepEqual(audienceView([]), {status:'empty',groups:[]});
  assert.deepEqual(audienceView([{group:'Woman',rating:1,count:9}]), {status:'waiting',groups:[]});
  assert.deepEqual(audienceView([{group:'Woman',rating:1,count:10},{group:'Man',rating:0,count:1}]), {status:'waiting',groups:[]});
  const complete=audienceView([{group:'Woman',rating:1,count:6},{group:'Woman',rating:0,count:4},{group:'Prefer not to say',rating:-1,count:10}]);
  assert.equal(complete.status,'ready'); assert.equal(complete.groups.length,2);
  assert.equal(complete.groups.reduce((sum,g)=>sum+g.total,0),20);
  assert.deepEqual(complete.groups.find(g=>g.label==='Woman').counts,[0,4,6]);
});
