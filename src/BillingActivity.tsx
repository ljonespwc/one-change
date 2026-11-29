import {CaretDown} from '@phosphor-icons/react';

export type Purchase={id:string;package:'ai'|'posting';paidAt:string;amountSubtotal:number;amountTotal:number;draftId:string|null;refunds:{amount:number;status:string}[]};
export type AiPackage={id:string;purchase_id:string;proposed_change:string;draft_id:string|null};
const money=(cents:number)=>`US$${new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(cents/100)}`;
const date=(value:string)=>new Date(value.replace(' ','T')+'Z');

export function BillingActivity({purchases,aiPackages,allowDraftLinks}:{purchases:Purchase[];aiPackages:AiPackage[];allowDraftLinks:boolean}) {
  if(!purchases.length)return <p className="billing-empty">Your purchases will appear here.</p>;
  return <div className="billing-history">{purchases.map(p=>{
    const pack=aiPackages.find(pack=>pack.purchase_id===p.id);
    const draftId=pack?.draft_id || p.draftId;
    const refunded=p.refunds.filter(r=>r.status==='succeeded').reduce((sum,r)=>sum+r.amount,0);
    return <details className="billing-purchase" key={p.id}>
      <summary><span className="billing-purchase-title">{p.package==='ai'?'AI photo creation':'Additional changes'}</span><time dateTime={date(p.paidAt).toISOString()}>{date(p.paidAt).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})}</time><CaretDown size={19} aria-hidden="true" /></summary>
      <div className="billing-receipt">
        {p.package==='ai' && p.amountSubtotal===399 && <p className="billing-included">Your first image + one more included</p>}
        {pack?.proposed_change && <p className="billing-change-description">{pack.proposed_change}</p>}
        <dl className="billing-receipt-totals">
          <div><dt>Subtotal</dt><dd>{money(p.amountSubtotal)}</dd></div>
          <div><dt>Tax</dt><dd>{money(p.amountTotal-p.amountSubtotal)}</dd></div>
          <div className="billing-total"><dt>Total paid</dt><dd>{money(p.amountTotal)}</dd></div>
          {refunded>0 && <div><dt>Refunded</dt><dd>{money(refunded)}</dd></div>}
        </dl>
        <p className="billing-reference">Purchase reference <span>{p.id}</span></p>
        {allowDraftLinks && draftId && <a className="text-button billing-saved-change" href={`${import.meta.env.DEV && location.pathname === "/create-preview" ? "/create-preview" : "/create"}?draft=${encodeURIComponent(draftId)}&saved=1`}>Open saved change</a>}
      </div>
    </details>;
  })}</div>;
}
