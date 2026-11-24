import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, DownloadSimple, LinkSimple } from '@phosphor-icons/react';
import { readResponse, type Comparison } from './comparison';
import { comparisonLink, renderShareCard, type SharePurpose } from './shareCard';

export function SharePanel({ item, initialPurpose = 'opinion' }: { item: Comparison; initialPurpose?: SharePurpose }) {
  const [purpose, setPurpose] = useState(initialPurpose), [copied, setCopied] = useState(false), [error, setError] = useState('');
  const [snapshot, setSnapshot] = useState<{ item: Comparison; at: Date } | null>(null), [card, setCard] = useState<{ url: string; blob: Blob } | null>(null), [retry, setRetry] = useState(0);
  const url = comparisonLink(location.origin, item.id, purpose);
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
  async function copy() { try { await navigator.clipboard.writeText(url); setCopied(true); setError(''); } catch { setError('Select the link in the box and copy it.'); } }
  async function nativeShare() {
    try {
      const file = card ? new File([card.blob], `one-change-${purpose}.png`, { type: 'image/png' }) : null;
      await navigator.share({ title: item.description, text: purpose === 'results' ? 'Here’s what people thought.' : 'Good change? You tell us.', url, ...(file && navigator.canShare?.({ files: [file] }) ? { files: [file] } : {}) });
    } catch (e) { if ((e as Error).name !== 'AbortError') setError('Try Save image, then Copy link.'); }
  }
  return <div className="share-panel"><p className="dialog-copy">{purpose === 'results' ? 'Show a friend how people voted on this change.' : item.isOwner ? 'Ask a friend what they think of your change.' : `Ask a friend what they think of ${item.name}’s change.`}</p>
    <div className="segmented share-purpose" role="group" aria-label="What to share"><button aria-pressed={purpose === 'opinion'} onClick={() => { setPurpose('opinion'); setCopied(false); }}>Ask a friend</button><button aria-pressed={purpose === 'results'} onClick={() => { setPurpose('results'); setCopied(false); }}>Share results</button></div>
    <div className="share-card-preview">{card ? <img src={card.url} alt={`${purpose === 'results' ? 'Result snapshot' : 'Opinion request'}: ${item.description}. Original and AI edit side by side.${purpose === 'results' && snapshot ? ` ${snapshot.item.total} ${snapshot.item.total === 1 ? 'vote' : 'votes'}.` : ''}`} /> : <p role="status">{error ? 'The image couldn’t load.' : 'Getting the image ready…'}</p>}</div>
    <div className="share-card-actions"><a className={`text-button ${!card ? 'disabled-link' : ''}`} aria-disabled={!card} href={card?.url} download={`one-change-${item.id}-${purpose}.png`}><DownloadSimple size={18} />Save image</a>{typeof navigator.share === 'function' && <button className="text-button" onClick={nativeShare}>Share <ArrowUpRight size={17} /></button>}</div>
    <label className="field link-field"><span>{purpose === 'results' ? 'Link to the latest results' : 'Link to this look'}</span><div><LinkSimple size={18} /><input readOnly value={url} onFocus={e => e.target.select()} /></div></label>
    <button className="primary full" onClick={copy}>{copied ? <Check size={19} /> : <Copy size={19} />}{copied ? 'Copied. Pass it on!' : 'Copy link'}</button>
    <p className="share-context">{purpose === 'results' ? 'The image shows votes so far. The link always opens the latest results.' : 'Friends can open this look and vote on the change.'}</p>
    {error && <p className="error" role="alert">{error}<button className="text-button" onClick={() => { setError(''); setRetry(v => v + 1); }}>Try again</button></p>}
  </div>;
}
