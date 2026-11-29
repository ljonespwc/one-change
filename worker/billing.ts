import Stripe from 'stripe';
import {budgetWindow,budgetUsage} from './generationBudget.ts';
import {balance,creditPurchases,refundQuote} from './credits.ts';
import {syncRefunds,refundPaymentEvent,requestUnusedRefund} from './refunds.ts';
import {aiPackages,startAiPackage,simulateAiOutput} from './aiCredits.ts';
export {balance} from './credits.ts';

export interface BillingEnv {
  DB: D1Database;
  BILLING_MODE?: string;
  STRIPE_TEST_SECRET_KEY?: string;
  STRIPE_TEST_WEBHOOK_SECRET?: string;
  LOCAL_EMAIL?: string;
  STRIPE_LIVE_SECRET_KEY?: string;
  STRIPE_LIVE_WEBHOOK_SECRET?: string;
  STRIPE_AI_PRICE_ID?: string;
  STRIPE_AI_PRODUCT_ID?: string;
  AI_GENERATION_ENABLED?: string;
  OPENAI_API_KEY?: string;
  AI_TEST_BUDGET_USD?: string;
  AI_DAILY_BUDGET_USD?: string;
  IMAGES?: R2Bucket;
}

// Package, amount and grant are server-owned. Hosted live IDs are configured separately.
export const packages = {
  ai: {name:'AI photo creation', price:'price_1UhAkjGdTbJ9pstPb2CTdr0X', product:'prod_VhsOdVYad9FEV4', units:1, amount:399},
  posting: {name:'Extra changes pack', price:'price_1UgSe1GdTbJ9pstPWhfeBZ6E', product:'prod_VhsOp5qAdKymC1', units:5, amount:499},
} as const;
type Package = keyof typeof packages;
type Purchase = {id:string;user_id:string;package:Package;session_id:string|null;status:string;draft_id:string|null;amount_subtotal:number};
// Old sandbox receipts still reconcile/refund at their actual purchase price.
function purchasePrice(order:Purchase,env?:BillingEnv) {
  if(env?.BILLING_MODE === 'live') {
    if(order.package!=='ai' || order.amount_subtotal!==399 || !env.STRIPE_AI_PRICE_ID || !env.STRIPE_AI_PRODUCT_ID)throw Error('Unexpected purchase');
    return {...packages.ai,price:env.STRIPE_AI_PRICE_ID,product:env.STRIPE_AI_PRODUCT_ID};
  }
  const pack=packages[order.package];
  if(order.package==='ai' && order.amount_subtotal===499)return {...pack,price:'price_1UgSdEGdTbJ9pstPCPKQ8NAO',amount:499};
  if(order.amount_subtotal!==pack.amount)throw Error('Unexpected purchase amount');
  return pack;
}
const json = (body:unknown, status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export const testBillingEnabled = (env:BillingEnv) => env.BILLING_MODE === 'test' && /^(sk|rk)_test_[A-Za-z0-9]+$/.test(env.STRIPE_TEST_SECRET_KEY || '');
const liveMode = (env?:BillingEnv) => env?.BILLING_MODE === 'live';
export const billingEnabled = (env:BillingEnv) => testBillingEnabled(env) || (liveMode(env) && /^(sk|rk)_live_[A-Za-z0-9]+$/.test(env.STRIPE_LIVE_SECRET_KEY || '') && /^price_[A-Za-z0-9]+$/.test(env.STRIPE_AI_PRICE_ID || '') && /^prod_[A-Za-z0-9]+$/.test(env.STRIPE_AI_PRODUCT_ID || ''));
const webhookSecret = (env:BillingEnv) => liveMode(env) ? env.STRIPE_LIVE_WEBHOOK_SECRET : env.STRIPE_TEST_WEBHOOK_SECRET;
const ready = (env:BillingEnv) => billingEnabled(env) && /^whsec_[A-Za-z0-9]+$/.test(webhookSecret(env) || '');
const validPackage = (value:unknown): value is Package => value === 'ai' || value === 'posting';
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validSession = (id:string,env?:BillingEnv) => (liveMode(env) ? /^cs_live_[A-Za-z0-9]{10,200}$/ : /^cs_test_[A-Za-z0-9]{10,200}$/).test(id);
const client = (env:BillingEnv) => new Stripe((liveMode(env) ? env.STRIPE_LIVE_SECRET_KEY : env.STRIPE_TEST_SECRET_KEY)!, {httpClient:Stripe.createFetchHttpClient(),maxNetworkRetries:1,timeout:15000});

const localTest=(request:Request,env:BillingEnv)=>testBillingEnabled(env) && env.LOCAL_EMAIL==='true' && ['localhost','127.0.0.1','[::1]'].includes(new URL(request.url).hostname);
async function billingDetails(db:D1Database,stripe:Stripe,userId:string,env:BillingEnv) {
  const purchases=await creditPurchases(db,userId);
  for(const p of purchases) {
    if(!p.payment_intent_id)await reconcile(db,stripe,p.session_id,userId,env);
    else await syncRefunds(db,stripe,p.id,liveMode(env));
  }
  const updated=await creditPurchases(db,userId);
  return {balances:await balance(db,userId),purchases:await Promise.all(updated.map(async p=>({id:p.id,package:p.package,paidAt:p.paid_at,amountSubtotal:p.amount_subtotal,amountTotal:p.amount_total,draftId:p.draft_id,used:p.used_units,available:p.available_units,held:p.held_units,refundQuote:refundQuote(p),refunds:(await db.prepare("SELECT id,amount,CASE WHEN status='requested' AND created_at<datetime('now','-23 hours') THEN 'review' ELSE status END AS status,units FROM test_refunds WHERE purchase_id=? ORDER BY created_at DESC,id").bind(p.id).all()).results}))),aiPackages:await aiPackages(db,userId)};
}

// Both signed webhooks and the authenticated return page use this same path.
// Retrieve from Stripe: never trust a success URL or a browser-supplied payment status.
export async function reconcile(db:D1Database,stripe:Stripe,sessionId:string,userId?:string,env?:BillingEnv) {
  const session=await stripe.checkout.sessions.retrieve(sessionId,{expand:['line_items.data.price']});
  const orderId=session.metadata?.onechange_order;
  if (!orderId) return null; // Other sandbox checkouts do not belong to this integration.
  const order=await db.prepare('SELECT * FROM test_purchases WHERE id=?').bind(orderId).first<Purchase>();
  if (!order || (userId && order.user_id !== userId)) return null;
  const item=session.line_items?.data[0];
  const price=item?.price;
  const pack=purchasePrice(order,env);
  const product=typeof price?.product === 'string' ? price.product : price?.product.id;
  if (session.livemode !== liveMode(env) || !validSession(session.id,env) || session.mode !== 'payment' ||
      session.client_reference_id !== order.id || (order.session_id && order.session_id !== session.id) ||
      session.metadata?.onechange_package !== order.package || session.line_items?.has_more || session.line_items?.data.length !== 1 ||
      item?.quantity !== 1 || price?.id !== pack.price || product !== pack.product || price.livemode !== liveMode(env) ||
      price.type !== 'one_time' || price.currency !== 'usd' || price.unit_amount !== pack.amount || price.tax_behavior !== 'exclusive' ||
      session.currency !== 'usd' || session.amount_subtotal !== pack.amount || (session.total_details?.amount_discount || 0) !== 0)
    throw new Error('Unexpected sandbox purchase');
  const status=session.status === 'complete' && session.payment_status === 'paid' ? 'paid' : session.status === 'expired' ? 'expired' : 'pending';
  if (status === 'paid') {
    const paymentId=typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id;
    if(!paymentId || !session.amount_total || session.amount_total<pack.amount)throw Error('Missing test payment');
    // One row per order plus a unique Checkout Session: retries/races cannot add a second grant.
    await db.prepare("UPDATE test_purchases SET session_id=?,status='paid',paid_at=COALESCE(paid_at,datetime('now')),payment_intent_id=?,amount_total=? WHERE id=? AND (session_id IS NULL OR session_id=?)")
      .bind(session.id,paymentId,session.amount_total,order.id,session.id).run();
    await syncRefunds(db,stripe,order.id,liveMode(env));
  } else if (status === 'expired') {
    await db.prepare("UPDATE test_purchases SET session_id=?,status='expired' WHERE id=? AND status<>'paid' AND (session_id IS NULL OR session_id=?)").bind(session.id,order.id,session.id).run();
  }
  await db.prepare('UPDATE test_purchases SET session_id=? WHERE id=? AND (session_id IS NULL OR session_id=?)').bind(session.id,order.id,session.id).run();
  const saved=await db.prepare('SELECT status FROM test_purchases WHERE id=?').bind(order.id).first<{status:string}>();
  return {status:saved!.status,package:order.package};
}

export async function billingWebhook(request:Request,env:BillingEnv,stripe?:Stripe) {
  if (!ready(env)) return json({error:'Payments are not configured.'},503);
  if (request.method !== 'POST') return json({error:'Method not allowed.'},405);
  const raw=await request.text();
  if (raw.length > 262144) return json({error:'Invalid event.'},413);
  stripe ||= client(env);
  let event:Stripe.Event;
  try {
    event=await stripe.webhooks.constructEventAsync(raw,request.headers.get('stripe-signature') || '',webhookSecret(env)!,300,Stripe.createSubtleCryptoProvider());
  } catch { return json({error:'Invalid event signature.'},400); }
  if (event.livemode !== liveMode(env)) return json({error:'Event mode does not match this environment.'},400);
  if(['refund.created','refund.updated','refund.failed','charge.refunded'].includes(event.type)) {
    try {await refundPaymentEvent(env.DB,stripe,event.data.object as Stripe.Refund,liveMode(env));return json({received:true});}
    catch {return json({error:'Refund confirmation could not be saved. Retry this event.'},500);}
  }
  if (!['checkout.session.completed','checkout.session.async_payment_succeeded','checkout.session.async_payment_failed','checkout.session.expired'].includes(event.type)) return json({received:true});
  const session=event.data.object as Stripe.Checkout.Session;
  if (!validSession(session.id,env)) return json({error:'Session mode does not match this environment.'},400);
  try {
    const result=await reconcile(env.DB,stripe,session.id,undefined,env);
    if (event.type === 'checkout.session.async_payment_failed' && result && result.status !== 'paid') {
      await env.DB.prepare("UPDATE test_purchases SET status='failed' WHERE session_id=? AND status<>'paid'").bind(session.id).run();
    }
    return json({received:true});
  } catch {
    // Non-2xx asks Stripe to retry. Do not log API errors, credentials or event payloads.
    return json({error:'Payment confirmation could not be saved. Retry this event.'},500);
  }
}

export async function billingApi(request:Request,env:BillingEnv,user:{id:string;email:string}|null,stripe?:Stripe) {
  const url=new URL(request.url);
  if (!user) return json({error:'Sign in to manage purchases.'},401);
  if (request.method !== 'GET' && request.headers.get('origin') !== url.origin) return json({error:'Please refresh and try again.'},403);
  if (url.pathname === '/api/billing' && request.method === 'GET') {
    if (!billingEnabled(env)) return json({mode:'off'});
    try {return json({mode:env.BILLING_MODE,checkoutReady:ready(env),aiTestAvailable:localTest(request,env),...await billingDetails(env.DB,stripe || client(env),user.id,env)});}
    catch {return json({error:'Purchases could not be refreshed. Please try again.'},502);}
  }
  if (!ready(env)) return json({error:'Checkout is not ready yet.'},503);
  stripe ||= client(env);
  if(url.pathname==='/api/billing/refund' && request.method==='POST') {
    let body:{purchaseId?:unknown;requestId?:unknown;units?:unknown};
    try {const raw=await request.text();if(raw.length>1024)throw Error();body=JSON.parse(raw);}catch{return json({error:'Invalid refund request.'},400);}
    if(typeof body.purchaseId!=='string' || !idPattern.test(body.purchaseId) || typeof body.requestId!=='string' || !idPattern.test(body.requestId) || !Number.isInteger(body.units) || Number(body.units)<1 || Number(body.units)>5)return json({error:'Invalid refund request.'},400);
    try {return json(await requestUnusedRefund(env.DB,stripe,user.id,body.purchaseId,body.requestId,Number(body.units),liveMode(env)));}
    catch(error) {
      const message=error instanceof Error?error.message:'';
      if(message.includes('purchase_not_found'))return json({error:'That purchase is not on this account.'},404);
      if(message.includes('refund_changed'))return json({error:'The refundable balance changed or its 30-day window ended. Refresh your purchases.'},409);
      return json({error:'We could not confirm the refund yet. Your unused credits are held safely; retry this same request.'},502);
    }
  }
  if(url.pathname.startsWith('/api/billing/ai-test/') && request.method==='POST') {
    if(!localTest(request,env) || !env.IMAGES)return json({error:'Local sandbox controls only.'},404);
    let body:Record<string,unknown>;
    try {const raw=await request.text();if(raw.length>2048)throw Error();body=JSON.parse(raw);}catch{return json({error:'Invalid test request.'},400);}
    if(typeof body.requestId!=='string' || !idPattern.test(body.requestId))return json({error:'Invalid request ID.'},400);
    try {
      if(url.pathname.endsWith('/start')) {
        if(typeof body.purchaseId!=='string' || !idPattern.test(body.purchaseId) || !['test-photo-a','test-photo-b'].includes(String(body.original)) || typeof body.change!=='string' || !body.change.trim() || body.change.trim().length>300)return json({error:'Choose a test original and describe one change.'},400);
        return json(await startAiPackage(env.DB,user.id,body.requestId,body.purchaseId,String(body.original),body.change.trim()));
      }
      if(url.pathname.endsWith('/output')) {
        if(typeof body.packageId!=='string' || !idPattern.test(body.packageId) || !Number.isInteger(body.slot) || Number(body.slot)<1 || Number(body.slot)>4 || !(body.parentId===null || typeof body.parentId==='string') || typeof body.fail!=='boolean')return json({error:'Invalid output request.'},400);
        return json(await simulateAiOutput(env.DB,env.IMAGES,user.id,body.packageId,body.requestId,Number(body.slot),body.parentId,body.fail));
      }
    }catch(error) {
      const message=error instanceof Error?error.message:'';
      if(message.includes('purchase_not_found'))return json({error:'That package is not on this account.'},404);
      return json({error:'That output is already in progress, delivered, or unavailable. Refresh the package; edits require a completed image and an available edit.'},409);
    }
  }
  const outputPath=url.pathname.match(/^\/api\/billing\/ai-output\/([a-zA-Z0-9-]+)$/);
  if(outputPath && request.method==='GET' && localTest(request,env) && env.IMAGES) {
    const output=await env.DB.prepare("SELECT o.result_key FROM test_ai_outputs o JOIN test_ai_packages a ON a.id=o.package_id JOIN test_purchases p ON p.id=a.purchase_id WHERE o.id=? AND p.user_id=? AND o.status='delivered'").bind(outputPath[1],user.id).first<{result_key:string}>();
    const saved=output?await env.IMAGES.get(output.result_key):null;
    return saved?new Response(saved.body,{headers:{'Content-Type':saved.httpMetadata?.contentType || 'image/svg+xml','Cache-Control':'private, no-store','Content-Security-Policy':"default-src 'none'; sandbox"}}):json({error:'Not found.'},404);
  }
  if (url.pathname === '/api/billing/checkout' && request.method === 'POST') {
    let body:{package?:unknown;requestId?:unknown;draftId?:unknown};
    try {const raw=await request.text();if(raw.length>1024)throw Error();body=JSON.parse(raw);} catch {return json({error:'Choose a package and try again.'},400);}
    if (!validPackage(body.package) || typeof body.requestId !== 'string' || !idPattern.test(body.requestId)) return json({error:'Choose a package and try again.'},400);
    if(body.package==='posting')return json({error:'Extra posting packages are no longer offered.'},410);
    if (!localTest(request,env)) {
      if (!env.OPENAI_API_KEY || env.AI_GENERATION_ENABLED !== 'true') return json({error:'Image creation is temporarily unavailable. Please try again later.'},503);
      const window=budgetWindow(env), row=await env.DB.prepare(`SELECT (${budgetUsage}) AS used`).bind(window.since).first<{used:number}>();
      if ((row?.used || 0)+2_000_000>window.limit) return json({error:'Image creation is at capacity for now. Your draft is saved. Please try again later.'},503);
      if (!body.draftId) return json({error:'Start with your photo before purchasing.'},400);
    }
    const pack=packages[body.package];
    const draftId=body.draftId ?? null;
    if(draftId!==null && (typeof draftId!=='string' || !idPattern.test(draftId) || !await env.DB.prepare('SELECT id FROM generation_drafts WHERE id=? AND user_id=? AND published_id IS NULL').bind(draftId,user.id).first()))return json({error:'That draft is not on this account.'},404);
    await env.DB.prepare('INSERT INTO test_purchases(id,user_id,package,draft_id,amount_subtotal) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(body.requestId,user.id,body.package,draftId,pack.amount).run();
    const order=await env.DB.prepare('SELECT * FROM test_purchases WHERE id=?').bind(body.requestId).first<Purchase>();
    if (!order || order.user_id !== user.id || order.package !== body.package || order.draft_id !== draftId) return json({error:'Please start a new checkout.'},409);
    // Stripe expires idempotency keys after 24h; never recreate an older order.
    const fresh=await env.DB.prepare("SELECT id FROM test_purchases WHERE id=? AND created_at>datetime('now','-23 hours')").bind(order.id).first();
    if (!fresh || order.status !== 'pending') return json({error:'Please start a new checkout.'},409);
    try {
      const selected=purchasePrice(order,env);
      const price=await stripe.prices.retrieve(selected.price);
      if (!price.active || price.livemode !== liveMode(env) || price.type !== 'one_time' || price.unit_amount !== selected.amount || price.currency !== 'usd' || price.tax_behavior !== 'exclusive' || price.product !== selected.product) throw Error('Unexpected test price');
      const checkout=order.session_id ? await stripe.checkout.sessions.retrieve(order.session_id) : await stripe.checkout.sessions.create({
        mode:'payment',line_items:[{price:selected.price,quantity:1}],managed_payments:{enabled:true},
        client_reference_id:order.id,metadata:{onechange_order:order.id,onechange_package:order.package},
        success_url:order.draft_id?`${url.origin}${localTest(request,env)?'/create-preview':'/create'}?draft=${order.draft_id}&checkout=success&session_id={CHECKOUT_SESSION_ID}`:`${url.origin}/account?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url:order.draft_id?`${url.origin}${localTest(request,env)?'/create-preview':'/create'}?draft=${order.draft_id}&checkout=cancelled`:`${url.origin}/account?checkout=cancelled`,
      },{idempotencyKey:`onechange-${env.BILLING_MODE}-${order.id}`});
      if (checkout.livemode !== liveMode(env) || !validSession(checkout.id,env) || checkout.status !== 'open' || !checkout.url || new URL(checkout.url).protocol !== 'https:' || !['checkout.stripe.com','checkout.link.com'].includes(new URL(checkout.url).hostname)) throw Error('Unexpected checkout');
      await env.DB.prepare('UPDATE test_purchases SET session_id=? WHERE id=? AND (session_id IS NULL OR session_id=?)').bind(checkout.id,order.id,checkout.id).run();
      return json({url:checkout.url});
    } catch { return json({error:'Secure checkout is unavailable. Please try again.'},502); }
  }
  if (url.pathname === '/api/billing/confirm' && request.method === 'POST') {
    let body:{sessionId?:unknown};
    try {const raw=await request.text();if(raw.length>1024)throw Error();body=JSON.parse(raw);} catch {return json({error:'Invalid checkout.'},400);}
    if (typeof body.sessionId !== 'string' || !validSession(body.sessionId,env)) return json({error:'Invalid checkout.'},400);
    // Do not use Stripe as an oracle for other users' Checkout Sessions.
    const order=await env.DB.prepare('SELECT id FROM test_purchases WHERE session_id=? AND user_id=?').bind(body.sessionId,user.id).first();
    if (!order) return json({error:'That checkout is not on this account.'},404);
    try {
      const result=await reconcile(env.DB,stripe,body.sessionId,user.id,env);
      if (!result) return json({error:'That checkout is not on this account.'},404);
      return json({...result,balances:await balance(env.DB,user.id)});
    } catch { return json({error:'We could not confirm this payment yet. Try checking again.'},502); }
  }
  return json({error:'Not found.'},404);
}
