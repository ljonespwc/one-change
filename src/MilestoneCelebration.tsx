import { useEffect, useRef } from 'react';
import { track } from './analytics';
import { Sparkle } from '@phosphor-icons/react';
import { Dialog } from './Dialog';
import { ComparisonImage } from './ComparisonImage';
import { ReactionCharacter } from './ReactionCharacter';
import './milestones.css';

import type { Milestone } from './milestones';

function postingDate(value: string) {
  return new Date(value).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
}

function MilestoneArt({ kind }: { kind: Milestone['kind'] }) {
  return <div className={`milestone-art milestone-art-${kind}`} aria-hidden="true">
    <span className="milestone-halo" />
    <ReactionCharacter index={kind === 'unlock' ? 4 : 3} variant="button" play={1} delay={180} />
    <Sparkle className="milestone-sparkle one" size={26} weight="fill" />
    <Sparkle className="milestone-sparkle two" size={18} weight="fill" />
    <span className="milestone-confetti one" /><span className="milestone-confetti two" /><span className="milestone-confetti three" />
  </div>;
}

export function MilestoneCelebration({ milestone, onClose, onCreate, onResults, onContinue }: {
  milestone: Milestone;
  onClose: () => void;
  onCreate: () => void;
  onResults: () => void;
  onContinue: () => void;
}) {
  const tracked = useRef(false);
  useEffect(() => { if (!tracked.current) { tracked.current = true; track('milestone_viewed', { milestone: milestone.kind }); } }, [milestone.kind]);
  function action(name: string, callback: () => void) { track('milestone_action', { milestone: milestone.kind, action: name }); callback(); }
  const completed = milestone.kind === 'complete' ? milestone : null;
  return <Dialog kind={`milestone-${milestone.kind}`} close={onClose}
    title={completed ? `${completed.item.total.toLocaleString()} opinions are in!` : 'Ten opinions given.\nNow it’s your turn.'}
    emblem={<MilestoneArt kind={milestone.kind} />}>
    <p className="dialog-copy milestone-copy">{completed
      ? 'Your change has finished its turn in the feed. See what people thought.'
      : 'You’ve unlocked your first change. Add two photos and find out what people think.'}</p>
    {completed && <div className="milestone-change">
      <div className="milestone-thumbnails">{(['original', 'edited'] as const).map(side =>
        <div className="photo-window" key={side}><ComparisonImage item={completed.item} side={side} /></div>)}</div>
      <p>{completed.item.description}</p>
    </div>}
    <div className="milestone-actions">
      <button className="primary full" onClick={() => action(completed ? 'results' : 'create', completed ? onResults : onCreate)}>{completed ? 'See your results' : 'Get opinions on your own change'}</button>
      <button className="text-button" onClick={() => action(completed && completed.postingEnabled && !completed.nextPostAt ? 'create' : 'continue', completed && completed.postingEnabled && !completed.nextPostAt ? onCreate : onContinue)}>{completed && completed.postingEnabled && !completed.nextPostAt ? 'Try another change' : 'Keep voting'}</button>
    </div>
    {completed && <p className="milestone-note">{!completed.postingEnabled ? 'Your shared link stays open. Posting another change isn’t available yet.' : completed.nextPostAt ? `You can post another change on ${postingDate(completed.nextPostAt)}.` : 'Your shared link stays open for more opinions.'}</p>}
  </Dialog>;
}

export function CompletedChangePrompt({ nextPostAt, postingEnabled = true, onCreate }: { nextPostAt?: string | null; postingEnabled?: boolean; onCreate: () => void }) {
  return <section className="completed-change-prompt" aria-labelledby="next-change-title">
    <span className="completed-change-art" aria-hidden="true"><Sparkle size={30} weight="duotone" /></span>
    <div><h2 id="next-change-title">Got another change in mind?</h2><p>{!postingEnabled ? 'Posting another change isn’t available yet. You can still share your results.' : nextPostAt ? `You can post again on ${postingDate(nextPostAt)}. Your results stay saved here.` : 'A different idea. A fresh set of opinions.'}</p></div>
    {postingEnabled && !nextPostAt && <button className="primary" onClick={onCreate}>Try another change</button>}
  </section>;
}
