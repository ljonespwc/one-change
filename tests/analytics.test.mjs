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
