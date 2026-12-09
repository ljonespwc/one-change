import { track } from './analytics';
import { sharingUrl } from './acquisition';
import { useEffect, useState } from 'react';
import { Check, Copy, PaperPlaneTilt } from '@phosphor-icons/react';
import { readResponse, type Comparison } from './comparison';
import { renderShareCard, type SharePurpose } from './shareCard';

export function SharePanel({ item, initialPurpose = 'opinion' }: { item: Comparison; initialPurpose?: SharePurpose }) {
  const [purpose, setPurpose] = useState(initialPurpose), [copied, setCopied] = useState(false), [error, setError] = useState(''), [showLink, setShowLink] = useState(false);
  const [snapshot, setSnapshot] = useState<{ item: Comparison; at: Date } | null>(null), [card, setCard] = useState<{ url: string; blob: Blob } | null>(null), [retry, setRetry] = useState(0);
  const url = sharingUrl(location.origin, item.id, purpose);
  useEffect(() => {
    let active = true; setSnapshot(null); setError('');
    fetch(`/api/comparisons/${item.id}`).then(readResponse<Comparison>).then(fresh => { if (active) setSnapshot({ item: fresh, at: new Date() }); }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [item.id, retry]);
  useEffect(() => {
    let active = true, objectUrl = ''; setCard(null);
    if (snapshot) renderShareCard(snapshot.item, purpose, snapshot.at).then(blob => {
      if (!active) return; objectUrl = URL.createObjectURL(blob); setCard({ url: objectUrl, blob });
    }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [snapshot, purpose]);
  async function copy() { try { await navigator.clipboard.writeText(url); track('share_completed', { method: 'copy_link', purpose, comparison_id: item.id, own_change: !!item.isOwner }); setCopied(true); setError(''); } catch { setShowLink(true); setError('Select the link below and copy it.'); } }
  async function nativeShare() {
    try {
      const file = card ? new File([card.blob], `one-change-${purpose}.png`, { type: 'image/png' }) : null;
      await navigator.share({ title: item.description, text: purpose === 'results' ? 'Here’s which look people preferred.' : 'Which do you prefer?', url, ...(file && navigator.canShare?.({ files: [file] }) ? { files: [file] } : {}) });
      track('share_completed', { method: 'native_share', purpose, comparison_id: item.id, own_change: !!item.isOwner });
    } catch (e) { if ((e as Error).name !== 'AbortError') setError('Try Copy link.'); }
  }
  return <div className="share-panel">
    <div className="segmented share-purpose" role="group" aria-label="What to share"><button aria-pressed={purpose === 'opinion'} onClick={() => { setPurpose('opinion'); setCopied(false); }}>Get opinions</button><button aria-pressed={purpose === 'results'} onClick={() => { setPurpose('results'); setCopied(false); }}>Share results</button></div>
    <p className="dialog-copy">{purpose === 'results' ? 'Send the results so far. The link opens the latest votes.' : item.isOwner ? 'Send both photos and find out which look a friend prefers.' : `Send ${item.name}’s photos and find out which look a friend prefers.`}</p>
    <div className="share-send-actions"><button className="primary" onClick={copy}>{copied ? <Check size={19} /> : <Copy size={19} />}<span aria-live="polite">{copied ? 'Copied. Pass it on!' : 'Copy link'}</span></button>{typeof navigator.share === 'function' && <button className="share-native" onClick={nativeShare}><PaperPlaneTilt size={19} />Send to a friend</button>}</div>
    {error && <div className="error" role="alert">{error}{!card && <button className="text-button" onClick={() => { setError(''); setRetry(v => v + 1); }}>Try the image again</button>}</div>}
    <details className="share-link-details" open={showLink} onToggle={e => setShowLink(e.currentTarget.open)}><summary>View link</summary><input className="manual-link" aria-label={purpose === 'results' ? 'Link to the latest results' : 'Link to this change'} readOnly value={url} onFocus={e => e.target.select()} /></details>
    <div className="share-card-preview">{card ? <img src={card.url} alt={`${purpose === 'results' ? 'Result snapshot' : 'Opinion request'}: ${item.description}. Original and proposed change side by side.${purpose === 'results' && snapshot ? ` ${snapshot.item.total} ${snapshot.item.total === 1 ? 'vote' : 'votes'}.` : ''}`} /> : <p role="status">{error ? 'The image couldn’t load.' : 'Getting the image ready…'}</p>}</div>
  </div>;
}
