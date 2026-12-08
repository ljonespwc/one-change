import { metaCookie, pixelSafeLocation, registrationEventId } from './measurementPolicy';
import type { AnalyticsEvent, AnalyticsProperties } from './analyticsPolicy';

type Choice = 'allow' | 'deny' | 'unset' | 'blocked';
type Pixel = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; push?: Pixel; loaded: boolean; version: string };
declare global { interface Window { fbq?: Pixel; _fbq?: Pixel } }
export type MetaConfig = { enabled: boolean; pixelId?: string; browser?: boolean; eligible?: boolean };
let config: MetaConfig = { enabled:false }, initialized = false, memoryChoice: Choice = 'unset';
let currentPage: AnalyticsProperties | undefined;
const listeners = new Set<() => void>(), registrationSent = new Set<string>();
const consentKey = 'onechange-ad-measurement-v1', lifetime = 365 * 24 * 60 * 60_000;
const entryClick = new URLSearchParams(location.search).get('fbclid');
const testTraffic = new URLSearchParams(location.search).has('analytics_test');
export function trackingBlocked() { return navigator.doNotTrack === '1' || (navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl === true; }
export function adChoice(): Choice {
  if (trackingBlocked()) return 'blocked';
  if (memoryChoice !== 'unset') return memoryChoice;
  try { const saved = JSON.parse(localStorage.getItem(consentKey) || 'null'); if (saved && Date.now()-saved.at >= 0 && (saved.choice === 'deny' || Date.now()-saved.at < lifetime) && ['allow','deny'].includes(saved.choice)) return saved.choice; } catch { /* Storage is optional. */ }
  return config.eligible ? 'allow' : 'unset';
}
export const measurementSnapshot = () => `${config.enabled ? 'enabled' : 'disabled'}:${config.eligible ? 'eligible' : 'ineligible'}:${adChoice()}`;
export function subscribeMeasurement(listener: () => void) { listeners.add(listener); return () => {listeners.delete(listener);}; }
function notify() { listeners.forEach(listener=>listener()); }
function cookie(name: string) { return document.cookie.split(';').map(v=>v.trim()).find(v=>v.startsWith(`${name}=`))?.slice(name.length+1); }
function setCookie(name: string, value: string, seconds: number, domain = '') {
  document.cookie = `${name}=${value}; Path=/; SameSite=Lax; Max-Age=${seconds}${location.protocol === 'https:' ? '; Secure' : ''}${domain ? `; Domain=${domain}` : ''}`;
}
export function chooseAdMeasurement(choice: 'allow' | 'deny') {
  memoryChoice = choice;
  try { localStorage.setItem(consentKey,JSON.stringify({choice,at:Date.now()})); } catch { /* Keep this page's choice. */ }
  try { setCookie('oc_ad_measurement',choice,lifetime/1000); } catch { /* Optional cookies. */ }
  if (choice === 'deny' || trackingBlocked()) {
    window.fbq?.('consent','revoke');
    for (const name of ['_fbp','_fbc']) for (const domain of ['',location.hostname,`.${location.hostname}`]) { try {setCookie(name,'',0,domain);} catch { /* Optional cookies. */ } }
  } else if (currentPage) adEvent('$pageview',currentPage);
  notify();
}
export function configureAdMeasurement(next: MetaConfig) { config = next; notify(); if (currentPage && adChoice() === 'allow') adEvent('$pageview',currentPage); }
export function adContext() {
  if (!config.enabled || !config.eligible || adChoice() !== 'allow') return undefined;
  try {
    if (entryClick && /^[a-zA-Z0-9_-]{1,500}$/.test(entryClick)) {
      const old = cookie('_fbc');
      if (!old || !old.endsWith(`.${entryClick}`)) setCookie('_fbc',`fb.1.${Date.now()}.${entryClick}`,lifetime/1000);
    }
    const fbc=cookie('_fbc'),fbp=cookie('_fbp');
    return { enabled:true as const,...(fbc && metaCookie.test(fbc) ? {fbc}:{}),...(fbp && metaCookie.test(fbp) ? {fbp}:{}) };
  } catch { return {enabled:true as const}; }
}
function safeDocument() {
  if (!pixelSafeLocation(location.href)) return false;
  try { if (document.referrer) {const ref = new URL(document.referrer); if (ref.search || ref.hash || ref.origin===location.origin && !pixelSafeLocation(ref.href)) return false;} } catch {return false;}
  return true;
}
function pixel(): Pixel | undefined {
  if (!config.enabled || !config.eligible || !config.browser || !config.pixelId || adChoice() !== 'allow' || testTraffic || !safeDocument()) {window.fbq?.('consent','revoke');return;}
  adContext();
  if (!initialized) {
    if (!window.fbq) {
      const fn = function(...args: unknown[]) { if(fn.callMethod) fn.callMethod(...args); else fn.queue.push(args); } as Pixel;
      fn.queue=[];fn.loaded=true;fn.version='2.0';fn.push=fn;window.fbq=fn;window._fbq=fn;
    }
    window.fbq('consent','revoke');
    window.fbq('set','autoConfig',false,config.pixelId);
    window.fbq('init',config.pixelId);
    const script = document.createElement('script');script.async=true;script.src='https://connect.facebook.net/en_US/fbevents.js';script.referrerPolicy='origin';document.head.appendChild(script);
    initialized=true;
  }
  window.fbq?.('consent','grant');
  return window.fbq;
}
export function adEvent(event: AnalyticsEvent, properties: AnalyticsProperties = {}) {
  if (event === '$pageview') currentPage=properties;
  try {
    const fbq = pixel(); if (!fbq) return;
    if (event === '$pageview') {
      fbq('trackSingle',config.pixelId,'PageView',{}, {eventID:crypto.randomUUID()});
      if (properties.screen==='voting') fbq('trackSingle',config.pixelId,'ViewContent',{}, {eventID:crypto.randomUUID()});
    } else if (event==='guest_opinion_selected' && [1,5].includes(Number(properties.guest_vote_count))) {
      fbq('trackSingleCustom',config.pixelId,properties.guest_vote_count===1 ? 'FirstVote' : 'FiveVotes',{}, {eventID:crypto.randomUUID()});
    } else if (event==='change_published') fbq('trackSingleCustom',config.pixelId,'ChangePublished',{}, {eventID:properties.$insert_id});
    else if (event==='share_completed' && properties.own_change) fbq('trackSingleCustom',config.pixelId,'ShareChange',{}, {eventID:crypto.randomUUID()});
  } catch { /* Advertising cannot interrupt a product action. */ }
}
export function adRegistration(userId: string, createdAt?: string) {
  const age = Date.now()-Date.parse(createdAt || '');
  if (!Number.isFinite(age) || age<0 || age>600_000 || registrationSent.has(userId)) return;
  try { const fbq=pixel(); if (fbq) { fbq('trackSingle',config.pixelId,'CompleteRegistration',{}, {eventID:registrationEventId(userId)});registrationSent.add(userId); } } catch { /* Fail open. */ }
}
