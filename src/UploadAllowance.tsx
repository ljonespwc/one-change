import { useEffect } from 'react';
import { Clock } from '@phosphor-icons/react';
import type { Library } from './comparison';

export function UploadAllowance({library,refresh}:{library:Library;refresh:()=>void}) {
  useEffect(()=>{
    if(!library.nextPostAt)return;
    const timer=window.setTimeout(refresh,Math.max(1000,Math.min(2147483647,Date.parse(library.nextPostAt)-Date.now()+1000)));
    return ()=>window.clearTimeout(timer);
  },[library.nextPostAt,refresh]);
  if(!library.nextPostAt)return null;
  const when=new Date(library.nextPostAt).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
  return <section className="upload-allowance at-limit" aria-label="Posting limit">
    <span className="allowance-symbol" aria-hidden="true"><Clock size={26} weight="duotone"/></span>
    <div><strong>You’ve posted three changes in the past 24 hours.</strong><p>You can post again {when}.</p></div>
  </section>;
}
