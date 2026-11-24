import { ArrowClockwise, ArrowRight, PaperPlaneTilt, Smiley, SmileyWink, Sparkle } from '@phosphor-icons/react';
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
      <p className="feed-empty-kicker"><Sparkle size={18} weight="fill" aria-hidden="true"/> A little what-if.</p>
      <h1 id="empty-title">{caughtUp ? <>All caught up.<br/><span>Still curious?</span></> : <>Small change.<br/><span>Big opinions.</span></>}</h1>
      <p className="feed-empty-intro">A new haircut. Different glasses. One change, and a little help deciding.</p>
      <div className="feed-empty-status">
        <span className="feed-empty-status-icon" aria-hidden="true"><Smiley size={25} weight="duotone"/></span>
        <div>
          <h2>No new looks to rate right now.</h2>
          <p>{hasLook ? 'Your look can still collect votes. See how it’s doing.' : canCreate ? 'Got a change in mind? Now it’s your turn.' : hasVoted ? 'Your votes are saved. Check back for more looks.' : 'Check back soon for fresh before-and-afters.'}</p>
        </div>
      </div>
      <div className="feed-empty-actions">
        {hasLook || canCreate ? <>
          <button className="primary" onClick={hasLook ? onResults : onCreate}>{hasLook ? 'See your results' : 'Try a Look'}<ArrowRight size={19} aria-hidden="true"/></button>
          <button className="text-button" onClick={onCheck} disabled={busy}><ArrowClockwise size={18} aria-hidden="true"/>{busy ? 'Checking…' : 'Check again'}</button>
        </> : <>
          <button className="primary" onClick={onCheck} disabled={busy}><ArrowClockwise size={19} aria-hidden="true"/>{busy ? 'Checking…' : 'Check for new looks'}</button>
          <button className="text-button" onClick={onShare}><PaperPlaneTilt size={19} aria-hidden="true"/>Bring a friend</button>
        </>}
      </div>
    </div>

    <div className="feed-empty-art" aria-label="A hairstyle what-if: dark hair changed to copper">
      <div className="feed-empty-halo" aria-hidden="true"/>
      <span className="feed-empty-question"><Sparkle size={19} weight="fill" aria-hidden="true"/>What if I went copper?</span>
      <div className="feed-empty-photos">
        <figure className="feed-empty-photo before">
          <div className="feed-empty-photo-window"><img src="/images/jules-copper-hair-pair.webp" alt="Dark, wavy hair before the colour change" draggable={false}/></div>
          <figcaption>Original<span aria-hidden="true">01</span></figcaption>
        </figure>
        <figure className="feed-empty-photo after">
          <div className="feed-empty-photo-window"><img src="/images/jules-copper-hair-pair.webp" alt="The same hairstyle edited to a copper colour" draggable={false}/></div>
          <figcaption><span><Sparkle size={14} weight="fill" aria-hidden="true"/> AI edit</span><span aria-hidden="true">02</span></figcaption>
        </figure>
      </div>
      <div className="feed-empty-reaction" aria-hidden="true"><span><SmileyWink size={32} weight="duotone"/></span>You tell us.</div>
      <Sparkle className="feed-empty-sparkle" size={35} weight="duotone" aria-hidden="true"/>
    </div>
  </main>;
}
