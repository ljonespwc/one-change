import { analyticsConfig, type AnalyticsEnv } from './analytics.ts';
import { sanitizeProperties, type AnalyticsProperties } from '../src/analyticsPolicy.ts';
import { cleanMeasurementContext, registrationEventId, publicationEventId, type MeasurementContext } from '../src/measurementPolicy.ts';

export type ConversionEnv = AnalyticsEnv & { DB: D1Database; AUTH_SECRET: string; META_PIXEL_ID?: string; META_CAPI_TOKEN?: string; META_TRACKING_ENABLED?: string; META_TEST_EVENT_CODE?: string };
export function metaConfig(request: Request, env: ConversionEnv) {
  const environment = analyticsConfig(request, { ...env, POSTHOG_PROJECT_TOKEN: 'phc_validation' });
  const enabled = environment.enabled && env.META_TRACKING_ENABLED === 'true' && /^\d{8,25}$/.test(env.META_PIXEL_ID || '');
  const eligible = (request as Request & {cf?: {country?: string}}).cf?.country === 'US';
  return enabled ? { enabled: true, eligible, pixelId: env.META_PIXEL_ID, browser: env.ANALYTICS_ENVIRONMENT === 'production' } : { enabled: false };
}
export function requestMeasurement(request: Request): MeasurementContext {
  let raw: unknown;
  try { const header = request.headers.get('X-OC-Measurement') || ''; if (header.length <= 6000) raw = JSON.parse(header); } catch { /* Optional metadata. */ }
  const context = cleanMeasurementContext(raw);
  if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return { properties: {}, sourcePath: '/', disabled: true };
  // Only trusted Cloudflare geography can enable U.S. measurement.
  if ((request as Request & {cf?: {country?: string}}).cf?.country !== 'US' || request.headers.get('cookie')?.split(';').some(part => part.trim() === 'oc_ad_measurement=deny')) delete context.ads;
  if (context.ads) {
    context.ads.userAgent = request.headers.get('user-agent')?.slice(0,512);
    const ip = request.headers.get('cf-connecting-ip');
    if (ip && /^[0-9a-f:.]{3,45}$/i.test(ip)) context.ads.ip = ip;
  }
  return context;
}
async function registrationKey(env: ConversionEnv, email: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.AUTH_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(email.trim().toLowerCase()));
  return 'oc-acquisition:' + Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,'0')).join('');
}
/** Reuse expiring verification storage to carry a sign-in's context between browsers. */
export async function rememberSignIn(request: Request, env: ConversionEnv, email: string) {
  try {
    const context = requestMeasurement(request);
    if (!analyticsConfig(request, env).enabled && !metaConfig(request, env).enabled) return;
    const now = new Date(), id = await registrationKey(env,email);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM verification WHERE id=? OR (identifier='oc-acquisition' AND expiresAt<?)").bind(id,now.toISOString()),
      env.DB.prepare('INSERT INTO verification(id,identifier,value,expiresAt,createdAt,updatedAt) VALUES(?,?,?,?,?,?)')
        .bind(id,'oc-acquisition',JSON.stringify(context),new Date(now.getTime()+600_000).toISOString(),now.toISOString(),now.toISOString()),
    ]);
  } catch { /* Measurement must not prevent sign-in or email delivery. */ }
}
async function stableUuid(value: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));
  bytes[6] = (bytes[6] & 15) | 80; bytes[8] = (bytes[8] & 63) | 128;
  const h = Array.from(bytes.slice(0,16), b=>b.toString(16).padStart(2,'0')).join('');
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
}
async function capturePostHog(request: Request, env: ConversionEnv, userId: string, event: string, eventId: string, context: MeasurementContext, properties: AnalyticsProperties = {}) {
  const config = analyticsConfig(request,env);
  if (!config.enabled || context.disabled) return;
  const common = sanitizeProperties({ ...context.properties, ...properties, distinct_id: `oc_user_${userId}`, environment: env.ANALYTICS_ENVIRONMENT,
    is_test: !!context.testRun || env.ANALYTICS_ENVIRONMENT !== 'production', ...(context.testRun ? {test_run:context.testRun} : {}),
    ...(context.sessionId ? {$session_id:context.sessionId} : {}), $process_person_profile:true, $geoip_disable:true, source:'server',
    $current_url: new URL(context.sourcePath,request.url).origin + context.sourcePath });
  const batch: Array<Record<string,unknown>> = [];
  if (event === 'registration_completed' && context.distinctId) batch.push({ event:'$identify', uuid:await stableUuid(`identify:${userId}:${context.distinctId}`), properties:{...common,$anon_distinct_id:context.distinctId} });
  batch.push({event,uuid:await stableUuid(eventId),properties:{...common,$insert_id:eventId},timestamp:new Date().toISOString()});
  try { const response=await fetch('https://us.i.posthog.com/batch/', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({api_key:config.token,batch}),signal:AbortSignal.timeout(2500)}); if (!response.ok) console.warn('PostHog conversion rejected',response.status); } catch { /* Fail open. */ }
}
async function captureMeta(request: Request, env: ConversionEnv, eventName: string, eventId: string, context: MeasurementContext) {
  if (!metaConfig(request,env).enabled || !metaConfig(request,env).eligible || !env.META_CAPI_TOKEN || !context.ads?.enabled || context.disabled || !context.ads.userAgent) return;
  const test = !!context.testRun || env.ANALYTICS_ENVIRONMENT !== 'production';
  if (test && !env.META_TEST_EVENT_CODE) return;
  const ads = context.ads;
  const user_data = { client_user_agent:ads.userAgent, ...(ads.ip ? {client_ip_address:ads.ip}:{}), ...(ads.fbc ? {fbc:ads.fbc}:{}), ...(ads.fbp ? {fbp:ads.fbp}:{}) };
  if (!ads.ip && !ads.fbc && !ads.fbp) return;
  const data = [{event_name:eventName,event_id:eventId,event_time:Math.floor(Date.now()/1000),action_source:'website',event_source_url:new URL(context.sourcePath,request.url).href,user_data}];
  try { const response=await fetch(`https://graph.facebook.com/v27.0/${env.META_PIXEL_ID}/events`, {method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${env.META_CAPI_TOKEN}`},body:JSON.stringify({data,...(test ? {test_event_code:env.META_TEST_EVENT_CODE}:{})}),signal:AbortSignal.timeout(2500)}); if (!response.ok) console.warn('Meta conversion rejected',response.status); } catch { /* Fail open. */ }
}
export async function registrationCreated(request: Request, env: ConversionEnv, user: {id:string;email:string;emailVerified:boolean}) {
  if (!user.emailVerified) return;
  try {
    const current = requestMeasurement(request);
    if (current.disabled) return;
    const id = await registrationKey(env,user.email);
    const stored = await env.DB.prepare("DELETE FROM verification WHERE id=? AND identifier='oc-acquisition' AND expiresAt>? RETURNING value").bind(id,new Date().toISOString()).first<{value:string}>();
    const context: MeasurementContext = stored ? JSON.parse(stored.value) : current;
    // An opt-out on the completing browser overrides the originating browser.
    if (request.headers.get('cookie')?.includes('oc_ad_measurement=deny')) delete context.ads;
    const eventId = registrationEventId(user.id);
    await Promise.all([capturePostHog(request,env,user.id,'registration_completed',eventId,context),captureMeta(request,env,'CompleteRegistration',eventId,context)]);
  } catch { /* Never fail an account creation because of reporting. */ }
}
export async function publicationCompleted(request: Request, env: ConversionEnv, userId: string, comparisonId: string) {
  try {
    const context = requestMeasurement(request), eventId = publicationEventId(userId,comparisonId);
    await Promise.all([capturePostHog(request,env,userId,'change_published',eventId,context,{comparison_id:comparisonId}),captureMeta(request,env,'ChangePublished',eventId,context)]);
  } catch { /* Never fail publication because of reporting. */ }
}
