import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, DownloadSimple, LinkSimple } from '@phosphor-icons/react';
import { renderSiteShareCard } from './shareCard';

export function SiteSharePanel() {
  const [card,setCard]=useState<{url:string;blob:Blob}|null>(null),[copied,setCopied]=useState(false),[error,setError]=useState(''),[retry,setRetry]=useState(0);
  const url=new URL('/',location.origin).href;
  useEffect(()=>{let active=true,objectUrl='';setError('');setCard(null);renderSiteShareCard().then(blob=>{if(active){objectUrl=URL.createObjectURL(blob);setCard({url:objectUrl,blob});}}).catch(()=>{if(active)setError('The image couldn’t load. You can still copy the link.');});return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};},[retry]);
  async function copy(){try{await navigator.clipboard.writeText(url);setCopied(true);}catch{setError('Select the link below and copy it.');}}
  async function share(){try{const file=card?new File([card.blob],'one-change-invitation.png',{type:'image/png'}):null;await navigator.share({title:'One Change',text:'A haircut? New glasses? Rate one change and help someone decide. Come try One Change.',url,...(file&&navigator.canShare?.({files:[file]})?{files:[file]}:{})});}catch(e){if((e as Error).name!=='AbortError')setError('Try saving the image and copying the link.');}}
  return <div className="share-panel"><p className="dialog-copy">Know someone with opinions? Bring them in.</p><div className="share-card-preview site-card-preview">{card?<img src={card.url} alt="One Change invitation: Good change? You tell us. Original and AI edit of a hairstyle, with an invitation to rate looks."/>:<p role="status">{error?'The image couldn’t load.':'Getting your invitation ready…'}</p>}</div>
    <div className="share-card-actions"><a className={`text-button ${!card?'disabled-link':''}`} aria-disabled={!card} href={card?.url} download="one-change-invitation.png"><DownloadSimple size={18}/>Save image</a>{typeof navigator.share==='function'&&<button className="text-button" onClick={share}>Share <ArrowUpRight size={17}/></button>}</div>
    <label className="field link-field"><span>Link to One Change</span><div><LinkSimple size={18}/><input readOnly value={url} onFocus={e=>e.target.select()}/></div></label><button className="primary full" onClick={copy}>{copied?<Check size={19}/>:<Copy size={19}/>} {copied?'Copied. Bring them in!':'Copy invitation link'}</button>
    <p className="share-context">This opens the voting feed, so friends can jump in and rate a look.</p>{error&&<p className="error" role="alert">{error}<button className="text-button" onClick={()=>setRetry(v=>v+1)}>Try the image again</button></p>}
  </div>;
}
