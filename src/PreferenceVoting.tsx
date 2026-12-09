import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowsOut, Check } from '@phosphor-icons/react';
import type { Comparison } from './comparison';
import { ComparisonImage } from './ComparisonImage';
import { ImageViewer } from './create/ImageViewer';
import { ReactionCharacter, useCharacterMotion } from './ReactionCharacter';
import { preferenceKeys, preferenceLabels, preferencePercentages, type Preference } from './preferences';
import { animatePreference } from './animatePreference';
import './preferences.css';

export function PreferenceFace({ choice, colour = true, play }: { choice: Preference; colour?: boolean; play?: number }) {
  return <span className={`preference-face preference-face-${choice}`} data-preference-face={choice} data-colour={colour}>
    <ReactionCharacter index={choice === 'neither' ? 2 : 3} variant="button" play={play} />
  </span>;
}

export function PreferenceVoting({ item, showResults = false, disabled = false, repeat = false, reaction, onVote }: {
  item: Comparison; showResults?: boolean; disabled?: boolean; repeat?: boolean;
  reaction?: { rating: number; sequence: number } | null; onVote?: (rating: number) => void;
}) {
  const [enlarged, setEnlarged] = useState<'original' | 'edited' | null>(null);
  const region = useRef<HTMLElement>(null), animatedSequence = useRef(0);
  const motion = useCharacterMotion();
  const choice = item.myVote === null ? null : preferenceKeys[item.myVote + 1];
  const percentages = preferencePercentages(item.counts);
  const locked = disabled || !onVote || (!repeat && (item.myVote !== null || !!item.isOwner));
  useLayoutEffect(() => {
    if (!reaction || animatedSequence.current === reaction.sequence) return;
    animatedSequence.current = reaction.sequence;
    if (!motion || !region.current) return;
    return animatePreference(region.current, preferenceKeys[reaction.rating + 1]);
  }, [reaction, motion]);
  function vote(index: number) { if (!locked) onVote?.(index - 1); }
  function percentage(index: number) {
    return <strong className="preference-pill-percent">{percentages[index]}<span>%</span></strong>;
  }
  function face(value: Preference) {
    return <PreferenceFace choice={value} colour={choice === value} play={choice === value ? reaction?.sequence : undefined} />;
  }
  return <section className="preference-vote" ref={region} aria-label="Choose your preference">
    <div className="photo-pair preference-photos">
      {(['original', 'edited'] as const).map((side, position) => {
        const index = position * 2, label = preferenceLabels[index];
        return <figure key={side} className={`preference-${side}`}>
          <figcaption><span className={`photo-label ${side === 'edited' ? 'edited-label' : ''}`}>{label}</span></figcaption>
          <div className="preference-photo" data-photo={side} data-chosen={choice === side} data-neutral={choice === 'neither'}>
            <div className="photo-window" style={{ aspectRatio: item.framing?.ratio || 1 }}><ComparisonImage item={item} side={side} priority /></div>
            <span className="preference-halo" aria-hidden="true" />
            <button type="button" className="preference-photo-button" aria-pressed={choice === side} aria-disabled={locked}
              aria-label={showResults ? `${label}: ${percentages[index]} percent${choice === side ? ', your choice' : ''}` : `Prefer ${label.toLowerCase()}`}
              onClick={() => vote(index)}>
              <span className="preference-choice-pill">{face(side)}<span className="preference-pill-copy">
                {choice === side && <Check size={16} weight="bold" aria-hidden="true" />}{showResults ? percentage(index) : 'Prefer this'}
              </span></span>
            </button>
            <button type="button" className="preference-enlarge" aria-label={`Enlarge ${label.toLowerCase()}`} aria-haspopup="dialog" onClick={() => setEnlarged(side)}><ArrowsOut size={20} weight="bold" aria-hidden="true" /></button>
          </div>
        </figure>;
      })}
    </div>
    <div className="preference-neutral-slot">
      <button className="preference-neutral" type="button" aria-pressed={choice === 'neither'} aria-disabled={locked} onClick={() => vote(1)}
        aria-label={showResults ? `No preference: ${percentages[1]} percent${choice === 'neither' ? ', your choice' : ''}` : 'No preference'}>
        {face('neither')}<span>No preference</span><span className="preference-pill-copy">{choice === 'neither' && <Check size={17} weight="bold" aria-hidden="true" />}{showResults && percentage(1)}</span>
      </button>
    </div>
    <p className="sr-only" role="status">{showResults ? `${choice ? `You chose ${preferenceLabels[item.myVote! + 1]}. ` : ''}${preferenceLabels.map((label, index) => `${label}: ${percentages[index]} percent`).join('. ')}.` : ''}</p>
    {enlarged && <ImageViewer label={enlarged === 'original' ? 'Original photo' : 'Proposed change'} close={() => setEnlarged(null)} frame={{ ratio: item.framing?.ratio || 1, image: <ComparisonImage item={item} side={enlarged} /> }} />}
  </section>;
}
