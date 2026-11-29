import {useEffect,useRef,useState} from 'react';
import {ArrowClockwise} from '@phosphor-icons/react';
import {BillingActivity,type Purchase,type AiPackage} from './BillingActivity';

type Billing={mode:'off'|'test'|'live';purchases?:Purchase[];aiPackages?:AiPackage[];aiTestAvailable?:boolean};
async function call<T>(path:string,body?:unknown):Promise<T> {
  const response=await fetch(path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined});
  const data=await response.json() as T & {error?:string};
  if(!response.ok)throw Error(data.error || 'Please try again.');
  return data;
}

export function BillingPanel() {
  const [billing,setBilling]=useState<Billing|null>(null);
  const [busy,setBusy]=useState('');
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const sessionId=useRef(new URLSearchParams(location.search).get('session_id'));
  const checking=useRef(false);
  const localDevelopment=import.meta.env.DEV && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  async function refresh() {
    if(busy)return;
    setBusy('refresh');setError('');
    try {setBilling(await call<Billing>('/api/billing'));}
    catch(cause){setError((cause as Error).message);}
    finally {setBusy('');}
  }
  async function confirm() {
    if(!sessionId.current || checking.current)return;
    checking.current=true;setBusy('confirm');setError('');
    try {
      const result=await call<{status:string}>('/api/billing/confirm',{sessionId:sessionId.current});
      setBilling(await call<Billing>('/api/billing'));
      setMessage(result.status==='paid'?'Payment confirmed. Your purchase is saved below.':result.status==='pending'?'Your payment is still processing. You can check its status again shortly.':'This payment did not complete.');
      if(result.status!=='pending') {sessionId.current=null;history.replaceState(null,'','/account');}
    }catch(cause){setError((cause as Error).message);}
    finally{checking.current=false;setBusy('');}
  }
  useEffect(()=>{
    let active=true;
    call<Billing>('/api/billing').then(data=>{
      if(!active)return;setBilling(data);
      if(data.mode!=='off') {
        if(new URLSearchParams(location.search).get('checkout')==='cancelled'){setMessage('Checkout cancelled. No purchase was made.');history.replaceState(null,'','/account');}
        if(sessionId.current)void confirm();
      }
    }).catch(()=>{if(active)setError('Purchases could not be loaded. Please try again.');});
    return ()=>{active=false;};
  },[]);
  return <section className="account-premium" aria-labelledby="billing-title">
    <div className="billing-heading"><h2 id="billing-title">Your purchases</h2><button className="text-button" aria-label="Refresh purchases" disabled={!!busy || (!billing && !error)} onClick={()=>void refresh()}><ArrowClockwise size={17} aria-hidden="true" />{busy==='refresh'?'Refreshing…':'Refresh'}</button></div>
    {message && <p className="billing-message" role="status">{message}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {sessionId.current && <button className="account-outline-button" disabled={!!busy} onClick={()=>void confirm()}>{busy==='confirm'?'Checking payment…':'Check payment status'}</button>}
    {billing ? <BillingActivity purchases={billing.purchases || []} aiPackages={billing.aiPackages || []} allowDraftLinks={true}/> : !error && <p role="status">Loading purchases…</p>}
    {localDevelopment && billing?.mode==='test' && <p className="billing-sandbox-note">Sandbox payments · No real charges</p>}
  </section>;
}
