import { Buffer } from 'node:buffer';
import { startAiPackage, reserveAiOutput, finishAiOutput } from './aiCredits.ts';
import { billingEnabled, type BillingEnv } from './billing.ts';
import { budgetWindow, budgetUsage } from './generationBudget.ts';
import { boundedForm, imageFile, json, publish } from './creator.ts';

export interface GenerationEnv extends BillingEnv {
  IMAGES: R2Bucket; IMAGE_JOBS: DurableObjectNamespace;
  OPENAI_API_KEY?: string; AI_GENERATION_ENABLED?: string; AI_TEST_BUDGET_USD?: string; AI_DAILY_BUDGET_USD?: string; AI_IMAGE_MODEL?: string;
}
type Draft = { id: string; user_id: string; state: string; original_key: string | null; reference_key: string | null; edited_key: string | null; package_id: string | null; published_id: string | null };
type Output = { id: string; slot: number; status: string; result_key: string | null; parent_id: string | null };
type Job = { id: string; draft_id: string; output_id: string; kind: 'normal' | 'repair'; prompt: string; parent_key: string | null; status: string };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const reserve = 2_000_000; // Conservative $2 reservation for one bounded high-quality image.
class GenerationError extends Error { constructor(message: string, public status = 400) { super(message); } }
export function generationEnabled(_request: Request, env: GenerationEnv) {
  return billingEnabled(env) && env.AI_GENERATION_ENABLED === 'true' && !!env.OPENAI_API_KEY && !!env.IMAGE_JOBS;
}
async function body(request: Request) {
  const text = await request.text();
  if (text.length > 16_384) throw new GenerationError('This draft is too large.');
  let data: Record<string, unknown>;
  try { data = JSON.parse(text); } catch { throw new GenerationError('Please refresh and try again.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new GenerationError('Invalid draft.');
  return data;
}
async function owned(env: GenerationEnv, id: string, userId: string) {
  const draft = await env.DB.prepare('SELECT * FROM generation_drafts WHERE id=? AND user_id=?').bind(id, userId).first<Draft>();
  if (!draft) throw new GenerationError('That draft is not on this account.', 404);
  return draft;
}
async function available(env: GenerationEnv, amount: number) {
  const window = budgetWindow(env);
  const row = await env.DB.prepare(`SELECT (${budgetUsage}) AS spent`).bind(window.since).first<{ spent: number }>();
  if ((row?.spent || 0) + amount > window.limit) throw new GenerationError('Image creation is at capacity for now. Your photos and package are saved. Please try again later.', 409);
}
async function readDraft(env: GenerationEnv, draft: Draft) {
  // An interrupted process never silently retries a potentially billed call.
  await env.DB.prepare("UPDATE generation_jobs SET status='failed',error='This image was interrupted. Retry when you are ready.',finished_at=datetime('now') WHERE draft_id=? AND status IN ('queued','running') AND created_at<datetime('now','-15 minutes')").bind(draft.id).run();
  await env.DB.prepare("UPDATE test_ai_outputs SET status='failed' WHERE package_id=? AND status='processing' AND id IN (SELECT output_id FROM generation_jobs WHERE kind='normal' AND status='failed')").bind(draft.package_id).run();
  const outputs = draft.package_id ? (await env.DB.prepare('SELECT id,slot,parent_id,status FROM test_ai_outputs WHERE package_id=? ORDER BY created_at,rowid').bind(draft.package_id).all()).results : [];
  const jobs = (await env.DB.prepare('SELECT id,output_id,kind,status,error,started_at,created_at FROM generation_jobs WHERE draft_id=? OR output_id IN (SELECT id FROM test_ai_outputs WHERE package_id=?) ORDER BY rowid').bind(draft.id, draft.package_id).all()).results;
  const pack = draft.package_id ? await env.DB.prepare('SELECT format FROM test_ai_packages WHERE id=?').bind(draft.package_id).first<{format:string}>() : null;
  const budget = env.LOCAL_EMAIL === 'true' ? await env.DB.prepare('SELECT COALESCE(SUM(cost_micros),0)/1000000.0 AS used FROM generation_jobs').first() : undefined;
  return { id: draft.id, format: pack?.format || 'edits', state: JSON.parse(draft.state), hasOriginal: !!draft.original_key, hasReference: !!draft.reference_key, hasEdited: !!draft.edited_key, started: !!draft.package_id, publishedId: draft.published_id, outputs, jobs, budget };
}
async function queue(env: GenerationEnv, draft: Draft, outputId: string, prompt: string, parentKey: string | null, kind: 'normal' | 'repair') {
  const id = crypto.randomUUID();
  const window = budgetWindow(env);
  const result = await env.DB.prepare(`INSERT INTO generation_jobs(id,draft_id,output_id,kind,prompt,parent_key,status,cost_micros) SELECT ?,?,?,?,?,?,'queued',? WHERE (${budgetUsage})+?<=?`)
    .bind(id, draft.id, outputId, kind, prompt, parentKey, reserve, window.since, reserve, window.limit).run();
  if (!result.meta.changes) throw new GenerationError('Image creation is at capacity for now. Your package is saved. Please try again later.', 409);
  // A failed dispatch leaves a queued SQL job. A subsequent explicit retry can
  // dispatch that same job; no second reservation or provider call is created.
  await dispatch(env, id);
}
async function dispatch(env: GenerationEnv, id: string) {
  const response = await env.IMAGE_JOBS.get(env.IMAGE_JOBS.idFromName(id)).fetch('https://image-job/queue', { method: 'POST', body: JSON.stringify({ id }) });
  if (!response.ok) throw new GenerationError('Your images are saved. Try again to resume creation.', 503);
}
async function initial(env: GenerationEnv, draft: Draft) {
  const state = JSON.parse(draft.state);
  const request = typeof state.request === 'string' ? state.request.trim() : '';
  if (!draft.original_key || !request || request.length > 300) throw new GenerationError('Add your photo and describe one change in 300 characters or fewer.');
  if (!draft.package_id) {
    const existing = await env.DB.prepare('SELECT id FROM test_ai_packages WHERE id=?').bind(draft.id).first<{ id: string }>();
    if (existing) { draft.package_id = existing.id; await env.DB.prepare('UPDATE generation_drafts SET package_id=? WHERE id=?').bind(existing.id, draft.id).run(); }
  }
  if (!draft.package_id) {
    await available(env, reserve);
    const purchase = await env.DB.prepare("SELECT id FROM test_credit_balances WHERE user_id=? AND package='ai' AND available_units=1 ORDER BY paid_at,id LIMIT 1").bind(draft.user_id).first<{ id: string }>();
    if (!purchase) throw new GenerationError('An AI package is needed to create these images.', 409);
    await startAiPackage(env.DB, draft.user_id, draft.id, purchase.id, draft.original_key, request, 'edits');
    await env.DB.prepare('UPDATE generation_drafts SET package_id=? WHERE id=?').bind(draft.id, draft.id).run();
    draft.package_id = draft.id;
  }
  const frozen = await env.DB.prepare('SELECT proposed_change,format FROM test_ai_packages WHERE id=?').bind(draft.package_id).first<{ proposed_change: string; format: string }>();
  for (const slot of frozen?.format === 'alternatives' ? [1, 2, 3] : [1]) {
    const existing = await env.DB.prepare("SELECT id,status FROM test_ai_outputs WHERE package_id=? AND slot=? AND status IN ('processing','delivered')").bind(draft.package_id, slot).first<Output>();
    if (existing) {
      const job = await env.DB.prepare("SELECT id FROM generation_jobs WHERE output_id=? AND status='queued'").bind(existing.id).first<{ id: string }>();
      if (job) await dispatch(env, job.id);
      continue;
    }
    const id = crypto.randomUUID();
    try {
      await reserveAiOutput(env.DB, draft.user_id, draft.package_id!, id, slot, null);
      await queue(env, draft, id, frozen!.proposed_change, null, 'normal');
    } catch (error) {
      // Keep a dispatched/queued job intact; only release an unqueued reservation.
      if (!await env.DB.prepare('SELECT id FROM generation_jobs WHERE output_id=?').bind(id).first()) await finishAiOutput(env.DB, id, null);
      throw error;
    }
  }
}

export async function generationApi(request: Request, env: GenerationEnv, userId: string | undefined) {
  if (!userId) return json({ error: 'Sign in to save your change and purchases.' }, 401);
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.headers.get('origin') !== url.origin) return json({ error: 'Please refresh and try again.' }, 403);
  try {
    if (url.pathname === '/api/generation' && request.method === 'GET') {
      return json((await env.DB.prepare('SELECT id,state,package_id,published_id,updated_at FROM generation_drafts WHERE user_id=? ORDER BY updated_at DESC LIMIT 20').bind(userId).all()).results);
    }
    const match = url.pathname.match(/^\/api\/generation\/([0-9a-f-]{36})(?:\/(.*))?$/i);
    if (!match || !uuid.test(match[1])) return json({ error: 'Not found.' }, 404);
    const [, id, action = ''] = match;
    if (!action && request.method === 'POST') {
      const data = await body(request), state = data.state as Record<string, unknown>;
      if (!state || typeof state !== 'object' || Array.isArray(state)) throw new GenerationError('Invalid draft.');
      if (typeof state.request !== 'string' || state.request.length > 300 || typeof state.referenceNote !== 'string' || state.referenceNote.length > 250) throw new GenerationError('Keep the change to 300 characters and reference notes to 250.');
      await env.DB.prepare('INSERT INTO generation_drafts(id,user_id) VALUES(?,?) ON CONFLICT(id) DO NOTHING').bind(id, userId).run();
      const draft = await owned(env, id, userId), previous = JSON.parse(draft.state);
      if (draft.published_id) throw new GenerationError('This change is already posted. Start a new one.', 409);
      if (draft.package_id && (state.request !== previous.request || state.referenceNote !== previous.referenceNote || state.mode !== previous.mode)) throw new GenerationError('This package is tied to its original photo and change. Start a new change to use a different request.', 409);
      await env.DB.prepare("UPDATE generation_drafts SET state=?,updated_at=datetime('now') WHERE id=?").bind(JSON.stringify(state), id).run();
      return json({ saved: true });
    }
    const draft = await owned(env, id, userId);
    if (!action && request.method === 'GET') return json(await readDraft(env, draft));
    const image = action.match(/^image\/(original|reference|edited|[0-9a-f-]{36})$/);
    if (image && request.method === 'GET') {
      let key = image[1] === 'original' ? draft.original_key : image[1] === 'reference' ? draft.reference_key : image[1] === 'edited' ? draft.edited_key : null;
      if (!key && uuid.test(image[1])) key = (await env.DB.prepare("SELECT result_key FROM test_ai_outputs WHERE id=? AND package_id=? AND status='delivered'").bind(image[1], draft.package_id).first<Output>())?.result_key || null;
      const saved = key ? await env.IMAGES.get(key) : null;
      return saved ? new Response(saved.body, { headers: { 'Content-Type': saved.httpMetadata?.contentType || 'image/webp', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } }) : json({ error: 'Photo not found.' }, 404);
    }
    if (request.method !== 'POST') return json({ error: 'Not found.' }, 404);
    if (action === 'resume' && draft.package_id) {
      const existing = await env.DB.prepare('SELECT id FROM generation_drafts WHERE package_id=? AND user_id=? AND published_id IS NULL ORDER BY updated_at DESC LIMIT 1').bind(draft.package_id,userId).first<{id:string}>();
      if (existing) return json({id:existing.id});
      const nextId = crypto.randomUUID(), state = {...JSON.parse(draft.state),step:0,accepted:false};
      await env.DB.prepare('INSERT INTO generation_drafts(id,user_id,state,original_key,reference_key,package_id) VALUES(?,?,?,?,?,?)').bind(nextId,userId,JSON.stringify(state),draft.original_key,draft.reference_key,draft.package_id).run();
      return json({id:nextId});
    }
    if (draft.published_id && action !== 'publish') throw new GenerationError('This change is already posted.', 409);
    const photo = action.match(/^photo\/(original|reference|edited)$/);
    if (photo) {
      if (draft.package_id) throw new GenerationError('These photos belong to the package you started. Start a new change to upload another photo.', 409);
      const form = await boundedForm(request), part = form.get('image');
      const key = `generation/${userId}/${id}/${photo[1]}-${crypto.randomUUID()}`;
      const validated = part ? await imageFile(part) : null;
      if (!validated && photo[1] !== 'reference' && form.get('remove') !== 'true') throw new GenerationError('Choose a photo.');
      if (validated) await env.IMAGES.put(key, validated.bytes, { httpMetadata: { contentType: validated.type } });
      const column = `${photo[1]}_key`;
      await env.DB.prepare(`UPDATE generation_drafts SET ${column}=?,updated_at=datetime('now') WHERE id=?`).bind(validated ? key : null, id).run();
      return json({ saved: true });
    }
    if (['start','retry','refine','repair'].includes(action) && !generationEnabled(request, env)) throw new GenerationError('Image creation is temporarily unavailable. Your photos and package are saved.', 503);
    if (action === 'start' || action === 'retry') {
      await readDraft(env, draft);
      await initial(env, draft);
      return json(await readDraft(env, draft), 202);
    }
    if (action === 'refine' || action === 'repair' || action === 'review') {
      const data = await body(request), fromOriginal = data.source === 'original';
      if (data.source !== undefined && (!fromOriginal || action !== 'refine' || data.outputId != null)) throw new GenerationError('Choose one starting photo.');
      const output = fromOriginal ? null : await env.DB.prepare("SELECT * FROM test_ai_outputs WHERE id=? AND package_id=? AND status='delivered'").bind(String(data.outputId || ''), draft.package_id).first<Output>();
      if (!output && !(fromOriginal && draft.package_id && draft.original_key)) throw new GenerationError('Choose your original photo or a completed version.');
      const note = action === 'refine' ? data.edit : data.reason;
      if (typeof note !== 'string' || !note.trim() || note.length > 400) throw new GenerationError('Describe the adjustment in 400 characters or fewer.');
      if (action !== 'refine') {
        if (!output) throw new GenerationError('Choose one of your completed versions.');
        if (action === 'review') {
          await env.DB.prepare('INSERT INTO generation_reviews(output_id,user_id,reason) VALUES(?,?,?) ON CONFLICT(output_id) DO NOTHING').bind(output.id, userId, note).run();
          return json({ requested: true });
        }
        const repair = await env.DB.prepare("SELECT id,status FROM generation_jobs WHERE output_id=? AND kind='repair' AND status<>'failed'").bind(output.id).first<{ id: string; status: string }>();
        if (repair) {
          if (repair.status === 'queued') await dispatch(env, repair.id);
          return json({ existing: true, status: repair.status });
        }
        await available(env, reserve);
        await queue(env, draft, output.id, `Correct this problem with the previous result: ${note.trim()}`, output.result_key, 'repair');
      } else {
        if (typeof data.requestId !== 'string' || !uuid.test(data.requestId)) throw new GenerationError('Refresh and try this edit again.');
        const parentId = output?.id || null;
        const duplicate = await env.DB.prepare("SELECT o.package_id,o.parent_id,j.prompt FROM test_ai_outputs o JOIN generation_jobs j ON j.output_id=o.id AND j.kind='normal' WHERE o.id=?").bind(data.requestId).first<{package_id:string;parent_id:string|null;prompt:string}>();
        if (duplicate) {
          if (duplicate.package_id!==draft.package_id || duplicate.parent_id!==parentId || duplicate.prompt!==note.trim()) throw new GenerationError('This edit request changed. Please start it again.',409);
          return json(await readDraft(env,draft));
        }
        const pack = await env.DB.prepare('SELECT format FROM test_ai_packages WHERE id=?').bind(draft.package_id).first<{format:string}>();
        if (fromOriginal && pack?.format !== 'edits') throw new GenerationError('Choose one of your completed versions.');
        const completed = (await env.DB.prepare("SELECT slot FROM test_ai_outputs WHERE package_id=? AND status='delivered'").bind(draft.package_id).all<{slot:number}>()).results;
        if (!completed.length) throw new GenerationError('Create your first image before starting an edit.',409);
        const processing = await env.DB.prepare("SELECT id FROM test_ai_outputs WHERE package_id=? AND status='processing'").bind(draft.package_id).first();
        if (processing) throw new GenerationError('Your current image is still being created.',409);
        const slot = pack?.format==='alternatives' ? 4 : completed.length+1;
        if (slot>(pack?.format==='alternatives'?4:2) || completed.some(o=>o.slot===slot)) throw new GenerationError('All the edits in this package have been used. You can choose any saved version.',409);
        await available(env, reserve);
        const outputId = data.requestId;
        await reserveAiOutput(env.DB, userId, draft.package_id!, outputId, slot, parentId);
        try { await queue(env, draft, outputId, note.trim(), output?.result_key || null, 'normal'); }
        catch (error) { if (!await env.DB.prepare('SELECT id FROM generation_jobs WHERE output_id=?').bind(outputId).first()) await finishAiOutput(env.DB, outputId, null); throw error; }
      }
      return json(await readDraft(env, draft), 202);
    }
    if (action === 'publish') {
      const data = await body(request), state = JSON.parse(draft.state);
      let editedKey = draft.edited_key;
      if (draft.package_id) editedKey = (await env.DB.prepare("SELECT result_key FROM test_ai_outputs WHERE id=? AND package_id=? AND status='delivered'").bind(String(state.selectedOutput || ''), draft.package_id).first<Output>())?.result_key || null;
      const [original, edited] = await Promise.all([draft.original_key ? env.IMAGES.get(draft.original_key) : null, editedKey ? env.IMAGES.get(editedKey) : null]);
      if (!original || !edited) throw new GenerationError('Choose both photos before posting.');
      const form = new FormData();
      form.set('original', new File([await original.arrayBuffer()], 'original', { type: original.httpMetadata?.contentType }));
      form.set('edited', new File([await edited.arrayBuffer()], 'edited', { type: edited.httpMetadata?.contentType }));
      form.set('metadata', JSON.stringify({ id: draft.id, name: state.name, description: state.question, context: state.context, framing: { ratio: state.ratio, original: state.originalCrop, edited: state.editedCrop }, replaceId: data.replaceId ?? null }));
      const result = await publish(new Request(request.url, { method: 'POST', body: form }), env, userId);
      if (result.ok) await env.DB.prepare('UPDATE generation_drafts SET published_id=? WHERE id=?').bind(id, id).run();
      return result;
    }
    return json({ error: 'Not found.' }, 404);
  } catch (error) {
    if (error instanceof GenerationError) return json({ error: error.message }, error.status);
    return json({ error: 'That request could not be completed. Your saved images and purchases are safe; refresh and try again.' }, 409);
  }
}

type ImageUsage = { input_tokens_details?: { text_tokens?: number; image_tokens?: number }; output_tokens?: number };
export function imageCost(usage?: ImageUsage) {
  if (!usage?.input_tokens_details || !Number.isFinite(usage.output_tokens)) return reserve;
  return Math.ceil((usage.input_tokens_details.text_tokens || 0) * 5 + (usage.input_tokens_details.image_tokens || 0) * 8 + (usage.output_tokens || 0) * 30);
}
export async function runGeneration(env: GenerationEnv, id: string, provider: typeof fetch = fetch) {
  const claimed = await env.DB.prepare("UPDATE generation_jobs SET status='running',started_at=datetime('now') WHERE id=? AND status='queued' RETURNING *").bind(id).first<Job>();
  if (!claimed) return;
  let cost = reserve, requestId: string | null = null;
  try {
    const draft = await env.DB.prepare('SELECT * FROM generation_drafts WHERE id=?').bind(claimed.draft_id).first<Draft>();
    const output = await env.DB.prepare('SELECT * FROM test_ai_outputs WHERE id=?').bind(claimed.output_id).first<Output>();
    const purchase = draft?.package_id ? await env.DB.prepare("SELECT p.status,p.held_units,a.proposed_change FROM test_ai_packages a JOIN test_credit_balances p ON p.id=a.purchase_id WHERE a.id=?").bind(draft.package_id).first<{ status: string; held_units: number; proposed_change: string }>() : null;
    if (!draft || !output || !purchase || purchase.status !== 'paid' || purchase.held_units || (claimed.kind === 'normal' && output.status !== 'processing')) { cost = 0; throw Error('unavailable'); }
    const state = JSON.parse(draft.state), keys = [draft.original_key!, ...(claimed.parent_key ? [claimed.parent_key] : []), ...(draft.reference_key ? [draft.reference_key] : [])];
    const images = await Promise.all(keys.map(async key => {
      const image = await env.IMAGES.get(key);
      if (!image) { cost = 0; throw Error('missing_photo'); }
      return { image_url: `data:${image.httpMetadata?.contentType};base64,${Buffer.from(await image.arrayBuffer()).toString('base64')}` };
    }));
    const prompt = claimed.parent_key
      ? `Image 1 is the original person. Image 2 is the version to adjust. Keep the same identity and everything else unchanged. Original requested change: ${purchase.proposed_change}\nAdjust image 2: ${claimed.prompt}`
      : output.slot > 1
        ? `Start again from the original photo. Keep everything exactly the same except the requested appearance change: ${purchase.proposed_change}\nFor this attempt: ${claimed.prompt}\nReturn one convincing edited photo of that same change.`
        : `Keep everything in this photo exactly the same except: ${claimed.prompt}\nReturn one convincing edited photo.`;
    const reference = draft.reference_key ? `\nThe last image is a reference only. Use it for this detail: ${state.referenceNote || 'the requested appearance change'}. Keep the person and scene from image 1.` : '';
    const safety = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(draft.user_id))).toString('hex');
    const response = await provider('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: env.AI_IMAGE_MODEL || 'gpt-image-2.6-sunburst', images, prompt: prompt + reference, n: 1, size: '1152x1536', quality: 'high', output_format: 'webp', output_compression: 90, moderation: 'auto', safety_identifier: safety }), signal: AbortSignal.timeout(12 * 60 * 1000) });
    requestId = response.headers.get('x-request-id');
    if (!response.ok) { if (response.status < 500) cost = 0; throw Error(response.status === 400 ? 'request_rejected' : 'provider_unavailable'); }
    const payload = await response.json() as { data?: { b64_json?: string }[]; usage?: ImageUsage; output_format?: string };
    cost = imageCost(payload.usage);
    const encoded = payload.data?.[0]?.b64_json;
    if (!encoded) throw Error('missing_output');
    const bytes = Buffer.from(encoded, 'base64');
    const validated = await imageFile(new File([bytes], 'generated.webp', { type: 'image/webp' }));
    const key = `generation/${draft.user_id}/${draft.id}/output-${id}.webp`;
    await env.IMAGES.put(key, validated.bytes, { httpMetadata: { contentType: validated.type } });
    let delivered = false;
    if (claimed.kind === 'normal') delivered = await finishAiOutput(env.DB, output.id, key);
    else {
      const result = await env.DB.prepare("UPDATE test_ai_outputs SET result_key=? WHERE id=? AND status='delivered' AND EXISTS(SELECT 1 FROM generation_jobs WHERE id=? AND status='running') AND EXISTS(SELECT 1 FROM test_ai_packages a JOIN test_credit_balances p ON p.id=a.purchase_id WHERE a.id=test_ai_outputs.package_id AND p.status='paid' AND p.held_units=0)").bind(key, output.id, id).run();
      delivered = !!result.meta.changes;
    }
    if (!delivered) { await env.IMAGES.delete(key); throw Error('unavailable'); }
    await env.DB.prepare("UPDATE generation_jobs SET status='completed',result_key=?,cost_micros=?,usage=?,provider_request_id=?,finished_at=datetime('now') WHERE id=?").bind(key, cost, JSON.stringify(payload.usage || null), requestId, id).run();
  } catch (error) {
    if (claimed.kind === 'normal') await finishAiOutput(env.DB, claimed.output_id, null);
    const message = error instanceof Error && error.message === 'request_rejected'
      ? 'The image request could not be accepted. Check your photo and description, or contact us for help.'
      : 'This image did not finish. Your completed versions are safe. You can retry without using another edit or package.';
    await env.DB.prepare("UPDATE generation_jobs SET status='failed',error=?,cost_micros=?,provider_request_id=?,finished_at=datetime('now') WHERE id=?").bind(message, cost, requestId, id).run();
  }
}
