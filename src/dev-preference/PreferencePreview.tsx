import { useEffect, useRef, useState } from 'react';
import { ArrowsOut, ArrowClockwise, Check, PaperPlaneTilt } from '@phosphor-icons/react';
import { AppFooter, AppHeader } from '../App';
import { ComparisonImage } from '../ComparisonImage';
import { ReactionCharacter, useCharacterMotion } from '../ReactionCharacter';
import { ImageViewer } from '../create/ImageViewer';
import { Dialog } from '../Dialog';
import { SiteSharePanel } from '../SiteSharePanel';
import { choiceLabels, example, previewResults, type Preference } from './fixture';

export function PreferencePreview() {
  const [choice, setChoice] = useState<Preference | null>(null);
  const [sequence, setSequence] = useState(0);
  const [resultsVisible, setResultsVisible] = useState(false);
  const [enlarged, setEnlarged] = useState<'original' | 'edited' | null>(null);
  const [share, setShare] = useState<'change' | 'site' | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [repeat, setRepeat] = useState(true);
  const [square, setSquare] = useState(false);
  const [staticReview, setStaticReview] = useState(false);
  const immediateChoice = useRef<Preference | null>(null);
  const originalButton = useRef<HTMLButtonElement>(null);
  const motion = useCharacterMotion() && !staticReview;
  const item = square ? { ...example, framing: { ...example.framing!, ratio: 1 } } : example;

  useEffect(() => {
    setResultsVisible(false);
    if (!choice) return;
    const timer = setTimeout(() => setResultsVisible(true), motion ? 180 : 0);
    return () => clearTimeout(timer);
  }, [choice, sequence, motion]);

  function vote(value: Preference) {
    if (immediateChoice.current && !repeat) return;
    immediateChoice.current = value;
    setChoice(value);
    setSequence(previous => previous + 1);
  }
  function reset(focus = false) {
    immediateChoice.current = null;
    setChoice(null); setResultsVisible(false);
    if (focus) {
      originalButton.current?.focus({ preventScroll: true });
      originalButton.current?.closest('section')?.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
    }
  }
  function face(value: Preference) {
    return <span className={`preference-face preference-face-${value}`} data-colour={choice === value}>
      {staticReview ? <img src={`/reactions/soft-sculpted/${value === 'neither' ? 'toss-up' : 'into-it'}/rest.webp`} alt="" /> :
        <ReactionCharacter index={value === 'neither' ? 2 : 3} variant="button" play={choice === value ? sequence : undefined} />}
    </span>;
  }

  return <div className="app-shell preference-review" data-static={staticReview} onClick={event => {
    // Non-review navigation goes to the existing full local app, never production.
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="/"]');
    if (link && !event.defaultPrevented) { event.preventDefault(); location.href = `http://127.0.0.1:3436${link.getAttribute('href')}`; }
  }}>
    <AppHeader path="/c/preference-maya" session={{ user: null, profile: null }} allowSignIn={false} onSignIn={() => {}} />
    <main className="comparison preference-comparison">
      <section className="intro"><h1>{item.description}</h1></section>
      <section className="preference-vote" aria-labelledby="preference-question">
        <h2 id="preference-question">Which look do you prefer?</h2>
        <div className="photo-pair preference-photos">
          {(['original', 'edited'] as const).map(side => <figure key={side} className={`preference-${side}`}>
            <figcaption><span className={`photo-label ${side === 'edited' ? 'edited-label' : ''}`}>{choiceLabels[side]}</span></figcaption>
            <div className="preference-photo" data-chosen={choice === side} data-acknowledged={choice === 'neither'} data-motion={motion}>
              <div className="photo-window" style={{ aspectRatio: item.framing!.ratio }}><ComparisonImage item={item} side={side} priority /></div>
              {(choice === side || choice === 'neither') && <span key={sequence} className="preference-flash" aria-hidden="true" />}
              <button ref={side === 'original' ? originalButton : undefined} type="button" className="preference-photo-button"
                aria-label={`Prefer ${choiceLabels[side].toLowerCase()}`} aria-pressed={choice === side}
                aria-disabled={!!choice && !repeat} onClick={() => vote(side)}>
                <span className="preference-choice-pill">{face(side)}<span>{choice === side ? <><Check size={16} weight="bold" aria-hidden="true" />Your choice</> : 'Prefer this'}</span></span>
              </button>
              <button type="button" className="preference-enlarge" aria-label={`Enlarge ${choiceLabels[side].toLowerCase()}`} aria-haspopup="dialog" onClick={() => setEnlarged(side)}><ArrowsOut size={20} weight="bold" aria-hidden="true" /></button>
            </div>
          </figure>)}
        </div>
        <div className="preference-under-photos">
          <div className="preference-neutral-slot">
            <button className="preference-neutral" type="button" aria-pressed={choice === 'neither'} aria-disabled={!!choice && !repeat} onClick={() => vote('neither')}>
              {face('neither')}<span>No preference</span>{choice === 'neither' && <Check size={17} weight="bold" aria-hidden="true" />}
            </button>
          </div>
          {choice && <div className="preference-results" data-visible={resultsVisible}>
            <div className="preference-percentages" aria-label="Opinion percentages">
              {previewResults(choice).map(result => <div key={result.key} className={`preference-percentage preference-${result.key}`}>
                <strong>{result.percent}<span>%</span></strong>
                <span className="preference-result-label">{result.label}</span>
                <span className="preference-you">{choice === result.key && <><Check size={12} weight="bold" aria-hidden="true" />You</>}</span>
              </div>)}
            </div>
            <p className="preference-total">100 opinions</p>
          </div>}
        </div>
        <p className="sr-only" role="status">{resultsVisible && choice ? `You chose ${choiceLabels[choice]}. ${previewResults(choice).map(result => `${result.label}: ${result.percent} percent`).join('. ')}. 100 opinions.` : ''}</p>
      </section>
      <div className="comparison-share"><button className="share-action" onClick={() => { setShare('change'); setCopied(false); setCopyError(false); }}><PaperPlaneTilt size={19} aria-hidden="true" />Send this change to a friend</button></div>
      {resultsVisible && <div className="preference-next"><button className="primary" onClick={() => reset(true)}>Next change</button></div>}
    </main>
    <AppFooter pathname="/c/preference-maya" onShare={() => setShare('site')} />
    <aside className="preference-review-tools" aria-label="Local review controls">
      <button className="text-button" onClick={() => reset(true)}><ArrowClockwise size={16} aria-hidden="true" />Reset this change</button>
      <label><input type="checkbox" checked={repeat} onChange={event => setRepeat(event.target.checked)} />Repeat voting</label>
      <label><input type="checkbox" checked={square} onChange={event => setSquare(event.target.checked)} />Square photos</label>
      <label><input type="checkbox" checked={staticReview} onChange={event => setStaticReview(event.target.checked)} />Reduced motion</label>
      <p>Local review · Illustrative results · Next change replays this example</p>
    </aside>
    {enlarged && <ImageViewer label={choiceLabels[enlarged]} close={() => setEnlarged(null)} frame={{ ratio: item.framing!.ratio, image: <ComparisonImage item={item} side={enlarged} /> }} />}
    {share && <Dialog title={share === 'site' ? 'Bring a friend' : 'Send this change to a friend'} close={() => setShare(null)}>
      {share === 'site' ? <SiteSharePanel /> : <div className="share-panel"><p>Share Maya’s change and get a friend’s take.</p><button className="primary" onClick={() => {
        void navigator.clipboard.writeText(`${location.origin}/c/preference-maya`).then(() => setCopied(true)).catch(() => setCopyError(true));
      }}>{copied ? 'Copied. Pass it on!' : 'Copy link'}</button>{copyError && <input aria-label="Change link" readOnly value={`${location.origin}/c/preference-maya`} onFocus={event => event.target.select()} />}</div>}
    </Dialog>}
  </div>;
}
