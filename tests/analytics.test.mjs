import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { sanitizeProperties, sanitizeEvent, safePath, createViewTracker } from '../src/analyticsPolicy.ts';
import { analyticsConfig } from '../worker/analytics.ts';
import { acquisitionFromUrl, captureAcquisition, sharingUrl } from '../src/acquisition.ts';
import { cleanMeasurementContext, pixelSafeLocation } from '../src/measurementPolicy.ts';
import { requestMeasurement, metaConfig } from '../worker/conversions.ts';

test('hosted builds preserve the analytics settings managed in Cloudflare', () => {
  const config = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  assert.equal(config.keep_vars, true);
  for (const env of ['staging', 'production']) {
    const { vars } = config.env[env];
    for (const key of ['ANALYTICS_ENVIRONMENT', 'POSTHOG_PROJECT_TOKEN', 'META_TRACKING_ENABLED', 'META_PIXEL_ID', 'META_TEST_EVENT_CODE']) {
      assert.ok(!Object.hasOwn(vars, key), `${env} would override ${key}`);
    }
  }
});

test('conversion context allows campaign IDs but rejects client identity and participant content', () => {
  const context = cleanMeasurementContext({
    properties: { first_ad_id: '123', visit_utm_source: 'instagram', first_utm_campaign: 'private@example.com', has_context: true, upload_method: 'upload', email: 'private@example.com', rating: -2 },
    sourcePath: '/c/example?token=secret', distinctId: 'oc_user_someone_else', sessionId: '12345678-1234-1234-1234-123456789abc',
    ads: { enabled: true, fbc: 'fb.1.1796750000000.TestClick_123', fbp: 'private@example.com', ip: 'forged', userAgent: 'forged' },
  });
  assert.deepEqual(context, { properties: { first_ad_id: '123', visit_utm_source: 'instagram', has_context: true, upload_method: 'upload' }, sourcePath: '/c/example', sessionId: '12345678-1234-1234-1234-123456789abc', ads: { enabled: true, fbc: 'fb.1.1796750000000.TestClick_123' } });
  assert.deepEqual(cleanMeasurementContext({disabled:true,ads:{enabled:true},properties:{first_ad_id:'123'}}), {properties:{},sourcePath:'/',disabled:true});
});
test('Meta browser requests are restricted to public URLs with safe query parameters', () => {
  for (const path of ['/', '/welcome', '/create', '/c/example?view=results', '/c/example?utm_source=instagram&ad_id=123&fbclid=Click_123', '/?via=share&share_purpose=site']) assert.equal(pixelSafeLocation('https://onechange.me'+path),true,path);
  for (const path of ['/auth/confirm', '/account', '/contact', '/create?draft=private', '/c/example?email=private@example.com', '/c/example?utm_campaign=private%40example.com', '/#continue=secret', '/?analytics_test=qa', '/?fbclid=private%40example.com']) assert.equal(pixelSafeLocation('https://onechange.me'+path),false,path);
});
test('server measurement honors opt-outs, trusted geography and browser privacy signals', () => {
  const base={'X-OC-Measurement':JSON.stringify({ads:{enabled:true,ip:'forged',userAgent:'forged'}}),'user-agent':'Actual browser','cf-connecting-ip':'192.0.2.50'};
  const context=(headers,country='US')=>requestMeasurement(Object.assign(new Request('https://onechange.me/api/session',{headers:{...base,...headers}}),{cf:{country}}));
  assert.deepEqual(context({}).ads,{enabled:true,userAgent:'Actual browser',ip:'192.0.2.50'});
  assert.equal(context({cookie:'oc_ad_measurement=deny'}).ads,undefined);
  for (const country of ['CA','GB','DE','XX']) assert.equal(context({'CF-IPCountry':'US'},country).ads,undefined);
  assert.equal(requestMeasurement(new Request('https://onechange.me/api/session',{headers:base})).ads,undefined);
  for (const headers of [{DNT:'1'},{'Sec-GPC':'1'}]) assert.deepEqual(context(headers),{properties:{},sourcePath:'/',disabled:true});
  assert.equal(context({'X-OC-Measurement':'x'.repeat(6001)}).ads,undefined);
  assert.equal(context({'X-OC-Measurement':JSON.stringify({ads:{enabled:false}})}).ads,undefined);
});
test('Meta integration requires explicit enablement and a matching environment', () => {
  const env={ANALYTICS_ENVIRONMENT:'production',META_PIXEL_ID:'2664792614036750',META_TRACKING_ENABLED:'true'};
  assert.equal(metaConfig(new Request('https://onechange.me'),env).browser,true);
  assert.equal(metaConfig(new Request('https://onechange.me'),env).eligible,false);
  assert.equal(metaConfig(Object.assign(new Request('https://onechange.me'),{cf:{country:'US'}}),env).eligible,true);
  assert.equal(metaConfig(new Request('http://localhost'),env).enabled,false);
  assert.equal(metaConfig(new Request('https://onechange.me'),{...env,META_TRACKING_ENABLED:'false'}).enabled,false);
  assert.equal(metaConfig(new Request('http://localhost'),{...env,ANALYTICS_ENVIRONMENT:'test',LOCAL_EMAIL:'true'}).browser,false);
});

const memoryStorage = () => { const values = new Map(); return { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value) }; };
test('campaign attribution survives refresh and keeps acquisition separate from later visits', () => {
  const persistent = memoryStorage(), session = memoryStorage(), now = 1_000_000;
  const paid = 'https://onechange.me/c/example?utm_source=instagram&utm_medium=paid_social&campaign_id=123&ad_id=456';
  const first = captureAcquisition(paid, persistent, session, now);
  assert.equal(first.properties.first_ad_id, '456');
  const clean = captureAcquisition('https://onechange.me/create', persistent, session, now + 1000);
  assert.deepEqual(clean.properties, first.properties);
  const returned = captureAcquisition('https://onechange.me/', persistent, memoryStorage(), now + 2000);
  assert.equal(returned.properties.first_ad_id, '456');
  assert.equal(returned.properties.visit_utm_source, 'direct');
  assert.equal(returned.properties.visit_ad_id, undefined);
  const newAd = captureAcquisition('https://onechange.me/c/other?utm_source=facebook&ad_id=789', persistent, session, now + 3000);
  assert.equal(newAd.properties.first_ad_id, '456');
  assert.equal(newAd.properties.visit_ad_id, '789');
});
test('shared visits are distinguishable, refresh-deduplicated and cannot inherit paid tags', () => {
  const persistent = memoryStorage(), session = memoryStorage();
  const link = sharingUrl('https://onechange.me/?ad_id=123', 'example', 'results');
  assert.equal(link, 'https://onechange.me/c/example?view=results&via=share&share_purpose=results');
  assert.equal(sharingUrl('https://onechange.me'), 'https://onechange.me/?via=share&share_purpose=site');
  const first = captureAcquisition(link + '&ad_id=123&utm_source=facebook', persistent, session, 1000);
  assert.equal(first.sharedEntry, true);
  assert.equal(first.properties.visit_utm_source, 'share');
  assert.equal(first.properties.visit_ad_id, undefined);
  assert.equal(captureAcquisition(link, persistent, session, 2000).sharedEntry, false);
  assert.equal(captureAcquisition(link, persistent, session, 2_000_000).sharedEntry, true);
});
test('attribution rejects private input, malformed storage and expired entries without breaking the app', () => {
  const url = 'https://onechange.me/c/example?email=secret@example.com&fbclid=secret&token=secret&utm_campaign=private%40example.com&utm_term=https%3A%2F%2Fsecret.com&utm_source=instagram#continue=secret';
  assert.deepEqual(acquisitionFromUrl(url), { utm_source: 'instagram' });
  const blocked = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
  assert.equal(captureAcquisition(url, blocked, blocked).properties.first_utm_source, 'instagram');
  const malformed = { getItem() { return '{invalid'; }, setItem() {} };
  assert.equal(captureAcquisition(url, malformed, malformed).properties.visit_utm_source, 'instagram');
  const persistent = memoryStorage(), session = memoryStorage();
  captureAcquisition('https://onechange.me/?utm_source=facebook', persistent, session, 1000);
  const expired = captureAcquisition('https://onechange.me/', persistent, session, 91 * 24 * 60 * 60_000);
  assert.equal(expired.properties.first_utm_source, 'direct');
  assert.equal(expired.properties.visit_utm_source, 'direct');
  assert.deepEqual(sanitizeProperties({ first_ad_id: '123', visit_utm_campaign: 'private@example.com', first_fbclid: 'secret', own_change: true }), { first_ad_id: '123', own_change: true, $geoip_disable: true });
});

test('analytics excludes participant content, auth data and nested automatic profiles', () => {
  const input = {
    token: 'phc_example', distinct_id: 'oc_user_example', screen: 'voting', has_context: true,
    email: 'private@example.com', name: 'Private Name', context: 'private thoughts',
    question: 'private question', rating: -2, gender: 'private', photo: 'private.jpg',
    $title: 'Private question — OneChange', $set: { $initial_current_url: 'https://onechange.me/?email=private@example.com' },
    $set_once: { email: 'private@example.com' }, $referrer: 'https://example.com/private/path?token=secret',
    $current_url: 'https://onechange.me/c/example?error_description=secret&view=results#continue=secret',
    $pathname: '/c/example?email=private@example.com', $referring_domain: 'example.com',
  };
  const clean = sanitizeProperties(input);
  assert.deepEqual(clean, {
    token: 'phc_example', distinct_id: 'oc_user_example', screen: 'voting', has_context: true,
    $current_url: 'https://onechange.me/c/example?view=results', $pathname: '/c/example',
    $referring_domain: 'example.com', $geoip_disable: true,
  });
  assert.doesNotMatch(JSON.stringify(clean), /private|secret/i);
  assert.equal(sanitizeProperties({ token: 'authentication-secret' }).token, undefined);
  assert.equal(safePath('/auth/confirm?token=secret'), '/other');
  assert.equal(safePath('/mail?email=private@example.com'), '/other');
  assert.equal(safePath('/contact?email=private@example.com'), '/contact');
});
test('logical screen views ignore React rerenders and preserve actual return visits', () => {
  const view = createViewTracker();
  assert.equal(view('home', '/'), true);
  assert.equal(view('home', '/?analytics_test=qa'), false);
  assert.equal(view('feed_empty', '/'), true);
  assert.equal(view('voting', '/c/example'), true);
  assert.equal(view('voting', '/c/example#continue=secret'), false);
  assert.equal(view('public_results', '/c/example?view=results'), true);
  assert.equal(view('voting', '/c/example'), true);
  assert.equal(view('home', '/'), true);
});
test('whole-event privacy filter removes root person properties and rejects automatic events', () => {
  const event = sanitizeEvent({ event: '$pageview', properties: { token: 'phc_example', screen: 'home' },
    $set: { email: 'private@example.com' }, $set_once: { $initial_current_url: 'https://example.com/?token=secret' } });
  assert.equal(event.properties.token, 'phc_example');
  assert.equal(event.$set, undefined);
  assert.equal(event.$set_once, undefined);
  assert.equal(sanitizeEvent({ event: '$autocapture', properties: {} }), null);
  assert.deepEqual(sanitizeEvent({ event: 'profile_viewed', properties: {
    votes_given: 8, guest_vote_count: 5, email: 'private@example.com', gender: 'private', choices: [{id:'private',rating:2}],
  } }), { event: 'profile_viewed', properties: {votes_given:8,guest_vote_count:5,$geoip_disable:true} });
});
test('analytics config is disabled unless the environment and host match', () => {
  const config = (host, environment, extras = {}) => analyticsConfig(new Request(`https://${host}/api/analytics/config`),
    { POSTHOG_PROJECT_TOKEN: 'phc_example', ANALYTICS_ENVIRONMENT: environment, ...extras });
  assert.equal(config('onechange.me', 'production').enabled, true);
  assert.equal(config('one-change-staging.lancecj-github.workers.dev', 'staging').enabled, true);
  assert.equal(config('localhost', 'test', { LOCAL_EMAIL: 'true' }).enabled, true);
  for (const [host, env] of [['localhost', 'production'], ['onechange.me', 'test'], ['onechange.me', 'staging'], ['example.com', 'production'], ['localhost', 'test']]) {
    assert.deepEqual(config(host, env), { enabled: false });
  }
  assert.deepEqual(config('onechange.me', 'production', { POSTHOG_PROJECT_TOKEN: undefined }), { enabled: false });
});

// Production code uses real browser APIs. Each test gets an independent module,
// consent state and clock without loading either analytics provider.
function browser(t, path = '/c/example', opts = {}) {
  const win = new EventTarget(), doc = new EventTarget();
  const scripts = [], timers = new Map();
  let now = 0, serial = 0;
  const url = new URL(path, 'https://onechange.me');
  Object.assign(win, {
    setTimeout(fn, delay) { timers.set(++serial, { fn, at: now + delay }); return serial; },
    clearTimeout(id) { timers.delete(id); },
  });
  Object.assign(doc, {
    referrer: opts.referrer || '', hidden: !!opts.hidden, cookie: '',
    createElement: () => ({}), head: { appendChild(script) { scripts.push(script); } },
  });
  const globals = {
    window: win, document: doc, location: url, navigator: opts.navigator || {},
    localStorage: { getItem: () => opts.deny ? JSON.stringify({ at: Date.now(), choice: 'deny' }) : null },
    performance: { now: () => now },
  };
  for (const [key, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key]);
  }
  return {
    win, doc, scripts, timers, url,
    hidden(value) { doc.hidden = value; doc.dispatchEvent(new Event('visibilitychange')); },
    advance(ms) {
      now += ms;
      for (const [id, timer] of [...timers]) if (timer.at <= now) { timers.delete(id); timer.fn(); }
    },
  };
}
const meta = { enabled: true, eligible: true, browser: true, pixelId: '1234567890' };
const voting = { screen: 'voting', comparison_id: 'example' };
const isolatedPixel = () => import('../src/adMeasurement.ts?test=' + crypto.randomUUID());

test('visit thresholds pause while hidden or cached, survive late timers, and never repeat', async t => {
  const { measureVisibleVisit } = await import('../src/visibleVisit.ts');
  const b = browser(t, '/', { hidden: true }), seen = [];
  measureVisibleVisit(n => seen.push(n));
  b.advance(30000);
  b.hidden(false); b.advance(2800); b.hidden(true); b.advance(45000);
  assert.deepEqual(seen, []);
  b.hidden(false); b.win.dispatchEvent(new Event('pageshow')); b.advance(200);
  assert.deepEqual(seen, [3]);
  b.advance(1900); b.win.dispatchEvent(new Event('pagehide')); b.advance(12000);
  assert.deepEqual(seen, [3]);
  b.win.dispatchEvent(new Event('pageshow')); b.advance(5100);
  assert.deepEqual(seen, [3, 5, 10]);
  b.hidden(true); b.hidden(false); b.advance(30000);
  assert.equal(b.timers.size, 0);
  assert.deepEqual(seen, [3, 5, 10]);
});

test('foreground visit reaches each threshold once and cleanup cancels pending timers', async t => {
  const { measureVisibleVisit } = await import('../src/visibleVisit.ts');
  const b = browser(t), seen = [];
  const stop = measureVisibleVisit(n => seen.push(n));
  b.advance(2999); assert.deepEqual(seen, []);
  b.advance(1); assert.deepEqual(seen, [3]);
  b.advance(2000); assert.deepEqual(seen, [3, 5]);
  stop(); b.advance(6000); b.win.dispatchEvent(new Event('pageshow'));
  assert.deepEqual(seen, [3, 5]); assert.equal(b.timers.size, 0);
});

test('new observations keep campaign attribution and accept only defined statuses and milestones', () => {
  for (const event of ['photos_visible', 'visit_engaged', 'pixel_diagnostic']) {
    const safe = sanitizeEvent({ event, properties: {
      visit_utm_content: 'C33', visit_utm_medium: 'paid_social', comparison_id: 'example',
      $current_url: 'https://onechange.me/c/example?email=private@example.org&fbclid=secret',
      $pathname: '/c/example', $referring_domain: 'private.example',
      $referrer: 'https://private.example/', pixel_status: 'unsafe_referrer', visible_seconds: 5,
      fbclid: 'secret', photo: 'private', rating: 1, visitor_ip: '192.0.2.1',
    }});
    assert.deepEqual(safe.properties, {
      visit_utm_content: 'C33', visit_utm_medium: 'paid_social', comparison_id: 'example',
      ...(event === 'pixel_diagnostic' ? {} : {
        $current_url: 'https://onechange.me/c/example', $pathname: '/c/example', $referring_domain: 'private.example',
      }),
      pixel_status: 'unsafe_referrer',
      visible_seconds: 5, $geoip_disable: true,
    });
  }
  for (const value of ['private@example.org', '3', -1, true, 9, null]) {
    assert.deepEqual(sanitizeProperties({ pixel_status: value, visible_seconds: value }), { $geoip_disable: true });
  }
});

test('a pageview arriving before configuration replays once and keeps the existing conversion sequence', async t => {
  const b = browser(t, '/c/example?utm_source=fb&fbclid=Example_321');
  const ad = await isolatedPixel(), diagnostics = [];
  ad.adEvent('$pageview', voting);
  assert.equal(b.scripts.length, 0);
  ad.configureAdMeasurement(meta, (status, page) => diagnostics.push([status, page]));
  assert.equal(b.scripts.length, 1);
  assert.match(b.doc.cookie, /Example_321/);
  const queue = b.win.fbq.queue;
  b.win.fbq.callMethod = (...args) => queue.push(args);
  b.scripts[0].onload(); b.advance(12000);
  for (let n = 1; n <= 5; n++) ad.adEvent('guest_opinion_selected', { guest_vote_count: n });
  const timestamp = new Date(Date.now() - 500).toISOString();
  ad.adRegistration('verified', timestamp); ad.adRegistration('verified', timestamp);
  ad.adEvent('change_published', { $insert_id: 'publish:verified:example' });
  ad.adEvent('share_completed', { own_change: false }); ad.adEvent('share_completed', { own_change: true });
  assert.deepEqual(diagnostics, [['script_requested', voting], ['script_ready', voting]]);
  assert.equal(queue.filter(args => args[0] === 'init').length, 1);
  const events = queue.filter(args => args[0].startsWith('track'));
  assert.deepEqual(events.map(args => args[2]), ['PageView','ViewContent','FirstVote','FiveVotes','CompleteRegistration','ChangePublished','ShareChange']);
  assert.equal(events[4][4].eventID, 'registration:verified');
  assert.equal(events[5][4].eventID, 'publish:verified:example');
  assert.equal(b.timers.size, 0);
});

for (const [label, path, opts, config, reason] of [
  ['unknown query parameter', '/c/example?utm_id=test', {}, meta, 'unexpected_parameter'],
  ['invalid click identifier', '/c/example?fbclid=private%40test.org', {}, meta, 'invalid_parameter'],
  ['private path', '/auth/confirm', {}, meta, 'unsafe_location'],
  ['private referrer', '/c/example', { referrer: 'https://example.org/?secret=test' }, meta, 'unsafe_referrer'],
  ['staging', '/', {}, { ...meta, browser:false }, 'browser_disabled'],
  ['unknown region', '/', {}, { ...meta, eligible:false }, 'region_ineligible'],
  ['disabled configuration', '/', {}, {enabled:false}, 'disabled'],
  ['missing Pixel ID', '/', {}, { ...meta, pixelId:undefined }, 'missing_id'],
  ['QA traffic', '/?analytics_test=qa', {}, meta, 'test_traffic'],
  ['ad opt-out', '/', { deny:true }, meta],
  ['GPC', '/', { navigator:{globalPrivacyControl:true} }, meta],
  ['DNT', '/', { navigator:{doNotTrack:'1'} }, meta],
]) test('Pixel remains suppressed for ' + label, async t => {
  const b = browser(t, path, opts), ad = await isolatedPixel(), statuses = [];
  ad.configureAdMeasurement(config, s => statuses.push(s));
  ad.adEvent('$pageview', voting); ad.adEvent('guest_opinion_selected',{guest_vote_count:1});
  assert.deepEqual(statuses, reason ? [reason] : []);
  assert.equal(b.scripts.length, 0);
  assert.equal(b.doc.cookie, '');
  assert.equal(b.win.fbq, undefined);
});

test('an unsafe entry can recover on a safe comparison without replaying the blocked view', async t => {
  const b = browser(t, '/c/example?private=secret'), ad = await isolatedPixel(), statuses = [];
  ad.adEvent('$pageview', voting);
  ad.configureAdMeasurement(meta, s => statuses.push(s));
  b.url.href = 'https://onechange.me/c/next';
  ad.adEvent('$pageview', { ...voting, comparison_id: 'next' });
  b.scripts[0].onerror(); b.advance(14000);
  assert.deepEqual(statuses, ['unexpected_parameter', 'script_requested', 'script_error']);
  assert.equal(b.win.fbq.queue.filter(c => c[2] === 'PageView').length, 1);
});

test('a slow Pixel reports timeout separately from a loaded script with no handler', async t => {
  const b = browser(t), ad = await isolatedPixel(), statuses = [];
  ad.configureAdMeasurement(meta, s => statuses.push(s));
  ad.adEvent('$pageview', voting); b.advance(10000);
  b.scripts[0].onload();
  assert.deepEqual(statuses, ['script_requested', 'script_timeout', 'handler_missing']);
});

test('diagnostic failures cannot interrupt the Pixel or duplicate it', async t => {
  const b = browser(t), ad = await isolatedPixel();
  ad.configureAdMeasurement(meta, () => { throw Error('analytics unavailable'); });
  ad.adEvent('$pageview', voting); ad.adEvent('$pageview', {screen:'home'});
  assert.equal(b.scripts.length, 1);
  assert.equal(b.win.fbq.queue.filter(c => c[2] === 'PageView').length, 2);
});

// Shape of the live paid URL, using made-up identifiers. utm_term is added
// at delivery. A second campaign identifier must not break the initial view.
const campaign = 'utm_source=fb&utm_medium=paid_social&utm_campaign=onechange_blue_static_202612&utm_content=C33&campaign_id=111111111111111111&adset_id=222222222222222222&ad_id=333333333333333333&placement=Facebook_Feed&site_source_name=fb&utm_term=222222222222222222&fbclid=Click_123';
function simulatedHistory(b) {
  const calls = [];
  b.win.history = {
    state: { index: 7 },
    replaceState(state, title, href) {
      calls.push({ state, title, href, cookie: b.doc.cookie, scripts: b.scripts.length });
      b.url.href = href;
    },
  };
  return calls;
}
for (const [label, path, extra, status] of [
  ['comparison', '/c/example', 'utm_id=111111111111111111', 'removed_utm_id'],
  ['homepage', '/welcome', 'utm_id=111111111111111111_v2_s01&utm_source_platform=meta', 'removed_utm_id_and_other_tags'],
  ['feed', '/', 'utm_id=1&utm_id=2', 'removed_utm_id'],
  ['another marketing field', '/c/example', 'mibextid=opaque', 'removed_other_marketing_tags'],
  ['encoded unexpected value', '/c/example', 'utm_id=private%40example.org', 'removed_utm_id'],
]) test('paid landing removes extra fields before Pixel startup on ' + label, async t => {
  const b = browser(t, path + '?' + extra + '&' + campaign), ad = await isolatedPixel();
  const calls = simulatedHistory(b), statuses = [], initial = b.url.href;
  assert.equal(pixelSafeLocation(initial), false);
  const page = path === '/welcome' ? { screen:'home' } : voting;
  ad.adEvent('$pageview', page);
  ad.configureAdMeasurement(meta, s => statuses.push(s));
  assert.deepEqual(calls, [{state:b.win.history.state,title:'',href:'https://onechange.me'+path+'?'+campaign,cookie:'',scripts:0}]);
  assert.equal(b.url.href, calls[0].href);
  assert.equal(pixelSafeLocation(b.url.href), true);
  assert.deepEqual(acquisitionFromUrl(b.url.href), acquisitionFromUrl(initial));
  assert.match(b.doc.cookie, /^_fbc=fb\.1\.\d+\.Click_123;/);
  assert.equal(b.scripts.length, 1);
  const queue = b.win.fbq.queue;
  assert.deepEqual(queue.filter(c=>c[0]==='trackSingle').map(c=>c[2]),
    page===voting ? ['PageView','ViewContent'] : ['PageView']);
  b.win.fbq.callMethod = () => {};
  b.scripts[0].onload();
  ad.adEvent('guest_opinion_selected', { guest_vote_count: 1 });
  assert.deepEqual(statuses, [status, 'script_requested', 'script_ready']);
  assert.equal(calls.length, 1);
  assert.equal(b.scripts.length, 1);
  assert.doesNotMatch(JSON.stringify(queue), /private|Click_123|opaque/);
  assert.equal(sanitizeProperties({pixel_status:status}).pixel_status,status);
});

test('all previously safe campaign links are untouched with configuration ready first', async t => {
  const b=browser(t,'/c/example?'+campaign), calls=simulatedHistory(b), ad=await isolatedPixel();
  ad.configureAdMeasurement(meta);
  ad.adEvent('$pageview', voting);
  assert.equal(calls.length,0);
  assert.equal(b.scripts.length,1);
  assert.equal(b.win.fbq.queue.filter(c=>c[2]==='PageView').length,1);
});

for(const [label, suffix, path='/c/example', config=meta, opts={}] of [
  ['unrecognized key','&extra=opaque'],['email','&email=personal%40example.org'],
  ['auth token','&token=secret'],['draft','&draft=private'],['auth error','&error=INVALID_TOKEN'],
  ['login continuation','#continue=private'],['unsafe click','&fbclid=private%40example.org'],
  ['unsafe campaign value','&utm_term=private%40example.org'],['test traffic','&analytics_test=qa'],
  ['staging','',undefined,{...meta,browser:false}],['ineligible','',undefined,{...meta,eligible:false}],
  ['opt-out','',undefined,meta,{deny:true}],['DNT','',undefined,meta,{navigator:{doNotTrack:'1'}}],
  ['GPC','',undefined,meta,{navigator:{globalPrivacyControl:true}}],
  ['private referrer','',undefined,meta,{referrer:'https://onechange.me/auth/confirm?token=secret'}],
  ['auth path','','/auth/confirm'],['account','','/account'],['uploader','','/create'],
  ['private results','','/your-comparisons/example'],
]) test('extra paid fields cannot bypass ' + label, async t => {
  const b=browser(t,path+'?'+campaign+'&utm_id=111'+suffix,opts);
  const calls=simulatedHistory(b), ad=await isolatedPixel(), original=b.url.href;
  ad.configureAdMeasurement(config);
  ad.adEvent('$pageview',voting);
  assert.equal(b.url.href, original);
  assert.equal(calls.length,0);
  assert.equal(b.scripts.length,0);
  assert.equal(b.doc.cookie,'');
  assert.equal(b.win.fbq,undefined);
});

for(const failure of ['blocked','ignored']) test('URL cleanup fails closed when replaceState is '+failure, async t => {
  const b=browser(t,'/c/example?'+campaign+'&utm_id=111'), ad=await isolatedPixel(), statuses=[];
  b.win.history={replaceState(){if(failure==='blocked')throw Error('restricted')}};
  ad.configureAdMeasurement(meta,s=>statuses.push(s));
  ad.adEvent('$pageview',voting);
  assert.deepEqual(statuses,['unexpected_parameter']);
  assert.equal(b.scripts.length,0);
  assert.equal(b.doc.cookie,'');
});
