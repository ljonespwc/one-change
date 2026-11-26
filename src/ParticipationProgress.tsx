import { ArrowRight, CheckCircle, LockSimple, Sparkle } from '@phosphor-icons/react';
import type { Participation } from './comparison';

export function ParticipationProgress({value,onCreate,onExtend,busy=false,compact=false}: {value:Participation|null;onCreate:()=>void;onExtend:()=>void;busy?:boolean;compact?:boolean}) {
  const votes=value?.votesGiven ?? 0, unlocked=value?.unlocked ?? false;
  const active=value?.activeLook, available=value?.availableExtensions ?? 0;
  const remaining=unlocked?10-votes%10:Math.max(0,10-votes);
  const capped=!!active && active.feedLimit>=200;
  const ready=!!active && available>0 && !capped;
  return <section className={`participation-card ${compact?'compact':''} ${unlocked?'unlocked':''}`} aria-label="Your voting progress">
    <span className="participation-icon" aria-hidden="true">{!unlocked?<LockSimple size={22} weight="duotone"/>:capped?<CheckCircle size={24} weight="duotone"/>:<Sparkle size={24} weight="duotone"/>}</span>
    <div className="participation-copy"><strong aria-live="polite">{!unlocked?`Vote on ${remaining} more ${remaining === 1 ? 'change' : 'changes'} to unlock your first upload.`:!active?'You’re ready to get opinions.':capped?'You’ve earned the full extension.':ready?'Ready to help your change get more votes.':`Vote on ${remaining} more ${remaining===1?'change':'changes'} to help yours get more votes.`}</strong>
      {capped && <p>Your link stays open for more votes.</p>}
      {!capped && (unlocked?!!active: true) && <div className="participation-meter" role="progressbar" aria-label={unlocked?'Progress to next extension':'Progress to first upload'} aria-valuemin={0} aria-valuemax={10} aria-valuenow={ready?10:unlocked?votes%10:Math.min(10,votes)}><span style={{width:`${(ready?10:unlocked?votes%10:Math.min(10,votes))*10}%`}}/></div>}
    </div>
    {unlocked && !active && <button className="text-button" onClick={onCreate}>Get opinions <ArrowRight size={17}/></button>}
    {ready && <button className="participation-claim" disabled={busy} onClick={onExtend}>{busy?'Extending…':'Extend by 10'}<Sparkle size={16}/></button>}
  </section>;
}
