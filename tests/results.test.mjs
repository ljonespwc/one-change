import test from 'node:test';
import assert from 'node:assert/strict';
import { audienceView, resultSummary, timingResults } from '../src/resultMath.ts';
import { exampleTimes } from '../scripts/preview-vote-times.mjs';

test('timing medians use individual votes including neutral, with explicit interval boundaries', () => {
  const rows = exampleTimes.flatMap((group,index) => group.map(time => ({rating:index-1, responseMs:Math.round(time*1000)})));
  assert.deepEqual(timingResults(rows.reverse()), {
    count:80, medianMs:2400, ranges:[8,22,34,16],
    choices:[{count:30,medianMs:3200},{count:10,medianMs:4100},{count:40,medianMs:1600}],
  });
  const edges = [999,1000,1999,2000,4999,5000,...Array(15).fill(1200)].map(responseMs => ({rating:0,responseMs}));
  assert.deepEqual(timingResults(edges), {
    count:21, medianMs:1200, ranges:[1,17,2,1], choices:[null,{count:21,medianMs:1200},null],
  });
});
test('timing needs 20 measured opinions overall and 10 in each displayed choice', () => {
  const rows = Array.from({length:20},(_,i) => ({rating:i<10 ? -1 : i<19 ? 1 : 0, responseMs:1+i}));
  assert.equal(timingResults([]),undefined);
  assert.equal(timingResults(rows.slice(1)),undefined);
  assert.deepEqual(timingResults(rows), {count:20,medianMs:10.5,ranges:[20,0,0,0],choices:[{count:10,medianMs:5.5},null,null]});
});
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
