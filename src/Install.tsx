import { useState, useSyncExternalStore, type RefObject } from 'react';
import { ArrowSquareOut, Butterfly, Check, CopySimple, DotsThree, DownloadSimple, Export, PlusSquare } from '@phosphor-icons/react';
import { installGuide, installLabel, type Guide } from './installGuide';
import { comparisonReturnPath } from './onboarding';
import './install.css';

const displayMode = matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay)');
export function standalone() {
  return displayMode.matches || (navigator as Navigator & {standalone?: boolean}).standalone === true;
}

interface InstallOffer extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'}>;
}

const guide = installGuide(navigator.userAgent, navigator.maxTouchPoints);

// Chromium can offer installation before React mounts, including on page load.
// Retain the event only in this document, until an explicit user gesture.
const changes = new EventTarget();
let pendingOffer: InstallOffer | null = null;
let installed = false;
function changed() { changes.dispatchEvent(new Event('change')); }
function markInstalled() {
  installed = true;
  pendingOffer = null;
  changed();
}
window.addEventListener('beforeinstallprompt', event => {
  const next = event as InstallOffer;
  if (installed || standalone() || typeof next.prompt !== 'function') return;
  event.preventDefault();
  pendingOffer = next;
  changed();
});
window.addEventListener('appinstalled', markInstalled);
function subscribe(update: () => void) {
  changes.addEventListener('change', update);
  displayMode.addEventListener('change', update);
  return () => {
    changes.removeEventListener('change', update);
    displayMode.removeEventListener('change', update);
  };
}
function snapshot() {
  return installed || standalone() ? 'installed' : pendingOffer;
}

export function useInstall(onGuide: () => void, dirtyDraft: RefObject<boolean>) {
  const state = useSyncExternalStore(subscribe, snapshot);
  const offer = state === 'installed' ? null : state;
  const [prompting, setPrompting] = useState(false);
  const [protectDraft, setProtectDraft] = useState(false);

  async function install() {
    // A native prompt can relaunch the app in a separate window.
    setProtectDraft(dirtyDraft.current);
    if (dirtyDraft.current || !offer) return onGuide();
    // Each offer is single-use. Call it in the original click's activation.
    pendingOffer = null;
    changed();
    setPrompting(true);
    try {
      await offer.prompt();
      if ((await offer.userChoice).outcome === 'accepted') markInstalled();
    } catch {
      if (guide) onGuide();
    } finally {
      setPrompting(false);
    }
  }

  const label = installLabel(guide);
  const button = state !== 'installed' && (guide || offer) ?
    <button type="button" className="install-button" onClick={install} disabled={prompting}
      aria-label={label} title={label} aria-haspopup={offer ? undefined : 'dialog'}>
      <Butterfly aria-hidden="true" size={22} weight="duotone" /><span>{label}</span>
    </button> : null;
  return { button, guide: protectDraft ? 'draft' : guide, label, prompting } as const;
}

function CopyLink() {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  // Never transfer campaign, draft or authentication tokens through the clipboard.
  const url = location.origin + (comparisonReturnPath(location.pathname + location.search) || '/');
  async function copy() {
    try { await navigator.clipboard.writeText(url); setState('copied'); }
    catch { setState('manual'); }
  }
  return state === 'manual' ?
    <input aria-label="Copy this link" className="manual-link" readOnly value={url} onFocus={e => e.target.select()} autoFocus /> :
    <button type="button" className="primary full" onClick={copy} aria-live="polite">
      {state === 'copied' ? <><Check /> Link copied</> : <><CopySimple /> Copy link</>}
    </button>;
}

export function InstallGuide({ kind, saveVotes }: {kind: Guide | 'draft'; saveVotes?: () => void}) {
  if (kind === 'draft') return <p className="dialog-copy">Finish saving your change first, then try again so you don’t lose your photos or edits.</p>;
  const external = kind === 'external-ios' || kind === 'external-android';
  const browser = kind === 'external-ios' ? 'Safari' : 'Chrome';
  const apple = kind === 'ios' || kind === 'ios-chrome';
  return <>
    <p className="dialog-copy">{external ? `Open this page in ${browser} to add OneChange to your Home Screen.`
      : apple || kind === 'android' ? 'Tap the butterfly to jump straight into voting.' : 'Click the butterfly to jump straight into voting.'}</p>
    {saveVotes && <div className="install-save">
      Your votes are still in this browser. <button type="button" onClick={saveVotes}>Sign in to save them first</button>
    </div>}
    <ol className="install-steps">
      {external ? <>
        <li><DotsThree /><span>Open the browser menu and choose <strong>Open in browser</strong>, or copy the link into {browser}.</span></li>
        <li><ArrowSquareOut /><span>In {browser}, open the OneChange menu and choose <strong>Add to Home Screen</strong>.</span></li>
      </> : apple ? <>
        <li><Export /><span>Tap <strong>Share</strong> {kind === 'ios-chrome' ? 'beside the address bar in Chrome.' : 'in Safari. You may need to open the page menu first.'}</span></li>
        <li><PlusSquare /><span>Choose <strong>Add to Home Screen</strong>. Scroll down or tap <strong>View More</strong> if needed.</span></li>
        <li><Check /><span>Leave <strong>Open as Web App</strong> on if shown, then tap <strong>Add</strong>.</span></li>
      </> : kind === 'dock' ? <>
        <li><Export /><span>In Safari, click <strong>Share</strong> or open the <strong>File</strong> menu.</span></li>
        <li><PlusSquare /><span>Choose <strong>Add to Dock</strong>, then click <strong>Add</strong>.</span></li>
      </> : <>
        <li><DotsThree /><span>Open the browser menu beside the address bar.</span></li>
        <li><DownloadSimple /><span>{kind === 'android' ?
          <>Choose <strong>Install app</strong>, <strong>Install and create shortcut</strong> or <strong>Add to Home screen</strong>, then tap <strong>Install</strong>.</> :
          kind === 'edge' ? <>Open <strong>Apps</strong> and choose <strong>Install OneChange</strong> or <strong>Install this site as an app</strong>.</> :
          <>Choose <strong>Cast, save, and share</strong>, then <strong>Install page as app</strong>.</>}</span></li>
      </>}
    </ol>
    {external && <CopyLink />}
  </>;
}
