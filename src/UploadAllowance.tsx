import { useEffect } from 'react';
import { CalendarBlank, Clock } from '@phosphor-icons/react';
import type { Library } from './comparison';

function when(value:string) {return new Date(value).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});}
export function UploadAllowance({library,refresh}:{library:Library;refresh:()=>void}) {
  const remaining=Math.max(0,library.monthlyLimit-library.monthlyUsed), blocked=!!library.nextPostAt;
  useEffect(()=>{
    const due=Math.min(Date.parse(library.monthlyResetsAt),library.nextPostAt?Date.parse(library.nextPostAt):Infinity);
    const timer=window.setTimeout(refresh,Math.max(1000,Math.min(2147483647,due-Date.now()+1000)));
    return ()=>window.clearTimeout(timer);
  },[library.monthlyResetsAt,library.nextPostAt,refresh]);
  return <section className={`upload-allowance ${blocked?'at-limit':''}`} aria-label="Your posting allowance">
    <span className="allowance-symbol" aria-hidden="true">{blocked?<Clock size={26} weight="duotone"/>:<CalendarBlank size={26} weight="duotone"/>}</span>
    <div><strong>{blocked?'You’ve used your posts for now.':`${remaining} ${remaining === 1 ? 'change' : 'changes'} left this month`}</strong>
      <p>{blocked?`You can post again ${when(library.nextPostAt!)}.`:`Resets ${when(library.monthlyResetsAt)}.`}</p>
      {blocked && <p>{library.monthlyUsed>=library.monthlyLimit?`You’ve posted ${library.monthlyLimit} changes this month.`:`You’ve posted ${library.dailyLimit} changes in the past 24 hours.`} You can still give opinions and share your results.</p>}
    </div>
  </section>;
}
