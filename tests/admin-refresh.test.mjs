import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { watchAdminAnalytics } from '../src/adminAnalyticsRefresh.ts';
import { RequestError } from '../src/comparison.ts';

function fixture(t, respond) {
  const page = new EventTarget(), visibility = new EventTarget();
  visibility.visibilityState = 'visible';
  const originals = [];
  for (const [name, value] of [['window', page], ['document', visibility]]) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    originals.push([name, original]);
  }
  const requests = [], states = [], data = [], errors = [];
  t.mock.method(globalThis, 'fetch', (url, options) => {
    requests.push({ url, ...options });
    return respond(requests.length);
  });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const stop = watchAdminAnalytics(30, { loading: value => states.push(value), data: value => data.push(value), error: error => errors.push(error) });
  t.after(() => {
    stop();
    for (const [name, original] of originals) {
      if (original) Object.defineProperty(globalThis, name, original);
      else delete globalThis[name];
    }
  });
  const returned = async (target, event) => { target.dispatchEvent(new Event(event)); t.mock.timers.tick(100); await setImmediate(); };
  return { page, visibility, requests, states, data, errors, stop, returned };
}

test('initial load and every visible return fetch fresh activity without HTTP caching', async t => {
  const f = fixture(t, number => Promise.resolve(Response.json({ total: { votes: 139 + number } })));
  await setImmediate();
  assert.equal(f.data.at(-1).total.votes, 140);
  f.visibility.visibilityState = 'hidden';
  await f.returned(f.visibility, 'visibilitychange');
  await f.returned(f.page, 'focus');
  assert.equal(f.requests.length, 1);
  f.visibility.visibilityState = 'visible';
  // A browser can report several return events for the same tab activation.
  f.visibility.dispatchEvent(new Event('visibilitychange'));
  f.page.dispatchEvent(new Event('focus'));
  f.page.dispatchEvent(new Event('pageshow'));
  t.mock.timers.tick(100); await setImmediate();
  assert.equal(f.requests.length, 2);
  assert.equal(f.data.at(-1).total.votes, 141);
  await f.returned(f.page, 'focus');
  await f.returned(f.page, 'pageshow');
  assert.equal(f.data.at(-1).total.votes, 143);
  for (const request of f.requests) {
    assert.equal(request.url, '/api/admin/analytics?days=30');
    assert.equal(request.cache, 'no-store');
    assert.equal(request.credentials, 'same-origin');
  }
  assert.deepEqual(f.states, [true, false, true, false, true, false, true, false]);
  assert.deepEqual(f.errors, []);
});

test('a slow old request cannot overwrite fresh counts or finish the newer loading state', async t => {
  const pending = [];
  const f = fixture(t, () => new Promise(resolve => pending.push(resolve)));
  await f.returned(f.page, 'focus');
  assert.equal(f.requests[0].signal.aborted, true);
  pending[0](Response.json({ total: { votes: 140 } })); await setImmediate();
  assert.deepEqual(f.data, []); assert.deepEqual(f.states, [true, true]);
  pending[1](Response.json({ total: { votes: 155 } })); await setImmediate();
  assert.equal(f.data.at(-1).total.votes, 155);
  assert.deepEqual(f.states, [true, true, false]);
});

test('authorization and network failures are reported and a later return can recover', async t => {
  const f = fixture(t, number => {
    if (number === 1) return Promise.resolve(Response.json({ error: 'Admin only' }, { status: 403 }));
    if (number === 2) return Promise.reject(new Error('Offline'));
    return Promise.resolve(Response.json({ total: { votes: 155 } }));
  });
  await setImmediate();
  assert.ok(f.errors[0] instanceof RequestError); assert.equal(f.errors[0].status, 403);
  await f.returned(f.page, 'focus');
  assert.equal(f.errors[1].message, 'Offline');
  assert.deepEqual(f.data, []);
  await f.returned(f.page, 'focus');
  assert.equal(f.data.at(-1).total.votes, 155);
  assert.equal(f.states.at(-1), false);
});

test('leaving admin cancels requests and pending refreshes, including late responses', async t => {
  let resolve;
  const f = fixture(t, () => new Promise(done => { resolve = done; }));
  f.page.dispatchEvent(new Event('focus'));
  f.stop();
  assert.equal(f.requests[0].signal.aborted, true);
  resolve(Response.json({ total: { votes: 140 } })); await setImmediate();
  for (const event of ['focus', 'pageshow']) await f.returned(f.page, event);
  await f.returned(f.visibility, 'visibilitychange');
  assert.equal(f.requests.length, 1);
  assert.deepEqual(f.data, []); assert.deepEqual(f.errors, []); assert.deepEqual(f.states, [true]);
});
