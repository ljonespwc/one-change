import { ArrowClockwise, PaperPlaneTilt, Smiley, SmileyWink, Sparkle } from '@phosphor-icons/react';
import type { Participation } from './comparison';
import './feed-empty.css';

export function FeedEmpty({ participation, hasBrowsed, busy, onCheck, onCreate, onResults, onShare }: {
  participation: Participation | null;
  hasBrowsed: boolean;
  busy: boolean;
  onCheck: () => void;
  onCreate: () => void;
  onResults: () => void;
  onShare: () => void;
}) {
  const hasVoted = (participation?.votesGiven ?? 0) > 0;
  const caughtUp = hasBrowsed || hasVoted;
  const hasLook = !!participation?.activeLook;
  const canCreate = participation?.unlocked && !hasLook;

  return <main className="feed-empty" aria-labelledby="empty-title">
    <div className="feed-empty-copy">
      <h1 id="empty-title">{caughtUp ? <>All caught up.<br/><span>Still curious?</span></> : <>Ready to<br/><span>weigh in?</span></>}</h1>
      <p className="feed-empty-intro">{caughtUp ? 'Your next opinion could help someone make up their mind.' : 'Your outside perspective could help someone feel more sure about a new look.'}</p>
      <div className="feed-empty-status">
        <span className="feed-empty-status-icon" aria-hidden="true"><Smiley size={25} weight="duotone"/></span>
        <div>
          <h2>{caughtUp ? 'No new changes for you right now.' : 'Nothing to vote on just yet.'}</h2>
          <p>{hasLook ? 'Your change can still collect votes. See how it’s doing.' : canCreate ? 'Got a change in mind? Now it’s your turn.' : hasVoted ? 'Your opinions are saved. Check back for something new.' : caughtUp ? 'Check back for something new.' : 'Check back for new changes, or invite someone who has one in mind.'}</p>
        </div>
      </div>
      <div className="feed-empty-actions">
        {hasLook || canCreate ? <>
          <button className="primary" onClick={hasLook ? onResults : onCreate}>{hasLook ? 'See your results' : 'Get opinions'}</button>
          <button className="text-button" onClick={onCheck} disabled={busy}><ArrowClockwise size={18} aria-hidden="true"/>{busy ? 'Checking…' : 'Check again'}</button>
        </> : <>
          <button className="primary" onClick={onCheck} disabled={busy}><ArrowClockwise size={19} aria-hidden="true"/>{busy ? 'Checking…' : 'Check again'}</button>
          <button className="text-button" onClick={onShare}><PaperPlaneTilt size={19} aria-hidden="true"/>Invite someone</button>
        </>}
      </div>
    </div>

    <div className="feed-empty-art" aria-label="Nat comparing her original hairstyle with proposed curtain bangs">
      <div className="feed-empty-halo" aria-hidden="true"/>
      <span className="feed-empty-question"><Sparkle size={19} weight="fill" aria-hidden="true"/>Curtain bangs... good idea?</span>
      <div className="feed-empty-photos">
        <figure className="feed-empty-photo before">
          <div className="feed-empty-photo-window"><img src="/images/marketing/20261128/nat-original.webp" width="768" height="1024" alt="Nat with long dark hair, before adding bangs" draggable={false}/></div>
          <figcaption>Original photo</figcaption>
        </figure>
        <figure className="feed-empty-photo after">
          <div className="feed-empty-photo-window"><img src="/images/marketing/20261128/nat-proposed.webp" width="768" height="1024" alt="Nat in the same selfie with curtain bangs framing her face" draggable={false}/></div>
          <figcaption><span>Proposed change</span></figcaption>
        </figure>
      </div>
      <div className="feed-empty-reaction" aria-hidden="true"><span><SmileyWink size={32} weight="duotone"/></span>You tell us.</div>
      <Sparkle className="feed-empty-sparkle" size={35} weight="duotone" aria-hidden="true"/>
    </div>
  </main>;
}
