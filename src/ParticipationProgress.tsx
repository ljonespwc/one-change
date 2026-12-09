import { useEffect, useRef, useState } from 'react';
import { CheckCircle, LockSimple, Sparkle } from '@phosphor-icons/react';
import type { Participation } from './comparison';

export function ParticipationProgress({value,onCreate,compact=false}: {value:Participation|null;onCreate:()=>void;compact?:boolean}) {
  const votes=value?.votesGiven ?? 0, unlocked=value?.unlocked ?? false;
  const active=value?.activeLook;
  const progress=value?.progressToNextTarget ?? 0;
  const remaining=unlocked?5-progress:Math.max(0,10-votes);
  const capped=!!active && active.feedLimit>=200;
  const previous=useRef<{id:string;target:number}|null>(null);
  const [earnedTarget,setEarnedTarget]=useState<number|null>(null);

  useEffect(()=>{
    const last=previous.current;
    previous.current=active?{id:active.id,target:active.feedLimit}:null;
    setEarnedTarget(null);
    if(!active || last?.id!==active.id || active.feedLimit<=last.target)return;
    setEarnedTarget(active.feedLimit);
    const timer=window.setTimeout(()=>setEarnedTarget(null),4000);
    return ()=>window.clearTimeout(timer);
  },[active?.id,active?.feedLimit]);

  const completedGroup=earnedTarget!==null && progress===0;
  const shownProgress=completedGroup?5:progress;
  const heading=!unlocked
    ? `Vote on ${remaining} more ${remaining===1?'change':'changes'} to unlock your first upload.`
    : !active ? 'You’ve unlocked free posting.'
    : earnedTarget!==null ? `Your opinion target is now ${earnedTarget}`
    : capped ? 'Your target is set to 200 opinions'
    : `Give ${remaining}${progress?' more':''} ${remaining===1?'opinion':'opinions'} to raise your target to ${Math.min(200,active.feedLimit+5)}`;

  return <section className={`participation-card ${compact?'compact':''} ${unlocked?'unlocked':''} ${active?'has-change':''} ${earnedTarget!==null?'reward-earned':''}`} aria-label="Your voting progress">
    <span className="participation-icon" aria-hidden="true">{!unlocked?<LockSimple size={22} weight="duotone"/>:capped || earnedTarget!==null?<CheckCircle size={24} weight="duotone"/>:<Sparkle size={24} weight="duotone"/>}</span>
    <div className="participation-copy">
      <strong aria-live="polite" aria-atomic="true">{heading}</strong>
      {unlocked && !active && <p>Get opinions on a change you’re considering.</p>}
      {capped && <p>Your shared link can still receive opinions.</p>}
      {active && !capped && <div className="participation-progress">
        <div className="participation-steps" role="progressbar" aria-label="Opinions given toward your next five" aria-valuemin={0} aria-valuemax={5} aria-valuenow={shownProgress} aria-valuetext={completedGroup?`Five opinions completed; your target is now ${earnedTarget}`:`${progress} of 5 opinions given; ${remaining} more raises your target to ${Math.min(200,active.feedLimit+5)}`}>
          {Array.from({length:5},(_,i)=><span key={i} className={i<shownProgress?'filled':''}/>) }
        </div>
        <span className="participation-step-count" aria-hidden="true">{shownProgress} of 5 {completedGroup?'complete':'given'}</span>
      </div>}
      {!unlocked && <div className="participation-meter" role="progressbar" aria-label="Progress to first upload" aria-valuemin={0} aria-valuemax={10} aria-valuenow={Math.min(10,votes)}><span style={{width:`${Math.min(10,votes)*10}%`}}/></div>}
    </div>
    {active && <dl className="participation-totals">
      <div><dt>Opinions received</dt><dd>{active.total.toLocaleString()}</dd></div>
      <div><dt>Current target</dt><dd>{active.feedLimit}</dd></div>
    </dl>}
    {unlocked && !active && <button className="text-button" onClick={onCreate}>Create my change</button>}
  </section>;
}
