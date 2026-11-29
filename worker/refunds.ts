import type Stripe from 'stripe';
import {refundQuote,type CreditPurchase} from './credits.ts';

type RefundRow={id:string;purchase_id:string;stripe_id:string|null;amount:number;units:number;status:string;created_at:string};
const identifier=(value:string|{id:string}|null)=>typeof value==='string'?value:value?.id;

export async function syncRefunds(db:D1Database,stripe:Stripe,purchaseId:string,live=false) {
  const p=await db.prepare('SELECT * FROM test_credit_balances WHERE id=?').bind(purchaseId).first<CreditPurchase>();
  if(!p?.payment_intent_id || !p.amount_total)return;
  const intent=await stripe.paymentIntents.retrieve(p.payment_intent_id);
  if(intent.livemode!==live || intent.currency!=='usd' || intent.amount!==p.amount_total)throw Error('Unexpected test payment');
  const refunds=await stripe.refunds.list({payment_intent:p.payment_intent_id,limit:100}).autoPagingToArray({limit:1000});
  for(const refund of refunds) {
    if(identifier(refund.payment_intent)!==p.payment_intent_id || refund.currency!=='usd' || refund.amount<1 || refund.amount>p.amount_total)throw Error('Unexpected test refund');
    const known=await db.prepare('SELECT * FROM test_refunds WHERE stripe_id=? OR (id=? AND purchase_id=?)').bind(refund.id,refund.metadata?.onechange_refund || '',p.id).first<RefundRow>();
    const status=refund.status || 'pending';
    if(!['pending','requires_action','succeeded','failed','canceled'].includes(status))throw Error('Unknown refund status');
    if(known) {
      if(known.purchase_id!==p.id || (known.stripe_id && known.stripe_id!==refund.id) || known.amount!==refund.amount)throw Error('Refund does not match request');
      await db.prepare("UPDATE test_refunds SET stripe_id=?,status=CASE WHEN status IN ('succeeded','failed','canceled') THEN status ELSE ? END WHERE id=?").bind(refund.id,status,known.id).run();
    } else {
      await db.prepare("INSERT INTO test_refunds(id,purchase_id,stripe_id,amount,units,source,status) VALUES(?,?,?,?,?,'stripe',?) ON CONFLICT(stripe_id) DO UPDATE SET status=CASE WHEN test_refunds.status IN ('succeeded','failed','canceled') THEN test_refunds.status ELSE excluded.status END")
        .bind(refund.id,p.id,refund.id,refund.amount,Math.min(p.units,Math.max(1,Math.ceil((refund.amount-.5)*p.units/p.amount_total))),status).run();
    }
  }
}

export async function refundPaymentEvent(db:D1Database,stripe:Stripe,object:{payment_intent?:string|{id:string}|null},live=false) {
  const paymentId=identifier(object.payment_intent || null);
  if(!paymentId)return;
  const purchase=await db.prepare('SELECT id FROM test_purchases WHERE payment_intent_id=?').bind(paymentId).first<{id:string}>();
  if(purchase)await syncRefunds(db,stripe,purchase.id,live);
}

export async function requestUnusedRefund(db:D1Database,stripe:Stripe,userId:string,purchaseId:string,requestId:string,expectedUnits:number,live=false) {
  const purchase=await db.prepare('SELECT * FROM test_credit_balances WHERE id=? AND user_id=?').bind(purchaseId,userId).first<CreditPurchase>();
  if(!purchase)throw Error('purchase_not_found');
  await syncRefunds(db,stripe,purchase.id,live);
  let row=await db.prepare('SELECT * FROM test_refunds WHERE id=?').bind(requestId).first<RefundRow>();
  if(row && row.purchase_id!==purchase.id)throw Error('refund_changed');
  if(!row) {
    const fresh=await db.prepare('SELECT * FROM test_credit_balances WHERE id=?').bind(purchase.id).first<CreditPurchase>();
    const quote=refundQuote(fresh!);
    if(!quote || expectedUnits!==quote.units)throw Error('refund_changed');
    await db.prepare("INSERT INTO test_refunds(id,purchase_id,amount,units,source,status) VALUES(?,?,?,?,'customer','requested')").bind(requestId,purchase.id,quote.amount,quote.units).run();
    row=await db.prepare('SELECT * FROM test_refunds WHERE id=?').bind(requestId).first<RefundRow>();
  }
  if(row!.status!=='requested')return {id:row!.id,status:row!.status,amount:row!.amount};
  // A lost response can be retried with the same key; after its retention window,
  // keep the reservation for manual review instead of risking a second refund.
  if(Date.now()-Date.parse(row!.created_at.replace(' ','T')+'Z')>23*3600000)return {id:row!.id,status:'review',amount:row!.amount};
  try {
    const refund=await stripe.refunds.create({payment_intent:purchase.payment_intent_id!,amount:row!.amount,reason:'requested_by_customer',metadata:{onechange_refund:row!.id,onechange_purchase:purchase.id}},{idempotencyKey:`onechange-${live?"live":"test"}-refund-${row!.id}`});
    if(identifier(refund.payment_intent)!==purchase.payment_intent_id || refund.amount!==row!.amount)throw Error('Unexpected refund');
    await syncRefunds(db,stripe,purchase.id,live);
    const saved=await db.prepare('SELECT status FROM test_refunds WHERE id=?').bind(row!.id).first<{status:string}>();
    return {id:row!.id,status:saved!.status,amount:row!.amount};
  } catch(error) {
    // A definitive invalid request did not initiate a refund. Network failures are
    // ambiguous: keep the hold and the same request ID for safe reconciliation.
    if((error as {type?:string}).type==='StripeInvalidRequestError')await db.prepare("UPDATE test_refunds SET status='failed' WHERE id=? AND stripe_id IS NULL AND status='requested'").bind(row!.id).run();
    throw Error('refund_retry');
  }
}
