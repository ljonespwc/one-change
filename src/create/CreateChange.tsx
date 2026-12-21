import { useEffect, useRef, useState } from 'react';
import { track, measurementHeaders } from '../analytics';
import { ArrowLeft, ArrowCounterClockwise, ArrowsOut, Check, CheckCircle, Circle, Copy, CreditCard, Crop, ImageSquare, Sparkle, UploadSimple, X } from '@phosphor-icons/react';
import { ComparisonPair } from '../ComparisonImage';
import { PreferenceVoting } from '../PreferenceVoting';
import { Dialog } from '../Dialog';
import { ImageViewer } from './ImageViewer';
import { PhotoEditor, type Photo } from '../PhotoEditor';
import { FileDropGuard, PhotoDropZone } from '../PhotoDropZone';
import { cropStyle, generatedCrops, readResponse, type Comparison, type Library } from '../comparison';
import '../creator.css';
import './upload-preview.css';

const externalPrompt = `Edit the photo I uploaded. Make only this one change to my appearance:

[DESCRIBE ONE CHANGE HERE]

Except for that change, preserve the same person, facial features, skin texture, expression, pose, clothing, background, lighting, camera angle, and framing. Do not smooth my skin, reshape my face or body, or add other improvements. Make the requested change look plausible in the existing photo. Return one edited image, without text, labels, or a side-by-side layout.`;

const exampleVersions = [{ url: '/images/marketing/20261128/maya-original.webp', label: 'Original photo' }, { url: '/images/marketing/20261128/maya-proposed.webp', label: 'Proposed change' }];
type Purchase = 'ai';
type PhotoSide = 'original' | 'edited' | 'reference';
type Job = 'initial' | 'missing' | 'edit' | null;
function focusIntoView(element: HTMLElement | null) { if (element) { element.focus({ preventScroll: true }); element.scrollIntoView({ block: 'start', behavior: 'instant' }); } }

type CreateProps = { userId: string; loadLibrary?: () => Promise<Library>; localPreview?: boolean; onCreated?: (comparison: Comparison) => void; onDirtyChange?: (dirty: boolean) => void };
export function CreateChange(props: CreateProps) {
  const [version, setVersion] = useState(0);
  function restart() {
    localStorage.removeItem(`onechange-ai-draft:${props.userId}`);
    history.replaceState(null, '', props.localPreview ? '/create-preview' : '/create');
    setVersion(value => value + 1);
  }
  return <UploadFlow key={`${props.userId}:${version}`} {...props} onRestart={restart} />;
}

type SavedOutput = { id: string; slot: number; status: string; parent_id: string | null };
type SavedJob = { id: string; output_id: string; kind: string; status: string; error: string | null; started_at: string | null; created_at: string };
type DraftState = { step?: number; mode?: 'upload' | 'ai'; ratio?: number; request?: string; referenceNote?: string; name?: string; question?: string; context?: string; editText?: string; editSource?: number; selectedOutput?: string | null; accepted?: boolean; originalCrop?: Photo['crop']; editedCrop?: Photo['crop']; versionCrops?: Record<string, Photo['crop']>; referenceCrop?: Photo['crop'] };
type SavedDraft = { id: string; format: 'alternatives' | 'edits'; state: DraftState; hasOriginal: boolean; hasReference: boolean; hasEdited: boolean; started: boolean; publishedId: string | null; outputs: SavedOutput[]; jobs: SavedJob[]; budget?: { used: number } };
const api = <T,>(path: string, data?: unknown) => fetch(path, data === undefined ? undefined : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(readResponse<T>);
async function savedPhoto(url: string, crop?: Photo['crop']): Promise<Photo> {
  const response = await fetch(url); if (!response.ok) throw Error('Your photo could not be loaded. Please refresh.');
  const blob = await response.blob(), objectUrl = URL.createObjectURL(blob), image = new Image(); image.src = objectUrl; await image.decode();
  return { url: objectUrl, file: new File([blob], 'photo', { type: blob.type }), crop: { x: .5, y: .5, zoom: 1, ...crop, width: image.naturalWidth, height: image.naturalHeight } };
}

function UploadFlow({ onRestart, userId, loadLibrary = () => api<Library>('/api/my-comparisons'), onCreated, onDirtyChange, localPreview = false }: CreateProps & { onRestart: () => void }) {
  const draftKey = 'onechange-ai-draft:' + userId;
  const [{ draftId, fresh }] = useState(() => {
    const found = new URLSearchParams(location.search).get('draft') || localStorage.getItem(draftKey);
    return found && /^[0-9a-f-]{36}$/i.test(found)
      ? { draftId: found, fresh: false }
      : { draftId: crypto.randomUUID(), fresh: true };
  });
  useEffect(() => {
    if (!fresh) localStorage.setItem(draftKey, draftId);
    const url = new URL(location.href);
    url.searchParams.set('draft', draftId);
    history.replaceState(null, '', url);
  }, [draftId, draftKey, fresh]);
  const endpoint = `/api/generation/${draftId}`;
  const [drafts, setDrafts] = useState<{ id: string; state: string; published_id: string | null }[]>([]);
  const previousJob = useRef<Job>(null), knownOutputs = useRef<Set<string> | null>(null), editRequest = useRef<string | null>(null);
  const [clock, setClock] = useState(Date.now());
  const [hydrated, setHydrated] = useState(fresh), [server, setServer] = useState<SavedDraft | null>(null), [library, setLibrary] = useState<Library | null>(null), [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loadingPhoto, setLoadingPhoto] = useState<PhotoSide | null>(null), [savingPhoto, setSavingPhoto] = useState<string | null>(null), [removingPhoto, setRemovingPhoto] = useState<PhotoSide | null>(null);
  const [step, setStep] = useState(0), [mode, setMode] = useState<'upload' | 'ai'>('upload');
  const [original, setOriginal] = useState<Photo | null>(null), [edited, setEdited] = useState<Photo | null>(null), [reference, setReference] = useState<Photo | null>(null);
  const [versionCrops, setVersionCrops] = useState<Record<string, Photo['crop']>>({});
  const [ratio, setRatio] = useState(.75), [request, setRequest] = useState(''), [referenceNote, setReferenceNote] = useState('');
  const [started, setStarted] = useState(false), [job, setJob] = useState<Job>(null), [jobError, setJobError] = useState('');
  const [selected, setSelected] = useState<number | null>(null), [editSource, setEditSource] = useState(0), [editText, setEditText] = useState(''), [editOpen, setEditOpen] = useState(false), [adjustFraming, setAdjustFraming] = useState(false);
  const [aiPackages, setAiPackages] = useState<number | null>(null);
  const [billingError, setBillingError] = useState('');
  const [libraryError, setLibraryError] = useState('');
  const [checkout, setCheckout] = useState<Purchase | null>(null), [pending, setPending] = useState<Purchase | null>(null), [justPaid, setJustPaid] = useState(false), [purchased, setPurchased] = useState('');
  const [name, setName] = useState(''), [question, setQuestion] = useState(''), [context, setContext] = useState('');
  const [replace, setReplace] = useState(false), [phone, setPhone] = useState(false), [posted, setPosted] = useState(false);
  const [error, setError] = useState(''), [loading, setLoading] = useState(false), [announcement, setAnnouncement] = useState('');
  const trackedStep = useRef('');
  useEffect(() => {
    if (!hydrated || localPreview || posted) return;
    const currentStep = `${step}:${mode}`;
    if (trackedStep.current === currentStep) return;
    trackedStep.current = currentStep;
    track('upload_step_viewed', { step: ['photos', 'question', 'preview'][step], upload_method: mode });
  }, [hydrated, localPreview, posted, step, mode]);
  const [quality, setQuality] = useState<'form' | 'retrying' | 'review' | 'manual' | 'sent' | null>(null), [qualityTarget, setQualityTarget] = useState(0), [qualityReason, setQualityReason] = useState('It doesn’t look like the same person.'), [largeImage, setLargeImage] = useState<number | null>(null);
  const methodChoice = useRef<HTMLButtonElement>(null), aiHeading = useRef<HTMLHeadingElement>(null);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({}), urls = useRef<string[]>([]), photoVersion = useRef(0), persistedFiles = useRef<Record<string, File | null>>({}), saveChain = useRef<Promise<unknown>>(Promise.resolve()), checkoutId = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null), statusHeading = useRef<HTMLHeadingElement>(null), galleryHeading = useRef<HTMLHeadingElement>(null), editField = useRef<HTMLTextAreaElement>(null), editTrigger = useRef<HTMLButtonElement>(null), paymentHeading = useRef<HTMLHeadingElement>(null);
  const outputSlots = [1, 2, 3, 4].map(slot => [...(server?.outputs || [])].reverse().find(o => o.slot === slot && o.status !== 'failed'));
  const versions = outputSlots.map((o, i) => ({ id: o?.id, url: o?.status === 'delivered' ? `${endpoint}/image/${o.id}?v=${server?.jobs.filter(j => j.kind === 'repair' && j.output_id === o.id && j.status === 'completed').length || 0}` : '', label: server?.format === 'alternatives' ? `Version ${i + 1}` : i === 0 ? 'First version' : `Edit ${i}` }));
  const editingOriginal = editSource === -1;
  const editSourceUrl = editingOriginal ? original?.url : versions[editSource]?.url;
  const editSourceLabel = editingOriginal ? 'Original photo' : 'Proposed change';
  const deliveredIndexes = outputSlots.flatMap((o, i) => o?.status === 'delivered' ? [i] : []), delivered = deliveredIndexes.length, editsRemaining = Math.max(0, (server?.format === 'alternatives' ? 4 : 2) - delivered);
  const editFailed = !!server?.outputs.some(o => o.slot > (server.format === 'alternatives' ? 3 : 1) && o.status === 'failed' && !outputSlots[o.slot - 1]);
  const activeStarted = server?.jobs.find(j => j.status === 'running' || j.status === 'queued');
  const elapsed = activeStarted ? Math.max(0, Math.floor((clock - Date.parse((activeStarted.started_at || activeStarted.created_at).replace(' ', 'T') + 'Z')) / 1000)) : 0;
  const retryImages = versions.flatMap((v, i) => server?.jobs.some(j => j.output_id === v.id && j.kind === 'repair' && j.status === 'completed') ? [i] : []);
  const current = library?.comparisons.find(c => c.status === 'live');
  const busy = job !== null || loading || savingPhoto !== null;
  const canPublish = !!library && library.participation.unlocked && !library.nextPostAt && (!current || replace) && !busy;
  const nextPostTime = { current: library?.nextPostAt ? new Date(library.nextPostAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'later' };
  const state = { step, mode, ratio, request, referenceNote, selectedOutput: selected === null ? null : versions[selected]?.id || null, accepted: !!edited, editText, editSource, name, question, context, originalCrop: original?.crop, editedCrop: edited?.crop, versionCrops, referenceCrop: reference?.crop };

  function applyServer(value: SavedDraft) {
    setServer(value); setStarted(value.started); setPosted(!!value.publishedId);
    const running = value.jobs.filter(j => ['queued', 'running'].includes(j.status));
    const runningEdit = running.find(j => j.kind === 'normal' && (value.outputs.find(o => o.id === j.output_id)?.slot || 0) > (value.format === 'alternatives' ? 3 : 1));
    setJob(runningEdit ? 'edit' : running.some(j => j.kind === 'normal') ? 'initial' : null);
    const failure = [...value.jobs].reverse().find(j => {
      const output = value.outputs.find(o => o.id === j.output_id);
      return j.status === 'failed' && j.kind === 'normal' && output && !value.outputs.some(o => o.slot === output.slot && o.status !== 'failed');
    });
    setJobError(failure?.error || '');
    const completed = value.outputs.filter(o => o.status === 'delivered');
    setVersionCrops(previous => generatedCrops(completed, value.state.originalCrop, previous));
    const newest = knownOutputs.current ? completed.find(o => !knownOutputs.current!.has(o.id)) : null;
    knownOutputs.current = new Set(completed.map(o => o.id));
    if (newest) { setSelected(newest.slot - 1); setEdited(null); setAdjustFraming(false); setEditOpen(false); setAnnouncement('Your image is ready. Choose the version you want to use.'); }
    if (failure && previousJob.current === 'edit' && !runningEdit) setEditOpen(true);

  }
  const readBalance = () => api<{ balances?: { aiPackages: number } }>('/api/billing');
  async function refreshAccount() {
    const [bill, lib] = await Promise.all([readBalance(), loadLibrary()]);
    setAiPackages(bill.balances?.aiPackages || 0); setLibrary(lib);
    setBillingError(''); setLibraryError('');
  }
  // Check payment status only on the AI path. Never offer checkout while
  // the balance is unknown or a payment is being confirmed.
  useEffect(() => {
    if (!hydrated || mode !== 'ai' || started || posted || aiPackages !== null ||
        new URLSearchParams(location.search).has('session_id')) return;
    let active = true;
    setBillingError('');
    readBalance().then(bill => { if (active) setAiPackages(bill.balances?.aiPackages || 0); })
      .catch(e => { if (active) setBillingError(e.message); });
    return () => { active = false; };
  }, [hydrated, mode, started, posted, aiPackages, purchased]);
  useEffect(() => {
    let active = true;
    loadLibrary().then(lib => { if (active) setLibrary(lib); })
      .catch(e => { if (active) setLibraryError(e.message); });
    if (localPreview && import.meta.env.DEV) {
      api<typeof drafts>('/api/generation').then(saved => { if (active) setDrafts(saved); })
        .catch(e => { if (active) setError(e.message); });
    }
    async function restore() {
      if (fresh) return;
      const response = await fetch(endpoint);
      if (!active) return;
      if (response.status !== 404) {
        const value = await readResponse<SavedDraft>(response); if (!active) return;
        const s = value.state;
        if (value.publishedId && !new URLSearchParams(location.search).has('saved')) { onRestart(); return; }
        const selection = value.outputs.find(o => o.id === s.selectedOutput) || [...value.outputs].reverse().find(o => o.status === 'delivered'); setSelected(selection ? selection.slot - 1 : null);
        const crops = { ...s.versionCrops };
        if (selection && s.editedCrop) crops[selection.id] ??= s.editedCrop;
        setVersionCrops(crops);
        const photoLoads = [value.hasOriginal ? savedPhoto(`${endpoint}/image/original`, s.originalCrop) : null, value.hasReference ? savedPhoto(`${endpoint}/image/reference`, s.referenceCrop) : null, s.accepted && selection?.status === 'delivered' ? savedPhoto(`${endpoint}/image/${selection.id}`, crops[selection.id] ?? s.originalCrop) : value.hasEdited ? savedPhoto(`${endpoint}/image/edited`, s.editedCrop) : null];
        const [o, r, e] = await Promise.all(photoLoads);
        if (!active) {
          for (const photo of [o, r, e]) if (photo) URL.revokeObjectURL(photo.url);
          return;
        }
        setStep(s.step || 0); setMode(s.mode || 'upload'); setRatio(s.ratio || .75); setRequest(s.request || ''); setReferenceNote(s.referenceNote || ''); setName(s.name || ''); setQuestion(s.question || ''); setContext(s.context || ''); setEditText(s.editText || ''); setEditSource(s.editSource || 0);
        setOriginal(o); setReference(r); setEdited(e); persistedFiles.current = { original: o?.file || null, reference: r?.file || null, edited: value.started ? null : e?.file || null }; [o, r, e].forEach(p => { if (p) urls.current.push(p.url); }); applyServer(value);
      }
      if (active) setHydrated(true);
    }
    restore().catch(e => { if (active) setError(e.message); });
    return () => { active = false; urls.current.forEach(url => URL.revokeObjectURL(url)); photoVersion.current += 1; };
  }, []);
  async function saveDraft() {
    if (fresh) localStorage.setItem(draftKey, draftId);
    const snapshot = state, photos = { original, reference, edited: mode === 'upload' ? edited : null };
    const work = saveChain.current.catch(() => {}).then(async () => {
      setSaving(true);
      try {
        await api(endpoint, { state: snapshot });
        if (!started) for (const [side, photo] of Object.entries(photos)) {
          if (persistedFiles.current[side] === (photo?.file || null)) continue;
          if (!photo && side !== 'reference') continue;
          const form = new FormData(); if (photo) form.set('image', photo.file);
          setSavingPhoto(side);
          try {
            await fetch(`${endpoint}/photo/${side}`, { method: 'POST', body: form }).then(readResponse);
            persistedFiles.current[side] = photo?.file || null;
          } finally { setSavingPhoto(null); }
        }
        setSavedKey(JSON.stringify(snapshot));
      } finally { setSaving(false); }
    });
    saveChain.current = work; await work;
  }
  const stateKey = JSON.stringify(state);
  // Merely opening a new or restored draft must not create a write or
  // trigger an unsaved-edits warning. File identity matters even for two
  // photos with exactly the same dimensions and crop.
  const [savedKey, setSavedKey] = useState<string | null>(null);
  useEffect(() => { if (hydrated && savedKey === null) setSavedKey(stateKey); }, [hydrated, savedKey, stateKey]);
  const changed = savedKey !== null && (savedKey !== stateKey || (!started && (
    (original?.file ?? null) !== (persistedFiles.current.original ?? null) ||
    (reference?.file ?? null) !== (persistedFiles.current.reference ?? null) ||
    (mode === 'upload' && (edited?.file ?? null) !== (persistedFiles.current.edited ?? null))
  )));
  useEffect(() => { onDirtyChange?.(hydrated && !posted && (loadingPhoto !== null || saving || changed)); }, [hydrated, posted, loadingPhoto, saving, changed, onDirtyChange]);
  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);
  useEffect(() => {
    if (!hydrated || posted || (!loadingPhoto && !saving && !changed)) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hydrated, posted, loadingPhoto, saving, changed]);
  useEffect(() => { if (!hydrated || posted || loading || !changed) return; const timer = setTimeout(() => { void saveDraft().catch(e => setError(e.message)); }, 650); return () => clearTimeout(timer); }, [hydrated, changed, stateKey, original?.file, reference?.file, edited?.file, posted, loading]);
  useEffect(() => {
    if (!hydrated || !started || posted) return;
    let active = true;
    const timer = setInterval(() => { api<SavedDraft>(endpoint).then(value => { if (active) applyServer(value); }).catch(e => { if (active) setError(e.message); }); }, 2500);
    return () => { active = false; clearInterval(timer); };
  }, [hydrated, started, posted]);
  useEffect(() => {
    if (!hydrated) return;
    const query = new URLSearchParams(location.search), sessionId = query.get('session_id');
    if (query.get('checkout') === 'cancelled') { setPurchased('Payment cancelled. Your photos and request are still here.'); history.replaceState(null, '', `?draft=${draftId}`); return; }
    if (!sessionId) return;
    let active = true, timer: ReturnType<typeof setTimeout>;
    async function confirm() {
      try {
        const result = await api<{ status: string; package: Purchase }>('/api/billing/confirm', { sessionId });
        if (!active) return;
        if (result.status === 'paid') { await refreshAccount(); setPending(null); setJustPaid(result.package === 'ai'); setPurchased(''); history.replaceState(null, '', `?draft=${draftId}`); }
        else if (['failed', 'expired'].includes(result.status)) { setPending(null); setPurchased('Payment wasn’t completed. Your draft is still here.'); history.replaceState(null, '', `?draft=${draftId}`); }
        else { setPending(result.package); timer = setTimeout(confirm, 3000); }
      } catch (e) { if (active) { setError((e as Error).message); timer = setTimeout(confirm, 5000); } }
    }
    void confirm(); return () => { active = false; clearTimeout(timer); };
  }, [hydrated]);
  useEffect(() => {
    if (previousJob.current !== job && mode === 'ai' && step === 0) {
      if (job === 'initial' || job === 'edit') focusIntoView(statusHeading.current);
      else if (previousJob.current && !job) focusIntoView(galleryHeading.current);
    }
    previousJob.current = job;
  }, [job, mode, step, edited]);
  useEffect(() => { if (!job) return; setClock(Date.now()); const timer = setInterval(() => setClock(Date.now()), 1000); return () => clearInterval(timer); }, [job]);
  useEffect(() => { if (editOpen && !job) editField.current?.focus(); }, [editOpen, job]);
  useEffect(() => { if (justPaid) requestAnimationFrame(() => focusIntoView(paymentHeading.current)); }, [justPaid]);
  useEffect(() => {
    if (quality !== 'retrying') return;
    const id = versions[qualityTarget]?.id, repair = [...(server?.jobs || [])].reverse().find(j => j.kind === 'repair' && j.output_id === id);
    if (repair?.status === 'completed') setQuality('review');
    if (repair?.status === 'failed') { setQuality('form'); setError(repair.error || 'This retry did not finish. Please try again.'); }
  }, [server, quality, qualityTarget]);
  function go(next: number) {
    if (!localPreview && next > step) track('upload_step_completed', { step: ['photos', 'question', 'preview'][step], upload_method: mode, has_context: !!context.trim() });
    setStep(next); setError(''); requestAnimationFrame(() => focusIntoView(heading.current));
  }
  async function loadPhoto(file: File | undefined, side: PhotoSide) {
    if (!file || busy || pending || started) return; setError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) { setError('Choose a JPG, PNG, or WebP photo under 8 MB.'); return; }
    const token = ++photoVersion.current, url = URL.createObjectURL(file); urls.current.push(url); setLoading(true); setLoadingPhoto(side);
    try {
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      const image = new Image(); image.src = url; await image.decode();
      if (image.naturalWidth > 10000 || image.naturalHeight > 10000 || image.naturalWidth * image.naturalHeight > 25000000) throw Error('Choose a photo up to 25 megapixels and 10,000 pixels per side.');
      if (token !== photoVersion.current) return;
      const photo = { file, url, crop: { x: .5, y: .5, zoom: 1, width: image.naturalWidth, height: image.naturalHeight } };
      if (side === 'original') setOriginal(photo); else if (side === 'edited') setEdited(photo); else setReference(photo);
    } catch (e) { setError((e as Error).message); } finally { if (token === photoVersion.current) { setLoading(false); setLoadingPhoto(null); } }
  }
  async function removePhoto(side: 'original' | 'edited') {
    if (busy || pending || started) return;
    setLoading(true); setRemovingPhoto(side); setError('');
    try {
      await saveDraft();
      const form = new FormData(); form.set('remove', 'true');
      await fetch(`${endpoint}/photo/${side}`, { method: 'POST', body: form }).then(readResponse);
      persistedFiles.current[side] = null;
      if (side === 'original') setOriginal(null); else setEdited(null);
      setAnnouncement(`${side === 'original' ? 'Original photo' : 'Proposed change photo'} removed.`);
      requestAnimationFrame(() => (side === 'edited' ? methodChoice.current : inputs.current.original)?.focus({ preventScroll: true }));
    } catch (e) { setError((e as Error).message); }
    finally { setRemovingPhoto(null); setLoading(false); }
  }
  async function generate(kind: 'start' | 'retry' | 'refine') {
    if (busy) return;
    if (kind === 'refine' && (!editRequest.current || server?.outputs.some(o => o.id === editRequest.current && o.status === 'failed'))) editRequest.current = crypto.randomUUID();
    setLoading(true); setError(''); setJobError('');
    try { await saveDraft(); const value = await api<SavedDraft>(`${endpoint}/${kind}`, kind === 'refine' ? { ...(editingOriginal ? { source: 'original' } : { outputId: versions[editSource].id }), edit: editText, requestId: editRequest.current } : {}); applyServer(value); if (kind === 'refine') setEditOpen(false); setJustPaid(false); await refreshAccount(); }
    catch (e) { setError((e as Error).message); api<SavedDraft>(endpoint).then(applyServer).catch(() => {}); }
    finally { setLoading(false); }
  }
  function startGeneration() { if (original && request.trim() && aiPackages && aiPackages > 0) void generate('start'); }
  async function finishCheckout() {
    if (!checkout || loading) return; setLoading(true); setError('');
    try { await saveDraft(); checkoutId.current ||= crypto.randomUUID(); const result = await api<{ url: string }>('/api/billing/checkout', { package: checkout, requestId: checkoutId.current, draftId }); location.assign(result.url); }
    catch (e) { setError((e as Error).message); setLoading(false); }
  }
  function cancelCheckout() { if (!loading) { setCheckout(null); checkoutId.current = null; } }
  function openEdit(source: number, trigger: HTMLButtonElement) { if (editsRemaining === 0 || busy || editOpen) return; editTrigger.current = trigger; editRequest.current = crypto.randomUUID(); setEditSource(source); setEditText(''); setJobError(''); setAdjustFraming(false); setEditOpen(true); }
  function cancelEdit() { setEditOpen(false); setJobError(''); requestAnimationFrame(() => editTrigger.current?.focus()); }
  function chooseVersion(index: number) { if (index !== selected) { setEdited(null); setAdjustFraming(false); } setSelected(index); setAnnouncement(`${versions[index].label} selected.`); }
  async function selectedPhoto() {
    if (selected === null) throw Error('Choose an image first.');
    if (edited) return edited;
    const version = versions[selected];
    const photo = await savedPhoto(version.url, versionCrops[version.id!]);
    urls.current.push(photo.url); setEdited(photo);
    return photo;
  }
  async function continueToQuestion() {
    if (selected === null || busy || editOpen) return; setLoading(true); setError('');
    try { await selectedPhoto(); setAdjustFraming(false); go(1); }
    catch (e) { setError((e as Error).message); } finally { setLoading(false); }
  }
  async function toggleFraming() {
    if (selected === null || busy || editOpen) return;
    if (adjustFraming) { setAdjustFraming(false); return; }
    setLoading(true); setError('');
    try { await selectedPhoto(); setAdjustFraming(true); }
    catch (e) { setError((e as Error).message); } finally { setLoading(false); }
  }
  async function qualityAction(action: 'repair' | 'review') {
    if (loading) return; setLoading(true); setError('');
    try { if (action === 'repair' && selected === qualityTarget) setEdited(null); await api(`${endpoint}/${action}`, { outputId: versions[qualityTarget].id, reason: qualityReason }); setQuality(action === 'repair' ? 'retrying' : 'sent'); applyServer(await api<SavedDraft>(endpoint)); }
    catch (e) { setError((e as Error).message); } finally { setLoading(false); }
  }
  async function publishChange() {
    if (!canPublish) return; setLoading(true); setError('');
    try { await saveDraft(); const created = await fetch(`${endpoint}/publish`, {method:'POST',headers:{'Content-Type':'application/json',...(localPreview ? {} : measurementHeaders({has_context:!!context.trim(),is_replacement:replace,upload_method:mode}))},body:JSON.stringify({ replaceId: replace ? current?.id || null : null })}).then(readResponse<Comparison>);
      if (!localPreview) track('change_published', { $insert_id: `publish:${userId}:${created.id}`, comparison_id: created.id, has_context: !!context.trim(), is_replacement: replace, upload_method: mode });
      setPosted(true); onDirtyChange?.(false); onCreated?.(created); setPurchased(''); window.scrollTo({ top: 0, behavior: 'instant' }); }
    catch (e) { setError((e as Error).message); setReplace(false); await refreshAccount().catch(() => {}); } finally { setLoading(false); }
  }
  const preview: Comparison | null = original && edited ? { id: draftId, name: name.trim(), change: question.trim() || 'Your proposed change', description: question.trim(), context: context.trim(), image: '', originalImage: original.url, editedImage: edited.url, framing: { ratio, original: original.crop, edited: edited.crop }, counts: [0, 0, 0], total: 0, myVote: null } : null;

  const selectedVersion = selected === null ? deliveredIndexes.at(-1) : selected;
  const generationPreview: Comparison | null = original && selectedVersion !== undefined && selectedVersion !== null && versions[selectedVersion]?.url ? { id: draftId, name: '', change: request, description: request, image: '', originalImage: original.url, editedImage: versions[selectedVersion].url, framing: { ratio, original: original.crop, edited: edited?.crop ?? versionCrops[versions[selectedVersion].id!] }, counts: [0,0,0], total: 0, myVote: null } : null;

  function chooseMethod(next: 'upload' | 'ai') {
    setMode(next);
    requestAnimationFrame(() => (next === 'ai' ? aiHeading.current : methodChoice.current)?.focus({ preventScroll: true }));
  }
  function photoPanel(side: 'original' | 'edited', compact = false) {
    const photo = side === 'original' ? original : edited, label = side === 'original' ? 'Original photo' : 'Proposed change', update = side === 'original' ? setOriginal : setEdited;
    const choosingProposed = side === 'edited' && !photo && !started;
    const photoStatus = !hydrated && side === 'original' ? 'Restoring your draft…' : removingPhoto === side ? 'Removing photo…' : loadingPhoto === side ? 'Preparing photo…' : savingPhoto === side ? 'Saving photo…' : null;
    const locked = busy || !!pending || (side === 'original' && started) || (side === 'edited' && mode === 'ai');
    return <PhotoDropZone label={label} disabled={loading || locked} onFile={file => void loadPhoto(file, side)} onError={setError}>
      <div className="upload-heading"><span className={`photo-label ${side === 'edited' ? 'edited-label' : ''}`}>{label}</span>{!locked && !choosingProposed && <button className="text-button" disabled={loading} aria-label={photo ? `Remove ${label.toLowerCase()}` : undefined} onClick={() => photo ? void removePhoto(side) : inputs.current[side]?.click()}>{photo ? 'Remove photo' : 'Choose photo'}</button>}</div>
      <input ref={node => { inputs.current[side] = node; }} className="file-input" id={`preview-${side}`} type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Upload ${label}`} disabled={loading || locked} onChange={e => { void loadPhoto(e.target.files?.[0], side); e.target.value = ''; }} />
      <div className="preview-photo-content" aria-busy={!!photoStatus}>
      {choosingProposed ? <div className="preview-method-choice" style={{ aspectRatio: ratio }}>
        <div className="preview-method-actions">
          <button ref={methodChoice} type="button" className="primary" disabled={loading || locked} onClick={() => chooseMethod('ai')}><Sparkle size={22} weight="duotone" /> Create my change with AI</button>
          <p className="preview-method-benefit">A realistic preview, made from your photo.</p>
          <button type="button" className="preview-upload-choice" disabled={loading || locked} onClick={() => inputs.current.edited?.click()}><UploadSimple size={22} /> Upload an edited photo</button>
          <details className="prompt-helper preview-external-prompt"><summary><Sparkle size={19} /> Using ChatGPT to create your change?</summary><div><p>Upload your original photo to ChatGPT. Paste this prompt, describe your one change, then bring the edited photo back here.</p><textarea readOnly aria-label="ChatGPT editing prompt" value={externalPrompt} rows={8} /><button className="text-button" onClick={async () => { try { await navigator.clipboard.writeText(externalPrompt); setCopied(true); } catch { setError('Select the prompt above to copy it.'); } }}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? 'Prompt copied!' : 'Copy the prompt'}</button></div></details>
        </div>
      </div> : photo ? compact ? <div className="preview-original-summary"><div className="photo-window" style={{ aspectRatio: ratio }}><img className="framed-image" src={photo.url} style={cropStyle(photo.crop, ratio)} alt="Your original photo" draggable={false} /></div><p>One original.<br />One change to explore.</p></div> : <PhotoEditor photo={photo} ratio={ratio} label={label} onChange={crop => { update({ ...photo, crop }); const outputId = selected === null ? null : versions[selected]?.id; if (side === 'edited' && mode === 'ai' && outputId) setVersionCrops(previous => ({ ...previous, [outputId]: crop })); }} /> : <label className={`upload-target ${side}`} style={{ aspectRatio: ratio }} htmlFor={`preview-${side}`}><span className="upload-icon"><UploadSimple size={34} weight="duotone" /></span><strong>{side === 'original' ? 'Start with your photo.' : 'Show us the change.'}</strong><span>Choose a photo or drop it here</span></label>}
      {photoStatus && <div className="preview-photo-status" role="status"><strong>{photoStatus}</strong><progress aria-label={photoStatus} /></div>}
      </div>
    </PhotoDropZone>;
  }
  function versionThumbnail(index: number, alt = '') {
    const crop = (selected === index ? edited?.crop : undefined) ?? versionCrops[versions[index].id!];
    return <span className="preview-version-photo" style={{ aspectRatio: ratio }}><img className="framed-image" src={versions[index].url} style={cropStyle(crop, ratio)} alt={alt} draggable={false} /></span>;
  }
  function versionCard(index: number, label = versions[index].label) {
    const isSelected = selected === index;
    return <button key={index} className="preview-option" aria-pressed={isSelected} aria-label={`${label}${isSelected ? ', selected' : ''}`} disabled={editOpen || busy} onClick={() => chooseVersion(index)}>{versionThumbnail(index)}<span className="preview-option-caption"><span>{label}<small>{isSelected ? 'Selected' : 'Select version'}</small></span>{isSelected ? <CheckCircle size={20} weight="fill" /> : <Circle size={20} />}</span></button>;
  }
  function shapeControls() { return <div className="frame-choice"><p>Adjust size and position if you need to.</p><div className="segmented" role="group" aria-label="Frame shape"><button aria-pressed={ratio === .75} onClick={() => setRatio(.75)}>Portrait <span>3:4</span></button><button aria-pressed={ratio === 1} onClick={() => setRatio(1)}>Square <span>1:1</span></button></div></div>; }
  const showingPair = step === 0 && mode === 'ai' && delivered > 0;
  const pageTitle = posted ? 'Your change is live. Let the opinions begin!' : ['One change. Let’s see it.', 'What would you like to know?', 'Looking good? Put it to a vote.'][step];
  if (!hydrated && error) return <main className="creator-page"><p className="error">{error}<button className="text-button" onClick={() => location.reload()}>Try again</button><button className="text-button" onClick={onRestart}>Start a new change</button></p></main>;
  return <main className="creator-page upload-preview" inert={!hydrated} aria-busy={!hydrated}>
    <FileDropGuard onError={setError} /><p className="preview-sr-only" role="status" aria-live="polite">{announcement}</p>
    <div className="creator-intro"><h1 ref={heading} tabIndex={-1}>{pageTitle}</h1>{!posted && <p>{showingPair ? 'Check your photos, then add your question.' : ['Upload both photos, or let AI create your proposed change.', 'Ask about your change, and add a little context if you like.', 'One original. One proposed change. Your choice.'][step]}</p>}</div>
    {!posted && <ol className="create-steps" aria-label="Get opinions: steps">{['Photos', 'Question', 'Preview'].map((label, index) => <li key={label} className={step === index ? 'current' : step > index ? 'complete' : ''} aria-current={step === index ? 'step' : undefined}><span>{step > index ? <Check size={16} /> : index + 1}</span>{label}</li>)}</ol>}
    {libraryError && <p className="error" role="alert">{libraryError} <button className="text-button" onClick={() => void loadLibrary().then(lib => { setLibrary(lib); setLibraryError(''); }).catch(e => setLibraryError(e.message))}>Try again</button></p>}
    {error && <p className="error" role="alert">{error}</p>}{purchased && <p className="preview-notice" role="status">{purchased}</p>}
    {!posted && step === 0 && current && <p className="current-look-note">You already have a live change. Posting this one will close voting on “{current.description}”. Your results stay saved.</p>}
    {!posted && step === 0 && <>
      {mode === 'upload' ? <>
        {shapeControls()}<div className="upload-pair">{photoPanel('original')}{photoPanel('edited')}</div><div className="creator-footer"><span>Nothing is posted until you approve it.</span><button className="primary" disabled={!original || !edited || busy} onClick={() => go(1)}>Next: Your question</button></div>
      </> : !started ? <div className="upload-pair preview-ai-request">
        <aside className="preview-source-column">{photoPanel('original', true)}</aside>
        <div className="preview-proposed-column">
          <div className="upload-heading"><span className="photo-label edited-label">Proposed change</span><button type="button" className="text-button" disabled={loading || !!pending} onClick={() => chooseMethod('upload')}>Other options</button></div>
          <section className="preview-ai-card">
          <div className="preview-ai-title"><Sparkle size={25} weight="duotone" /><h2 ref={aiHeading} tabIndex={-1}>{aiPackages ? 'Let’s see how it looks.' : 'See your change before you make it.'}</h2></div><p>{aiPackages ? 'Turn your idea into a realistic preview you can put to a vote.' : 'See your idea in a lifelike edit of your own photo. Built to preserve the person, pose and setting, so you can focus on the change.'}</p>
          {!aiPackages && !pending && <details className="preview-proof"><summary>See what’s possible</summary><div>{exampleVersions.map(version => <figure key={version.label}><img src={version.url} alt={`${version.label} example`} /><figcaption>{version.label}</figcaption></figure>)}</div></details>}
          <label className="field"><span>What would you like to change?</span><textarea rows={3} maxLength={300} disabled={!!pending} value={request} onChange={e => setRequest(e.target.value)} placeholder="Try a soft copper hair colour." /></label>
          <details className="preview-reference"><summary>Add a reference photo (optional)</summary><p>Have a particular hairstyle, colour or pair of glasses in mind? Add a photo to guide the details.</p><input ref={node => { inputs.current.reference = node; }} className="file-input" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload reference photo" disabled={!!pending || busy} onChange={e => { void loadPhoto(e.target.files?.[0], 'reference'); e.target.value = ''; }} />
            {reference ? <div className="preview-reference-photo"><img src={reference.url} alt="Your reference photo" /><button className="text-button" disabled={busy || !!pending} onClick={() => setReference(null)}><X size={17} /> Remove</button></div> : <button className="text-button" disabled={busy || !!pending} onClick={() => inputs.current.reference?.click()}><ImageSquare size={18} /> Add a reference photo</button>}
            {(loadingPhoto === 'reference' || savingPhoto === 'reference') && <p role="status">{loadingPhoto === 'reference' ? 'Preparing reference photo…' : 'Saving reference photo…'}</p>}
            {reference && <label className="field"><span>What should we use from this image?</span><input maxLength={250} disabled={!!pending} value={referenceNote} onChange={e => setReferenceNote(e.target.value)} placeholder="Just the hair colour, not the cut." /></label>}
          </details>
          {pending === 'ai' ? <div className="preview-payment-pending" role="status"><h3>Confirming your payment…</h3><p>No need to pay again. Your package will be ready once payment is confirmed.</p></div> : billingError ? <p className="error" role="alert">{billingError} <button className="text-button" onClick={() => void refreshAccount().catch(e => setBillingError(e.message))}>Try again</button></p> : aiPackages === null ? <p role="status">Checking your purchases…</p> : aiPackages > 0 ? <>
            <div className="preview-paid"><CheckCircle size={23} weight="fill" /><div><h3 ref={paymentHeading} tabIndex={-1}>{justPaid ? 'Paid and ready' : `${aiPackages} AI ${aiPackages === 1 ? 'package available' : 'packages available'}`}</h3><p>Your first image + one more included</p></div></div>

            <button className="primary" disabled={!request.trim() || busy || !original} onClick={startGeneration}>Create my change</button>
          </> : <>
            <div className="preview-package"><strong>Your first image + one more included</strong><div><strong>US$3.99 + tax</strong><span>One-time purchase. No subscription.</span></div></div>
            <button className="primary" disabled={!request.trim() || busy || !original} onClick={() => setCheckout('ai')}>Continue to payment</button>
          </>}
          <details className="preview-policy"><summary>How it works</summary>
            <p>Create your first image, then use your second to refine it or start again from the original. Keep both and choose your favourite.</p>
            <p>There’s no deadline to create your image or use your optional edit. You can request a refund within <strong>30 days of purchase</strong> if you haven’t started creating your first image.</p>
          </details>
          </section>
        </div>
      </div> : job === 'initial' || job === 'edit' ? <div className="preview-progress" aria-busy="true"><img src={job === 'edit' ? editSourceUrl : original?.url} alt={job === 'edit' ? editSourceLabel : 'Your original photo'} /><Sparkle className="preview-pulse" size={28} weight="duotone" /><h2 ref={statusHeading} tabIndex={-1}>{job === 'edit' ? editingOriginal ? 'Creating your new version…' : 'Creating your edit…' : 'Creating your change…'}</h2><p>{elapsed >= 45 ? 'Still working on your image. Your progress is saved.' : job === 'edit' ? 'Your earlier versions stay available.' : 'Bringing your requested change to life.'}</p><progress aria-label="Creating image" /><p className="preview-elapsed">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')} elapsed</p></div> : <section className="preview-generation">
        <div className="preview-gallery-heading"><h2 ref={galleryHeading} tabIndex={-1}>{delivered ? delivered === 1 ? 'Here’s your change.' : 'Choose the version you like best.' : 'Let’s try that again.'}</h2>{!delivered && <p>Your image didn’t finish. Your package is saved.</p>}</div>
        {jobError && <p className="preview-recovery" role="alert">{jobError}</p>}
        {generationPreview && <div className="preview-pair-review">
          {adjustFraming && edited ? <section id="preview-framing">{shapeControls()}<div className="upload-pair">{photoPanel('original')}{photoPanel('edited')}</div></section> : <ComparisonPair item={generationPreview} />}
          {editsRemaining > 0 && <div className="preview-photo-actions">
            <div>{server?.format === 'edits' && <button className="text-button" disabled={busy || editOpen} aria-expanded={editOpen && editingOriginal} aria-controls="preview-edit-panel" onClick={e => openEdit(-1, e.currentTarget)}>Start again from original photo</button>}</div>
            <div><button className="text-button" disabled={busy || editOpen || selected === null} aria-expanded={editOpen && !editingOriginal} aria-controls="preview-edit-panel" onClick={e => { if (selected !== null) openEdit(selected, e.currentTarget); }}><Sparkle size={17} /> Edit this version</button></div>
          </div>}
        </div>}
        {delivered > 1 && <div className="preview-version-history"><h3>Your versions</h3><div className="preview-options">{deliveredIndexes.map(i => versionCard(i))}</div></div>}
        {!delivered && <button className="primary" disabled={busy} onClick={() => void generate('retry')}>Try creating my change again</button>}
        {delivered > 0 && <div className="preview-photo-footer">
          <div className="preview-selection">
            <div className="preview-selection-summary">
              <strong>{delivered} {delivered === 1 ? 'image' : 'images'} created{editsRemaining > 0 && ` · ${editsRemaining} more included`}</strong>
              {selected !== null && <div className="preview-image-tools" role="group" aria-label="Photo tools">
                <button type="button" className="preview-tool-button" onClick={() => setLargeImage(selected)}><ArrowsOut size={18} aria-hidden="true" /> View larger</button>
                <button type="button" className="preview-tool-button" disabled={busy || editOpen} aria-expanded={adjustFraming} aria-controls="preview-framing" onClick={() => void toggleFraming()}><Crop size={18} aria-hidden="true" />{adjustFraming ? 'Done framing' : 'Adjust framing'}</button>
              </div>}
            </div>
            {!editOpen && <button className="primary" disabled={selected === null || busy} onClick={() => void continueToQuestion()}>Next: Your question</button>}
          </div>
          {!editOpen && <button className="text-button preview-quality-link" disabled={busy} onClick={() => { setQualityTarget(selected ?? deliveredIndexes[0]); setQuality('form'); }}>Something wrong with an image?</button>}
        </div>}
        {editOpen && <form id="preview-edit-panel" className="preview-refinement" onSubmit={e => { e.preventDefault(); if (editText.trim() && !busy) void generate('refine'); }}>
          <div className="preview-edit-source"><img src={editSourceUrl} alt={editSourceLabel} /><strong>{editSourceLabel}</strong></div><label className="field"><span>{editingOriginal ? 'What would you like to try this time?' : 'What would you like to adjust in this version?'}</span><textarea ref={editField} required rows={2} maxLength={400} value={editText} onChange={e => { setEditText(e.target.value); editRequest.current = null; }} placeholder={editingOriginal ? 'Describe your change again, with any new details.' : 'Make the colour a little more subtle.'} /></label><div className="preview-edit-actions"><button className="primary" disabled={!editText.trim() || busy}>{editingOriginal ? editFailed ? 'Try again' : 'Create a new version' : editFailed ? 'Retry this edit' : 'Create my edit'}</button><p>{editsRemaining === 1 ? 'Creates your last included image.' : `Creates 1 of your ${editsRemaining} remaining images.`} Your earlier versions stay available.</p><button type="button" className="text-button" onClick={cancelEdit}>{editingOriginal ? 'Cancel' : 'Cancel edit'}</button></div>
        </form>}
      </section>}
    </>}
    {!posted && step === 1 && <form className="details-form" onSubmit={e => { e.preventDefault(); go(2); }}>
      <label className="field"><span id="preview-name-label">Your display name</span><small id="preview-name-hint">The name people will see with your change.</small><input aria-labelledby="preview-name-label" aria-describedby="preview-name-hint" required maxLength={40} value={name} onChange={e => setName(e.target.value)} placeholder="First name or nickname" autoComplete="nickname" /></label>
      <label className="field"><span id="preview-question-label">What would you like people to weigh in on?</span><small id="preview-question-hint">Ask one question about the change in your photos.</small><textarea aria-labelledby="preview-question-label" aria-describedby="preview-question-hint" required rows={3} maxLength={160} value={question} onChange={e => setQuestion(e.target.value)} placeholder={"Should I let my grey grow in?\nWould these glasses suit me?\nShould I try a shorter haircut?"} /></label>
      <label className="field"><span id="preview-context-label">Anything you’d like to add? (optional)</span><small id="preview-context-hint">Share what’s drawing you to this change—or making you hesitate. People will see this alongside your photos.</small><textarea aria-labelledby="preview-context-label" aria-describedby="preview-context-hint" rows={3} maxLength={250} value={context} onChange={e => setContext(e.target.value)} placeholder="I’m tired of colouring my hair, but going grey feels like a big step." /></label>
      <div className="creator-footer"><button type="button" className="text-button" onClick={() => go(0)}><ArrowLeft size={18} /> Back to photos</button><button className="primary" disabled={!name.trim() || !question.trim()}>Preview your change</button></div>
    </form>}
    {(posted || step === 2) && preview && <>
      {!posted && <div className="preview-toolbar"><div className="segmented" role="group" aria-label="Preview size"><button aria-pressed={!phone} onClick={() => setPhone(false)}>Desktop</button><button aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button></div></div>}
      <div className={`creation-preview ${phone ? 'phone-preview' : ''}`}><h2>{preview.description}</h2>{preview.context && <p className="comparison-context">{preview.context}</p>}<PreferenceVoting item={preview} disabled /></div>
      {!posted && <>
        <div className="photo-guidance final-photo-check"><p>Happy with your photos and framing?</p><button className="text-button" onClick={() => go(0)}><ArrowLeft size={17} /> Edit photos</button></div>
        <div className="publish-panel">
          {current && <div className="replacement-card"><p>Posting this change will close voting on “{current.description}”. Your results stay saved.</p><label className="consent"><input type="checkbox" checked={replace} disabled={busy} onChange={e => setReplace(e.target.checked)} /><span>Close that change and post this one.</span></label></div>}
          {library && !library.participation.unlocked && <p className="preview-notice">Give {Math.max(0, 10 - library.participation.votesGiven)} more opinions to unlock posting. Your photos and purchase stay saved. <a href="/" target="_blank" rel="noreferrer">Give opinions</a><button className="text-button" onClick={() => void refreshAccount().catch(e => setError(e.message))}>Check my progress</button></p>}
          {library?.nextPostAt && <p className="preview-notice" role="status">You can post again {nextPostTime.current}.</p>}
          <div className="creator-footer"><button className="text-button" disabled={busy} onClick={() => go(1)}><ArrowLeft size={18} /> Edit question</button><button className="primary" disabled={!canPublish} onClick={() => void publishChange()}>{loading ? 'Posting your change…' : replace ? 'Close & post my change' : 'Post my change'}</button></div>
        </div>
      </>}
    </>}

    {posted && <div className="creator-footer"><a className="primary" href={`/c/${draftId}`}>View my change</a></div>}
    {posted && started && <section className="preview-generation"><details className="preview-earlier"><summary>Your generated versions</summary><div className="preview-options">{deliveredIndexes.map(i => <button className="preview-option" key={i} onClick={() => setLargeImage(i)}>{versionThumbnail(i, versions[i].label)}<span className="preview-option-caption">{versions[i].label}</span></button>)}</div></details></section>}
    {localPreview && import.meta.env.DEV && <details className="preview-controls"><summary>Local testing</summary>
      <div className="preview-control-actions"><button className="text-button" disabled={loading || saving} onClick={async () => { try { if (!posted) await saveDraft(); onRestart(); } catch (e) { setError((e as Error).message); } }}><ArrowCounterClockwise size={15} /> Start a new change</button><a className="text-button" href="/create" target="_blank" rel="noreferrer">Current upload page</a><a className="text-button" href="/account" target="_blank" rel="noreferrer">Purchases and refunds</a></div>
      {drafts.filter(d => d.id !== draftId).length > 0 && <div><strong>Saved changes</strong><ul>{drafts.filter(d => d.id !== draftId).map(d => { const saved = JSON.parse(d.state) as DraftState; return <li key={d.id}><a href={`?draft=${d.id}`}>{saved.question || saved.request || 'Untitled change'}{d.published_id ? ' · Posted' : ''}</a></li>; })}</ul></div>}
      <p>Stripe is in test mode. Use 4242 4242 4242 4242, any future expiry, and any three-digit CVC. Image generation is live.</p>
      <p>{saving ? 'Saving your draft…' : 'Your draft saves automatically.'} {server?.budget && `Image budget used or reserved: US$${server.budget.used.toFixed(2)} of US$10.`}</p>
    </details>}
    {checkout && <Dialog title="Bring your idea to life." kind="preview-payment" close={cancelCheckout} emblem={<div className="modal-emblem"><CreditCard size={29} weight="duotone" /></div>}>
      {error && <p className="error" role="alert">{error}</p>}
      {original && <div className="preview-order"><img src={original.url} alt="Original photo for this order" /><p>{request}</p></div>}
      <p>Get a realistic preview of your change, plus a second version if you want to try it another way. Keep both and choose your favourite.</p>
      <div className="preview-checkout-price"><strong>US$3.99 + tax</strong><span>One-time purchase. No subscription.</span></div>

      <div className="preview-checkout-actions"><button className="primary" disabled={loading} onClick={() => void finishCheckout()}>{loading ? 'Opening Stripe…' : 'Continue to secure payment'}</button><button className="text-button" disabled={loading} onClick={cancelCheckout}>Back to my change</button></div>
    </Dialog>}
    {quality && <Dialog title={quality === 'form' ? 'Something wrong with an image?' : quality === 'retrying' ? 'Retrying this image…' : quality === 'review' ? 'Check the retried image.' : quality === 'manual' ? 'Let us take a look.' : 'Ready for manual review'} kind={`preview-quality-${quality}`} close={() => setQuality(null)}>
      {error && <p className="error" role="alert">{error}</p>}
      {quality === 'form' && <><label className="field"><span>Which image?</span><select value={qualityTarget} onChange={e => setQualityTarget(Number(e.target.value))}>{versions.map((version, i) => (outputSlots[i]?.status === 'delivered') && <option key={i} value={i}>{version.label}</option>)}</select></label><label className="field"><span>What went wrong?</span><select value={qualityReason} onChange={e => setQualityReason(e.target.value)}><option>It doesn’t look like the same person.</option><option>It ignored my requested change.</option><option>The image is corrupted.</option></select></label><p>A corrective retry won’t use your optional edit or another package. If the problem remains, we can review it for a refund. Simply preferring a different look doesn’t automatically qualify.</p><button className="primary" disabled={loading} onClick={() => retryImages.includes(qualityTarget) ? setQuality('manual') : void qualityAction('repair')}>{retryImages.includes(qualityTarget) ? 'Request manual review' : 'Retry this image'}</button></>}
      {quality === 'retrying' && <p role="status">Your earlier versions stay available. This retry doesn’t use your optional edit.</p>}
      {quality === 'review' && <><img className="preview-quality-image" src={versions[qualityTarget].url} alt="Retried version" /><div className="preview-checkout-actions"><button className="primary" onClick={() => { chooseVersion(qualityTarget); setQuality(null); }}>Keep this version</button><button className="text-button" onClick={() => setQuality('manual')}>Still a problem</button></div></>}
      {quality === 'manual' && <><p>We’ll review the original photo, requested change and reported problem. A refund is considered if the promised output can’t be delivered.</p><button className="primary" disabled={loading} onClick={() => void qualityAction('review')}>Request manual review</button></>}
      {quality === 'sent' && <><button className="primary" onClick={() => setQuality(null)}>Back to my versions</button></>}
    </Dialog>}
    {largeImage !== null && <ImageViewer key={versions[largeImage].url} src={versions[largeImage].url} label={versions[largeImage].label} close={() => setLargeImage(null)} />}

  </main>;
}
