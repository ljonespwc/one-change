import { useRef, useState, type CSSProperties } from 'react';
import { ChartBar, Check, X } from '@phosphor-icons/react';
import { PreferenceVoting, PreferenceFace } from './PreferenceVoting';
import type { Comparison } from './comparison';
import './homepage.css';

// Illustrative homepage distributions only; never submitted or added to real votes.
const examples = [
  { id: 'maya-copper-curls', title: 'Go copper?', image: 'maya', ratio: 0.75, previewCounts: [13, 13, 74], color: '#f7dfd0', ink: '#8a4327' },
  { id: 'alex-clean-shave', title: 'Lose the beard?', image: 'alex', ratio: 0.75, previewCounts: [74, 14, 12], color: '#dceee3', ink: '#31654a' },
  { id: 'lou-fuller-lips', title: 'Fuller lips?', image: 'lou', ratio: 0.75, previewCounts: [52, 23, 25], color: '#f9e9bc', ink: '#795b19' },
  { id: 'mike-slimmer-shape', title: 'A slimmer shape?', image: 'mike', ratio: 0.75, previewCounts: [10, 10, 80], color: '#e1e9f9', ink: '#385c98' },
  { id: 'dalia-without-makeup', title: 'Without makeup?', image: 'dalia', ratio: 0.75, previewCounts: [29, 38, 33], color: '#e5defb', ink: '#6341a5' },
] as const;

const changeIdeas = [
  'Curtain bangs?', 'Grow a beard?', 'A whiter smile?', 'Go platinum?',
  'Bolder glasses?', 'A nose ring?', 'Try a pixie cut?', 'Red lipstick?',
  'A shoulder tattoo?', 'Let the gray show?', 'Just the moustache?', 'Lose the glasses?',
  'Go pink?', 'Fuller brows?', 'A shaved head?', 'A septum ring?',
  'Chop it to a bob?', 'Just stubble?', 'Winged eyeliner?', 'Go big with a tattoo?',
  'Try a hairpiece?', 'Bigger curls?', 'A stronger chin?', 'Ditch the goatee?',
  'Try cat-eye frames?', 'Remove a tattoo?', 'A smoother forehead?', 'A different nose?',
  'Fuller cheeks?', 'A facelift?',
] as const;

export const introductionKey = 'one-change-introduced';
export function hasSeenIntroduction() {
  try { return localStorage.getItem(introductionKey) === 'yes'; } catch { return false; }
}
export function saveIntroductionSeen() {
  try { localStorage.setItem(introductionKey, 'yes'); } catch { /* This visit still remembers through React state. */ }
}

export function Homepage({ onVote, returnToChange, busy, error }: {
  onVote: () => void; returnToChange: boolean; busy: boolean; error: string;
}) {
  const [selected, setSelected] = useState(0);
  const [ideasExpanded, setIdeasExpanded] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [exampleVote, setExampleVote] = useState<number | null>(null);
  const example = examples[selected];
  const crop = { x: .5, y: .5, zoom: 1, width: 768, height: 1024 };
  const preview: Comparison = { id: example.id, name: '', change: example.title, description: 'Which do you prefer?', image: '',
    counts: [...example.previewCounts], total: 100, myVote: exampleVote,
    originalImage: `/images/marketing/20261128/${example.image}-original.webp`, editedImage: `/images/marketing/20261128/${example.image}-proposed.webp`,
    framing: { ratio: example.ratio, original: crop, edited: crop } };

  const showcase = useRef<HTMLDivElement>(null);
  function selectExample(index: number) {
    setSelected(index); setResultsOpen(false); setExampleVote(null);
    if (window.matchMedia('(max-width: 700px)').matches) {
      showcase.current?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  }
  return <main className="homepage">
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-copy">
        <h1 id="home-title">A new look.<br/><span>A big decision.</span></h1>
        <p className="home-promise">You can love the idea of a change and still wonder if it’s right for you.</p>
        <p className="home-description">Weigh in on a few changes, then share your change. Find out what people beyond your friends and family think before you decide.</p>
        <div className="home-actions">
          <button className="primary home-start" onClick={onVote} disabled={busy}>{busy ? 'Getting a change…' : returnToChange ? 'Back to this change' : 'Give your opinion'}</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      <div className="home-showcase" ref={showcase} style={{ '--example-color': example.color, '--example-ink': example.ink } as CSSProperties}>
        <img className="home-promise-seal" src="/brand/promise-seal.svg" width="400" height="400" alt="Our promise: 100 opinions within 72 hours" draggable={false}/>
        <div className="home-question" aria-live="polite" aria-atomic="true"><h2>Which do you prefer?</h2></div>
        <div id="home-example"><PreferenceVoting key={example.id} item={preview} showResults={resultsOpen} repeat onVote={rating => { setExampleVote(rating); setResultsOpen(true); }} /></div>
        <div className="home-example-results-action">
          <button className="home-see-results" type="button" aria-expanded={resultsOpen} onClick={() => { setResultsOpen(!resultsOpen); setExampleVote(null); }}>
            <ChartBar size={18} weight="duotone" aria-hidden="true"/>{resultsOpen ? 'Hide example results' : 'See example results'}
          </button>
        </div>
        <span className="home-spark home-spark-one" aria-hidden="true">✦</span><span className="home-spark home-spark-two" aria-hidden="true">✧</span>
      </div>
    </section>

    <section className="home-examples" aria-labelledby="home-examples-title">
      <div className="home-examples-heading"><h2 id="home-examples-title">That change you keep thinking about…</h2></div>
      <div className="home-example-options">
        {examples.map((value, index) => <button key={value.id} type="button" className="home-example-option" aria-pressed={selected === index} aria-controls="home-example" onClick={() => selectExample(index)} style={{ '--example-color': value.color, '--example-ink': value.ink } as CSSProperties}>
          <span className="home-example-thumbnail">{(['original', 'proposed'] as const).map(side => <img key={side} src={`/images/marketing/20261128/${value.image}-${side}.webp`} alt="" width="768" height={768 / value.ratio} loading="lazy" draggable={false}/>)}<span className="home-example-check" aria-hidden="true"><Check size={15} weight="bold"/></span></span>
          <span>{value.title}</span>
        </button>)}
      </div>
    </section>

    <section className="home-ideas" aria-labelledby="home-ideas-title">
      <h2 id="home-ideas-title">Or maybe…</h2>
      <ul className={`home-idea-tags${ideasExpanded ? ' is-expanded' : ''}`} id="home-idea-tags" role="list">
        {changeIdeas.map(question => <li key={question}>{question}</li>)}
      </ul>
      <button className="home-ideas-more" type="button" aria-expanded={ideasExpanded} aria-controls="home-idea-tags" onClick={event => {
        if (ideasExpanded) event.currentTarget.closest("section")?.scrollIntoView({ block: "start", behavior: "instant" });
        setIdeasExpanded(expanded => !expanded);
      }}>
        {ideasExpanded ? 'Show fewer ideas' : '18 more ideas'}
      </button>
    </section>

    <section className="home-reassurance" aria-labelledby="home-reassurance-title">
      <h2 id="home-reassurance-title">An outside opinion, without the pressure</h2>
      <p>People choose the original photo, the proposed change, or no preference. You see what they prefer, without hurtful ratings or comments from voters.</p>
    </section>

    <section className="home-how" aria-labelledby="home-how-title">
      <h2 id="home-how-title">Got someone in mind?</h2>
      <div><img className="home-value-icon" src="/brand/icons/for-you.svg" width="56" height="56" alt=""/><p><strong>For you</strong><span>See what people think before you decide.</span></p></div>
      <div><img className="home-value-icon" src="/brand/icons/for-friend.svg" width="56" height="56" alt=""/><p><strong>For a friend</strong><span>A fresh perspective might help.</span></p></div>
      <div><img className="home-value-icon" src="/brand/icons/for-partner.svg" width="56" height="56" alt=""/><p><strong>For your partner</strong><span>They’ve heard your take. Get a few more.</span></p></div>
    </section>

    <section className="home-invitation" aria-labelledby="home-invitation-title">
      <div className="home-opinion-crew" aria-hidden="true"><PreferenceFace choice="original"/><PreferenceFace choice="neither"/><PreferenceFace choice="edited"/></div>
      <div><h2 id="home-invitation-title">Just here to share your opinion?</h2><p>Join a community helping each other decide. Your honest take could make someone’s next change a little easier.</p></div>
      <button className="home-vote" onClick={onVote} disabled={busy}>{returnToChange ? 'Back to this change' : 'Help someone decide'}</button>
    </section>

  </main>;
}

export function SharedIntroduction({ onDismiss, path }: { onDismiss: () => void; path: string }) {
  return <aside className="shared-introduction" aria-label="Welcome to OneChange">
    <PreferenceFace choice="edited"/>
    <div><p><strong>One change. Your honest opinion.</strong></p><p>Tap the photo you prefer, or choose No preference. Then see how others voted. <a href={`/welcome?returnTo=${encodeURIComponent(path)}`}>Meet OneChange</a></p></div>
    <button className="icon-button" aria-label="Dismiss introduction" onClick={onDismiss}><X size={19}/></button>
  </aside>;
}
