import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeProperties, sanitizeEvent, safePath, createViewTracker } from '../src/analyticsPolicy.ts';
import { analyticsConfig } from '../worker/analytics.ts';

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
