import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react';
import { ArrowBendLeftUp, ArrowsOut, Check, CornersOut, Sparkle } from '@phosphor-icons/react';
import type { Comparison } from './comparison';
import { ComparisonImage } from './ComparisonImage';
import { ImageViewer } from './create/ImageViewer';
import { ReactionCharacter, useCharacterMotion } from './ReactionCharacter';
import { preferenceKeys, preferenceLabels, preferencePercentages, type Preference } from './preferences';
import { animatePreference } from './animatePreference';
import type { VoteThanks } from './voteThanks';
import './preferences.css';

export function PreferenceFace({ choice, colour = true, play, preload }: { choice: Preference; colour?: boolean; play?: number; preload?: boolean }) {
  return <span className={`preference-face preference-face-${choice}`} data-preference-face={choice} data-colour={colour}>
    <ReactionCharacter index={choice === 'neither' ? 2 : 3} preload={preload} play={play} />
  </span>;
}

function SelectionEffects({ neutral = false }: { neutral?: boolean }) {
  return <>
    {!neutral && <span className="preference-sheen" aria-hidden="true" />}
    <span className="preference-brackets" aria-hidden="true">
      {[0, 1, 2, 3].map(index => <CornersOut key={index} weight="bold" viewBox="24 24 80 80" className={`preference-corner preference-corner-${index}`} />)}
    </span>
    <span className={`preference-accents${neutral ? ' preference-accents-centre' : ''}`} aria-hidden="true">
      {[0, 1, 2, 3].map(index => <Sparkle key={index} size={20} weight="fill" className={`preference-accent preference-accent-${index}`} />)}
    </span>
  </>;
}

export function PreferenceVoting({ item, showResults = false, disabled = false, repeat = false, animateSelection = false, inviteVote = false, reaction, onVote }: {
  item: Comparison; showResults?: boolean; disabled?: boolean; repeat?: boolean;
  animateSelection?: boolean; inviteVote?: boolean;
  reaction?: { rating: number; sequence: number; thanks: VoteThanks } | null; onVote?: (rating: number) => void;
}) {
  const [enlarged, setEnlarged] = useState<'original' | 'edited' | null>(null);
  const thankYou = reaction?.thanks;
  const region = useRef<HTMLElement>(null), animatedSequence = useRef(0);
  const motion = useCharacterMotion();
  const choice = item.myVote === null ? null : preferenceKeys[item.myVote + 1];
  const percentages = preferencePercentages(item.counts);
  const locked = disabled || !onVote || (!repeat && (item.myVote !== null || !!item.isOwner));
  // Measure each scene separately, including the hidden incoming pair.
  // Layout offsets ignore scroll and the transforms used during a transition.
  useLayoutEffect(() => {
    const panel = region.current;
    if (!inviteVote || !panel) return;
    function measure() {
      let top = 0;
      for (let el: HTMLElement | null = panel; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
      panel?.style.setProperty('--vote-top', top + 'px');
    }
    measure();
    const observer = new ResizeObserver(measure);
    document.querySelectorAll('.app-header, .participation-wrap, .shared-introduction, .comparison-scene .intro')
      .forEach(element => observer.observe(element));
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [inviteVote]);
  useLayoutEffect(() => {
    if (!reaction || animatedSequence.current === reaction.sequence) return;
    animatedSequence.current = reaction.sequence;
    if (!animateSelection || !showResults || !region.current) return;
    return animatePreference(region.current, preferenceKeys[reaction.rating + 1], motion);
  }, [reaction, motion, animateSelection, showResults]);
  function vote(index: number) { if (!locked) onVote?.(index - 1); }
  function percentage(index: number) {
    return <strong className="preference-pill-percent">{percentages[index]}<span>%</span></strong>;
  }
  function face(value: Preference) {
    return <PreferenceFace choice={value} preload={animateSelection && (!showResults || repeat)} colour={choice === value || (inviteVote && !showResults)} play={choice === value ? reaction?.sequence : undefined} />;
  }
  return <section className={`preference-vote${animateSelection ? ' preference-arcade' : ''}${inviteVote ? ' preference-inviting' : ''}`} data-results={showResults} ref={region} aria-label="Choose your preference">
    <div className="photo-pair preference-photos" style={{ '--photo-ratio': item.framing?.ratio || 1 } as CSSProperties}>
      {(['original', 'edited'] as const).map((side, position) => {
        const label = preferenceLabels[position * 2];
        return <figure key={side} className={`preference-${side}`}>
          <figcaption><span className={`photo-label ${side === 'edited' ? 'edited-label' : ''}`}>{label}</span></figcaption>
          <div className="preference-photo" data-photo={side} data-chosen={choice === side}>
            <div className="photo-window" style={{ aspectRatio: item.framing?.ratio || 1 }}><ComparisonImage item={item} side={side} priority /></div>
            {animateSelection && <SelectionEffects />}
            <button type="button" className="preference-photo-zoom" aria-label={`Enlarge ${label.toLowerCase()}`} aria-haspopup="dialog" onClick={() => setEnlarged(side)}>
              <span className="preference-enlarge" aria-hidden="true"><ArrowsOut size={20} weight="bold" /></span>
            </button>
          </div>
        </figure>;
      })}
    </div>
    <div className="preference-choices" role="group" aria-label="Your preference">
      {preferenceKeys.map((value, index) => {
        const label = preferenceLabels[index];
        const photoArrow = inviteVote && value !== 'neither' ? <ArrowBendLeftUp className="preference-photo-arrow" weight="bold" aria-hidden="true" focusable="false" /> : null;
        const button = <button key={value} type="button" data-choice={value} className={`preference-choice-pill preference-${value}`} aria-pressed={choice === value} aria-disabled={locked}
          aria-label={showResults ? `${label}: ${percentages[index]} percent${choice === value ? ', your choice' : ''}` : value === 'neither' ? label : `Prefer ${label.toLowerCase()}`}
          onClick={() => vote(index)}>
          {value === 'original' && photoArrow}{face(value)}<span className="preference-pill-copy">
            {choice === value && <Check size={16} weight="bold" aria-hidden="true" />}{showResults ? percentage(index) : value === 'neither' ? label : 'Prefer this'}
          </span>
          {value === 'edited' && photoArrow}
        </button>;
        return animateSelection ? <div key={value} className={`preference-choice-shell preference-${value}`}>
          {button}{value === 'neither' && <SelectionEffects neutral />}
        </div> : button;
      })}
    </div>
    <p className="sr-only" role="status">{showResults ? `${inviteVote && thankYou ? `${thankYou.text}${/[.!?]$/.test(thankYou.text) ? '' : '.'} ` : ''}${choice ? `You chose ${preferenceLabels[item.myVote! + 1]}. ` : ''}${preferenceLabels.map((label, index) => `${label}: ${percentages[index]} percent`).join('. ')}.` : ''}</p>
    {enlarged && <ImageViewer label={enlarged === 'original' ? 'Original photo' : 'Proposed change'} close={() => setEnlarged(null)} frame={{ ratio: item.framing?.ratio || 1, image: <ComparisonImage item={item} side={enlarged} /> }} />}
  </section>;
}
