import { cleanPaidLanding, metaCookie, pixelLocationIssue, pixelSafeLocation, registrationEventId } from './measurementPolicy.ts';
import type { AnalyticsEvent, AnalyticsProperties, PixelStatus } from './analyticsPolicy';

type Choice = 'allow' | 'deny' | 'unset' | 'blocked';
type Pixel = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; push?: Pixel; loaded: boolean; version: string };
declare global { interface Window { fbq?: Pixel; _fbq?: Pixel } }
export type MetaConfig = { enabled: boolean; pixelId?: string; browser?: boolean; eligible?: boolean };
let config: MetaConfig = { enabled:false }, initialized = false;
let currentPage: AnalyticsProperties | undefined;
const registrationSent = new Set<string>();
const consentKey = 'onechange-ad-measurement-v1', lifetime = 365 * 24 * 60 * 60_000;
const entryClick = new URLSearchParams(location.search).get('fbclid');
const testTraffic = new URLSearchParams(location.search).has('analytics_test');
export function trackingBlocked() { return navigator.doNotTrack === '1' || (navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl === true; }
export function adChoice(): Choice {
  if (trackingBlocked()) return 'blocked';
  try { const saved = JSON.parse(localStorage.getItem(consentKey) || 'null'); if (saved && Date.now()-saved.at >= 0 && (saved.choice === 'deny' || Date.now()-saved.at < lifetime) && ['allow','deny'].includes(saved.choice)) return saved.choice; } catch { /* Storage is optional. */ }
  return config.eligible ? 'allow' : 'unset';
}
function cookie(name: string) { return document.cookie.split(';').map(v=>v.trim()).find(v=>v.startsWith(`${name}=`))?.slice(name.length+1); }
function setCookie(name: string, value: string, seconds: number, domain = '') {
  document.cookie = `${name}=${value}; Path=/; SameSite=Lax; Max-Age=${seconds}${location.protocol === 'https:' ? '; Secure' : ''}${domain ? `; Domain=${domain}` : ''}`;
}
type Diagnostic = (status: PixelStatus, page: AnalyticsProperties) => void;
let report: Diagnostic | undefined;
const reported = new Set<PixelStatus>();
function diagnose(status: PixelStatus, page = currentPage) {
  if (!report || !page || reported.has(status)) return;
  try {
    const choice = adChoice();
    if (choice === 'deny' || choice === 'blocked') return;
    reported.add(status);
    report(status, page);
  } catch { /* Diagnostics must never interrupt advertising. */ }
}
export function configureAdMeasurement(next: MetaConfig, diagnostic?: Diagnostic) {
  config = next;
  report = diagnostic;
  if (!currentPage) return;
  if (adChoice() === 'allow') adEvent('$pageview', currentPage);
  else {
    const reason = pixelBlock();
    if (reason) diagnose(reason);
  }
}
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
function pixelBlock(): PixelStatus | undefined {
  if (testTraffic) return 'test_traffic';
  if (!config.enabled) return 'disabled';
  if (!config.eligible) return 'region_ineligible';
  if (!config.browser) return 'browser_disabled';
  if (!config.pixelId) return 'missing_id';
  const issue = pixelLocationIssue(location.href);
  if (issue && issue !== 'unexpected_parameter') return issue;
  try {
    if (document.referrer) {
      const ref = new URL(document.referrer);
      if (ref.search || ref.hash || (ref.origin === location.origin && !pixelSafeLocation(ref.href))) return 'unsafe_referrer';
    }
  } catch { return 'unsafe_referrer'; }
  if (issue === 'unexpected_parameter') {
    if (adChoice() !== 'allow') return issue;
    try {
      const landing = cleanPaidLanding(location.href);
      if (!landing) return issue;
      // The SDK reads the actual address, even if given a sanitized event URL.
      window.history.replaceState(window.history.state, '', landing.href);
      if (location.href !== landing.href || !pixelSafeLocation(location.href)) return issue;
      diagnose(landing.status);
    } catch { return issue; }
  }
}
function loadScript(script: HTMLScriptElement) {
  const page = currentPage;
  const timer = window.setTimeout(() => diagnose('script_timeout', page), 10000);
  script.onload = () => {
    window.clearTimeout(timer);
    diagnose(typeof window.fbq?.callMethod === 'function' ? 'script_ready' : 'handler_missing', page);
  };
  script.onerror = () => {
    window.clearTimeout(timer);
    diagnose('script_error', page);
  };
  try { document.head.appendChild(script); }
  catch (error) { window.clearTimeout(timer); throw error; }
}
function pixel(): Pixel | undefined {
  const reason = pixelBlock();
  if (reason || adChoice() !== 'allow') {
    window.fbq?.('consent','revoke');
    if (reason) diagnose(reason);
    return;
  }
  adContext();
  if (!initialized) {
    if (!window.fbq) {
      const fn = function(...args: unknown[]) { if(fn.callMethod) fn.callMethod(...args); else fn.queue.push(args); } as Pixel;
      fn.queue=[];fn.loaded=true;fn.version='2.0';fn.push=fn;window.fbq=fn;window._fbq=fn;
    }
    window.fbq('consent','revoke');
    window.fbq('set','autoConfig',false,config.pixelId);
    window.fbq('init',config.pixelId);
    const script = document.createElement('script');script.async=true;script.src='https://connect.facebook.net/en_US/fbevents.js';script.referrerPolicy='origin';
    loadScript(script);
    initialized=true;
    diagnose('script_requested');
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
  } catch { diagnose('init_error'); }
}
export function adRegistration(userId: string, createdAt?: string) {
  const age = Date.now()-Date.parse(createdAt || '');
  if (!Number.isFinite(age) || age<0 || age>600_000 || registrationSent.has(userId)) return;
  try { const fbq=pixel(); if (fbq) { fbq('trackSingle',config.pixelId,'CompleteRegistration',{}, {eventID:registrationEventId(userId)});registrationSent.add(userId); } } catch { diagnose('init_error'); }
}
