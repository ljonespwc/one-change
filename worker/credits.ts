export type CreditPurchase={id:string;user_id:string;package:'ai'|'posting';session_id:string;payment_intent_id:string|null;status:string;paid_at:string|null;draft_id:string|null;amount_total:number;amount_subtotal:number;units:number;used_units:number;held_units:number;available_units:number;refund_amount:number;refund_pending:number};
export async function balance(db:D1Database,userId:string) {
  return await db.prepare("SELECT COALESCE(SUM(CASE WHEN package='ai' THEN available_units ELSE 0 END),0) AS aiPackages,COALESCE(SUM(CASE WHEN package='posting' THEN available_units ELSE 0 END),0) AS postingCredits FROM test_credit_balances WHERE user_id=?").bind(userId).first() || {aiPackages:0,postingCredits:0};
}
export async function creditPurchases(db:D1Database,userId:string) {
  return (await db.prepare('SELECT * FROM test_credit_balances WHERE user_id=? AND status=\'paid\' ORDER BY paid_at DESC,id').bind(userId).all<CreditPurchase>()).results;
}
export function refundQuote(p:CreditPurchase,now=Date.now()) {
  const withinWindow=!!p.paid_at && now-Date.parse(p.paid_at.replace(' ','T')+'Z')<=30*86400000;
  if(!withinWindow || p.status!=='paid' || p.available_units<1 || p.refund_pending || !p.payment_intent_id || !p.amount_total)return null;
  return {units:p.available_units,amount:Math.min(p.amount_total-p.refund_amount,Math.round(p.amount_total*p.available_units/p.units)),subtotal:Math.round(p.amount_subtotal*p.available_units/p.units)};
}
