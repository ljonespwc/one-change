import { track } from './analytics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, ImageSquare, Sparkle, UploadSimple } from '@phosphor-icons/react';
import { UploadAllowance } from './UploadAllowance';
import { ComparisonPair } from './ComparisonImage';
import { PhotoEditor, type Photo } from './PhotoEditor';
import { FileDropGuard, PhotoDropZone } from './PhotoDropZone';
import { readResponse, type Comparison, type Library } from './comparison';

const prompt = `Edit the photo I uploaded. Make only this one change to my appearance:

[DESCRIBE ONE CHANGE HERE]

Except for that change, preserve the same person, facial features, skin texture, expression, pose, clothing, background, lighting, camera angle, and framing. Do not smooth my skin, reshape my face or body, or add other improvements. Make the requested change look plausible in the existing photo. Return one edited image, without text, labels, or a side-by-side layout.`;
const ideas = ['Shorter hair', 'A bold hair colour', 'New glasses', 'A clean shave', 'A different outfit', 'Fuller lips', 'A nose piercing', 'A tattoo'];

export function CreateComparison({ signedIn, signIn, onCreated, onDirtyChange }: { signedIn: boolean; signIn: () => void; onCreated: (item: Comparison) => void; onDirtyChange: (dirty: boolean) => void }) {
  const [step, setStep] = useState(0), [original, setOriginal] = useState<Photo | null>(null), [edited, setEdited] = useState<Photo | null>(null);
  const [ratio, setRatio] = useState(.75), [name, setName] = useState(''), [selectedIdea, setSelectedIdea] = useState(''), [question, setQuestion] = useState('');
  const [context, setContext] = useState('');
  const [questionEdited, setQuestionEdited] = useState(false), [consent, setConsent] = useState(false), [replace, setReplace] = useState(false);
  const [library, setLibrary] = useState<Library | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [copied, setCopied] = useState(false), [phone, setPhone] = useState(false);
  const [allowanceVersion,setAllowanceVersion]=useState(0);
  const refreshAllowance=useCallback(()=>setAllowanceVersion(value=>value+1),[]);
  const [loadingPhoto, setLoadingPhoto] = useState<string | null>(null);
  const id = useRef(crypto.randomUUID()), published = useRef(false), heading = useRef<HTMLHeadingElement>(null);
  const trackedStep = useRef<number | null>(null);
  useEffect(() => {
    if (signedIn && trackedStep.current !== step) {
      track('upload_step_viewed', { step: ['photos', 'question', 'preview'][step] });
      trackedStep.current = step;
    }
  }, [step, signedIn]);
  const loadVersions = useRef({ original: 0, edited: 0 });
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});
  const current = library?.comparisons.find(item => item.status === 'live');
  const draft = !!(original || edited || name || selectedIdea || question || context);
  useEffect(() => { onDirtyChange(draft); return () => onDirtyChange(false); }, [draft, onDirtyChange]);
  useEffect(() => { if (!signedIn) return; let active = true; fetch('/api/my-comparisons').then(readResponse<Library>).then(data => { if (active) setLibrary(data); }).catch(e => { if (active) setError(e.message); }); return () => { active = false; }; }, [signedIn,allowanceVersion]);
  useEffect(() => () => { if (original) URL.revokeObjectURL(original.url); }, [original?.url]);
  useEffect(() => () => { if (edited) URL.revokeObjectURL(edited.url); }, [edited?.url]);
  useEffect(() => { const warn = (event: BeforeUnloadEvent) => { if (draft && !published.current) event.preventDefault(); }; window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn); }, [draft]);
  function selectIdea(idea: string) {
    track('upload_suggestion_selected');
    setSelectedIdea(idea);
    if (!questionEdited) setQuestion(`Should I try ${idea.toLowerCase()}?`);
  }
  function go(next: number) { if (next > step) track('upload_step_completed', { step: ['photos', 'question', 'preview'][step], has_context: !!context.trim(), used_suggestion: !!selectedIdea }); setStep(next); setError(''); window.scrollTo({ top: 0, behavior: 'instant' }); requestAnimationFrame(() => heading.current?.focus()); }
  async function loadPhoto(file: File | undefined, side: 'original' | 'edited') {
    if (!file) return;
    setError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('Use a JPG, PNG, or WebP photo.'); return; }
    if (file.size > 8 * 1024 * 1024) { setError('That photo is too big. Choose one under 8 MB.'); return; }
    const version = ++loadVersions.current[side];
    const url = URL.createObjectURL(file);
    setLoadingPhoto(side);
    try {
      const image = new Image(); image.src = url; await image.decode();
      if (image.naturalWidth > 10000 || image.naturalHeight > 10000 || image.naturalWidth * image.naturalHeight > 25000000) throw new Error('Choose a smaller version of this photo—up to 25 megapixels.');
      if (loadVersions.current[side] !== version) { URL.revokeObjectURL(url); return; }
      const photo = { file, url, crop: { x: .5, y: .5, zoom: 1, width: image.naturalWidth, height: image.naturalHeight } };
      (side === 'original' ? setOriginal : setEdited)(photo);
    } catch (e) { URL.revokeObjectURL(url); setError(e instanceof Error && e.message.includes('megapixels') ? e.message : 'We couldn’t open that photo. Try a JPG, PNG, or WebP.'); }
    finally { if (loadVersions.current[side] === version) setLoadingPhoto(null); }
  }
  const preview: Comparison | null = original && edited ? {
    id: id.current, name: name.trim(), change: question.trim(), description: question.trim(), context: context.trim(), image: '',
    originalImage: original.url, editedImage: edited.url, framing: { ratio, original: original.crop, edited: edited.crop },
    counts: [0, 0, 0, 0, 0], total: 0, myVote: null,
  } : null;
  async function publish() {
    if (!preview || !original || !edited || !library || !!library.nextPostAt || busy || !consent || (current && !replace)) return;
    setBusy(true); setError('');
    const body = new FormData();
    body.set('original', original.file); body.set('edited', edited.file);
    body.set('metadata', JSON.stringify({ id: id.current, name: preview.name, description: preview.description, context: preview.context, framing: preview.framing, replaceId: current?.id ?? null, consent }));
    try {
      const result = await fetch('/api/comparisons', { method: 'POST', body }).then(readResponse<Comparison>);
      track('change_published', { comparison_id: result.id, $insert_id: `published:${result.id}`, has_context: !!result.context, used_suggestion: !!selectedIdea, is_replacement: !!current });
      published.current = true;
      onCreated(result);
    } catch (e) {
      setError((e as Error).message);
      try { setLibrary(await fetch('/api/my-comparisons').then(readResponse<Library>)); setReplace(false); } catch { /* Keep the prepared pair for retry. */ }
      setBusy(false);
    }
  }
  if (!signedIn) return <main className="creator-page"><div className="creator-intro"><h1>Thinking about a change?</h1><p>Two photos. One change. Find out what people think.</p></div><div className="welcome-card"><ImageSquare size={48} weight="duotone" /><h2>Let people help you decide.</h2><p>Sign in to add your photos and keep all your results in one place.</p><button className="primary" onClick={signIn}>Sign in to add photos</button></div></main>;
  return <main className="creator-page">
    <FileDropGuard onError={setError} />
    <div className="creator-intro"><h1 ref={heading} tabIndex={-1}>{['One change. Let’s see it.', 'What would you like to know?', 'Looking good? Put it to a vote.'][step]}</h1><p>{['Add your original photo and a second photo showing one change. The second can be a real photo or an AI edit. No nudity or sexual content.', 'Ask about your change, and add a little context if you like.', 'Check that only your intended change is different.'][step]}</p></div>
    <ol className="create-steps" aria-label="Get opinions: steps">{['Photos', 'Question', 'Preview'].map((label, index) => <li key={label} className={step === index ? 'current' : step > index ? 'complete' : ''} aria-current={step === index ? 'step' : undefined}><span>{step > index ? <Check size={16} /> : index + 1}</span>{label}</li>)}</ol>
    {error && <p className="error creator-error" role="alert">{error}{!library && <button className="text-button" onClick={() => location.reload()}>Try again</button>}</p>}
    {library && <UploadAllowance library={library} refresh={refreshAllowance}/>}
    {step===0 && current && <p className="current-look-note">Posting this change will close voting on your current one. Your old results stay saved.</p>}
    {step === 0 && <>
      <details className="prompt-helper"><summary><Sparkle size={19} /> Make your edit in ChatGPT</summary><div><p>Upload your original to ChatGPT. Paste the prompt, add your one change, and bring the edited photo back here.</p><textarea readOnly aria-label="ChatGPT editing prompt" value={prompt} rows={8} /><button className="text-button" onClick={async () => { try { await navigator.clipboard.writeText(prompt); setCopied(true); } catch { setError('Select the prompt above to copy it.'); } }}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? 'Prompt copied!' : 'Copy the prompt'}</button><p className="ideas-label">A few changes to try</p><div className="idea-chips">{ideas.map(idea => <button key={idea} onClick={() => selectIdea(idea)} aria-pressed={selectedIdea === idea}>{idea}</button>)}</div></div></details>
      <div className="frame-choice"><div><h2>Line up your photos.</h2><p>Match your size and position in both frames.</p></div><div className="segmented" role="group" aria-label="Frame shape"><button type="button" aria-pressed={ratio === .75} onClick={() => setRatio(.75)}>Portrait <span>3:4</span></button><button type="button" aria-pressed={ratio === 1} onClick={() => setRatio(1)}>Square <span>1:1</span></button></div></div>
      <div className="upload-pair">{(['original', 'edited'] as const).map(side => { const photo = side === 'original' ? original : edited; const label = side === 'original' ? 'Original' : 'Proposed change'; const update = side === 'original' ? setOriginal : setEdited; return <PhotoDropZone key={side} label={label} disabled={!!loadingPhoto} onFile={file => { void loadPhoto(file, side); }} onError={setError}>
        <div className="upload-heading"><span className={`photo-label ${side === 'edited' ? 'edited-label' : ''}`}>{label}</span><button type="button" className="text-button file-label" disabled={!!loadingPhoto} onClick={() => inputs.current[side]?.click()}>{photo ? 'Change photo' : 'Choose photo'}</button></div>
        <input ref={node => { inputs.current[side] = node; }} className="file-input" id={`upload-${side}`} type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Upload ${label}`} disabled={!!loadingPhoto} onChange={e => { void loadPhoto(e.target.files?.[0], side); e.target.value = ''; }} />
        {photo ? <PhotoEditor key={`${side}-${ratio}`} photo={photo} ratio={ratio} label={label} onChange={crop => update({ ...photo, crop })} /> : <label className={`upload-target ${side}`} style={{ aspectRatio: ratio }} htmlFor={`upload-${side}`}><span className="upload-icon"><UploadSimple size={34} weight="duotone" /></span><strong>{loadingPhoto === side ? 'Getting your photo ready…' : side === 'original' ? 'Start with the real you.' : 'Show us the change.'}</strong><span>{'Choose a photo or drop it here'}</span></label>}
      </PhotoDropZone>; })}</div>

      <div className="creator-footer"><button className="primary" disabled={!original || !edited || !!loadingPhoto} onClick={() => go(1)}>Add your question</button></div>
    </>}
    {step === 1 && <form onSubmit={event => { event.preventDefault(); go(2); }} className="details-form">
      <label className="field"><span>Your public name</span><input required maxLength={40} value={name} onChange={e => setName(e.target.value)} placeholder="First name or nickname" autoComplete="nickname" /></label>
      <label className="field"><span>Your question</span><textarea required maxLength={160} rows={3} value={question} onChange={e => { setQuestion(e.target.value); setQuestionEdited(true); }} placeholder="Should I try fuller lips?" /></label>
      <label className="field"><span id="context-label">Anything you’d like to add? (optional)</span><small id="context-hint">Give people a little context about the change you’re considering. This will appear with your photos.</small><textarea maxLength={250} rows={3} value={context} onChange={e => setContext(e.target.value)} aria-labelledby="context-label" aria-describedby="context-hint" placeholder="I’m after a subtle change, but I’m wondering whether this goes a little too far." /></label>
      <div className="creator-footer"><button type="button" className="text-button" onClick={() => go(0)}><ArrowLeft size={18} /> Back to photos</button><button className="primary" disabled={!name.trim() || !question.trim()}>Preview your change</button></div>
    </form>}
    {step === 2 && preview && <>
      <div className="preview-toolbar"><div className="segmented" role="group" aria-label="Preview size"><button aria-pressed={!phone} onClick={() => setPhone(false)}>Desktop</button><button aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button></div></div>
      <div className={`creation-preview ${phone ? 'phone-preview' : ''}`}><h2>{preview.description}</h2>{preview.context && <p className="comparison-context">{preview.context}</p>}<ComparisonPair item={preview} /><p>Compared with the original, how does the change look?</p></div>
      <div className="photo-guidance final-photo-check"><p>Same pose, lighting and framing? That makes the change easier to judge.</p><button className="text-button" onClick={()=>go(0)}><ArrowLeft size={17}/>Edit photos</button></div>
      <div className="publish-panel"><label className="consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} disabled={busy} /><span>That’s me in the original, and I have permission to share both photos publicly.</span></label>
        {current && <div className="replacement-card"><strong>Voting on this change will close</strong><h3>{current.description}</h3><p>{current.total.toLocaleString()} {current.total === 1 ? 'vote' : 'votes'} so far. You can have one change open for votes at a time. Replacing it closes its public link. You’ll keep the results in Your results.</p><label className="consent"><input type="checkbox" checked={replace} disabled={busy} onChange={e => setReplace(e.target.checked)} /><span>Close voting on this change and post my new one.</span></label></div>}

        <div className="creator-footer"><button className="text-button" disabled={busy} onClick={() => go(1)}><ArrowLeft size={18} /> Edit question</button><button className="primary" disabled={busy || !consent || !library || !!library.nextPostAt || !!(current && !replace)} onClick={publish}>{busy ? 'Posting your change…' : current ? 'Replace & post' : 'Post my change'}</button></div>
        {current && <a className="text-button cancel-creation" href="/your-comparisons">Keep my current change</a>}
      </div>
    </>}
  </main>;
}
