import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Read the same public settings as the app. No pageview or conversion is sent.
const environment = process.argv[2];
assert.ok(['staging', 'production'].includes(environment), 'Specify staging or production');
const config = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
const origin = config.env[environment].vars.APP_ORIGIN;
const response = await fetch(new URL('/api/analytics/config', origin), {
  redirect: 'error', signal: AbortSignal.timeout(10000),
});
assert.equal(response.status, 200, 'Analytics configuration is unavailable');
const { enabled, token, environment: actual, meta } = await response.json();
assert.equal(actual, environment, 'Wrong or missing analytics environment');
assert.ok(enabled === true && /^phc_[a-zA-Z0-9]+$/.test(token), 'PostHog configuration missing');
assert.ok(meta?.enabled === true && meta.pixelId === '2664792614036750', 'OneChange Meta dataset missing');
assert.equal(meta.browser, environment === 'production', 'Wrong Meta browser mode');
// Eligibility depends on the request country and is separate from enablement.
console.log(`${environment} has the OneChange PostHog and Meta configuration`);
