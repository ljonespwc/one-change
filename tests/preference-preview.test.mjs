import test from 'node:test';
import assert from 'node:assert/strict';
import { previewResults, choices } from '../src/dev-preference/fixture.ts';

test('each preference adds exactly one opinion to its own category, with 100% total', () => {
  const starting = [24, 12, 63];
  for (const choice of choices) {
    const results = previewResults(choice);
    assert.deepEqual(results.map(row => row.key), ['original', 'neither', 'edited']);
    assert.equal(results.reduce((sum, row) => sum + row.percent, 0), 100);
    assert.deepEqual(results.map((row, index) => row.percent - starting[index]), choices.map(key => Number(key === choice)));
  }
});
test('replaying a choice replaces the illustrative response instead of accumulating votes', () => {
  const first = previewResults('original');
  previewResults('edited');
  previewResults('neither');
  assert.deepEqual(previewResults('original'), first);
});
