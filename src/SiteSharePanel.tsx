import { track } from './analytics';
import { sharingUrl } from './acquisition';
import { useEffect, useState } from 'react';
import { Check, Copy, PaperPlaneTilt } from '@phosphor-icons/react';
import { renderSiteShareCard } from './shareCard';

export function SiteSharePanel() {
  const [card,setCard]=useState<{url:string;blob:Blob}|null>(null),[copied,setCopied]=useState(false),[error,setError]=useState(''),[retry,setRetry]=useState(0),[showLink,setShowLink]=useState(false);
  const url=sharingUrl(location.origin);
  useEffect(()=>{let active=true,objectUrl='';setError('');setCard(null);renderSiteShareCard().then(blob=>{if(active){objectUrl=URL.createObjectURL(blob);setCard({url:objectUrl,blob});}}).catch(()=>{if(active)setError('The image couldn’t load. You can still copy the link.');});return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};},[retry]);
  async function copy(){try{await navigator.clipboard.writeText(url); track('share_completed', { method: 'copy_link', purpose: 'site' });setCopied(true);setError('');}catch{setShowLink(true);setError('Select the link below and copy it.');}}
  async function share(){try{const file=card?new File([card.blob],'one-change-invitation.png',{type:'image/png'}):null;await navigator.share({title:'OneChange',text:'For a change, ask a human. Give an opinion on one change and help someone decide.',url,...(file&&navigator.canShare?.({files:[file]})?{files:[file]}:{})});track('share_completed', { method: 'native_share', purpose: 'site' });}catch(e){if((e as Error).name!=='AbortError')setError('Try Copy invitation link.');}}
  return <div className="share-panel"><p className="dialog-copy">Know someone with opinions? Send them OneChange.</p>
    <div className="share-send-actions"><button className="primary" onClick={copy}>{copied?<Check size={19}/>:<Copy size={19}/>}<span aria-live="polite">{copied?'Copied. Bring them in!':'Copy invitation link'}</span></button>{typeof navigator.share==='function'&&<button className="share-native" onClick={share}><PaperPlaneTilt size={19}/>Send to a friend</button>}</div>
    {error&&<div className="error" role="alert">{error}{!card&&<button className="text-button" onClick={()=>setRetry(v=>v+1)}>Try the image again</button>}</div>}
    <details className="share-link-details" open={showLink} onToggle={e=>setShowLink(e.currentTarget.open)}><summary>View link</summary><input className="manual-link" aria-label="Link to OneChange" readOnly value={url} onFocus={e=>e.target.select()}/></details>
    <div className="share-card-preview site-card-preview">{card?<img src={card.url} alt="OneChange invitation: For a change, ask a human. A new look. A big decision. Original and proposed dark red lipstick on Lena. See what people think before you decide."/>:<p role="status">{error?'The image couldn’t load.':'Getting your invitation ready…'}</p>}</div>
  </div>;
}
