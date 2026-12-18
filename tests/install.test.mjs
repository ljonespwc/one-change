import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { installGuide, installLabel } from '../src/installGuide.ts';

test('shortcut wording stays consistent across browsers on the same device', () => {
  for (const guide of ['ios', 'ios-chrome', 'android', 'external-ios', 'external-android'])
    assert.equal(installLabel(guide), 'Add to Home Screen');
  for (const guide of ['dock', 'desktop', 'edge', null])
    assert.equal(installLabel(guide), 'Keep OneChange Handy');
});

const file = path => readFileSync(new URL('../' + path, import.meta.url));
test('installed app opens the feed and references correctly sized standard and maskable icons', () => {
  const html = file('index.html').toString();
  assert.match(html, /rel="manifest" href="\/manifest.webmanifest"/);
  const manifest = JSON.parse(file('public/manifest.webmanifest'));
  assert.deepEqual([manifest.name, manifest.id, manifest.start_url, manifest.scope, manifest.display],
    ['OneChange', '/', '/', '/', 'standalone']);
  const checkPNG = (src, size) => {
    const png = file('public' + src);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size]);
  };
  for (const purpose of ['any', 'maskable']) for (const size of [192, 512]) {
    const icon = manifest.icons.find(i => i.sizes === size+'x'+size && i.purpose === purpose);
    assert.equal(icon.type, 'image/png');
    checkPNG(icon.src, size);
  }
  for (const size of [152, 167, 180]) {
    const icon = html.match(new RegExp('rel="apple-touch-icon" href="([^"]+)" sizes="' + size + 'x' + size + '"'));
    checkPNG(icon[1].split('?')[0], size);
  }
});

test('choose an installation guide without confusing iPads, Macs and embedded browsers', () => {
  const safari = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/17.2 Safari/605.1.15';
  assert.equal(installGuide(safari, 0), 'dock');
  assert.equal(installGuide(safari, 5), 'ios');
  assert.equal(installGuide(safari.replace('17.2','16.1'), 0), null);
  assert.equal(installGuide('Mozilla/5.0 (iPhone) Version/18.0 Mobile Safari/604.1', 5), 'ios');
  assert.equal(installGuide('Mozilla/5.0 (iPad) CriOS/140 Mobile Safari/604.1', 5), 'ios-chrome');
  assert.equal(installGuide('iPhone Mobile [FBAN/FBIOS;FBAV/490]', 5), 'external-ios');
  assert.equal(installGuide('Android Chrome/140 Mobile Safari/537.36 [FB_IAB/FB4A]', 5), 'external-android');
  assert.equal(installGuide('Android Chrome/140 Mobile Safari/537.36', 5), 'android');
  assert.equal(installGuide('Chrome/140 Safari/537.36 Edg/140', 0), 'edge');
  assert.equal(installGuide('Chrome/140 Safari/537.36', 0), 'desktop');
  assert.equal(installGuide('Firefox/140', 0), null);
});

test('offline recovery only handles public navigations and preserves errors and the original URL', async () => {
  const origin = 'https://onechange.test';
  let handle;
  let calls = 0;
  const self = { location: { origin }, addEventListener(name, fn) { if (name === 'fetch') handle = fn; } };
  const fetch = async request => {
    calls++;
    if (request.online) return new Response('Gone', { status: 410 });
    throw new Error('offline');
  };
  runInNewContext(file('public/sw.js').toString(), { self, URL, Response, fetch });
  function dispatch(path, options = {}) {
    let result;
    const request = { method: 'GET', mode: 'navigate', url: new URL(path,origin).href, ...options };
    handle({request, respondWith(response) { result = response; }});
    return result;
  }
  for (const path of ['/api/feed','/api/session','/api/comparisons/id/image/edited','/auth/confirm','/account','/create','/your-comparisons','/results/1','https://other.test/']) {
    assert.equal(dispatch(path), undefined);
  }
  assert.equal(dispatch('/', {method:'POST'}), undefined);
  assert.equal(dispatch('/c/sample', {mode:'cors'}), undefined);
  assert.equal(calls, 0);
  assert.equal((await dispatch('/c/closed', {online:true})).status, 410);
  for (const path of ['/', '/welcome', '/c/ad-01?view=results#continue=private']) {
    const response = await dispatch(path);
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const body = await response.text();
    assert.match(body, /location\.reload\(\)/);
    assert.doesNotMatch(body, /private|ad-01/);
  }
  assert.equal(calls, 4);
});
