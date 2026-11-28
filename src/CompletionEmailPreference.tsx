import {useEffect,useState} from 'react';
import {EnvelopeSimple} from '@phosphor-icons/react';
import {readResponse} from './comparison';
import './completionEmails.css';

export function CompletionEmailPreference() {
  const [enabled,setEnabled]=useState<boolean|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/account/completion-emails',{signal:controller.signal}).then(readResponse<{enabled:boolean}>).then(value=>setEnabled(value.enabled)).catch(e=>{if(e.name!=='AbortError')setError(e.message);});
    return()=>controller.abort();
  },[]);
  async function save(value:boolean) {
    setBusy(true);setError('');setNotice('');
    try {
      const result=await fetch('/api/account/completion-emails',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled:value})}).then(readResponse<{enabled:boolean}>);
      setEnabled(result.enabled);setNotice(result.enabled?'Completion emails are on.':'Completion emails are off.');
    } catch(e){setError((e as Error).message);}finally{setBusy(false);}
  }
  return <section className="account-section" id="email-notifications" aria-labelledby="completion-email-title">
    <div className="account-section-heading"><span className="account-section-icon email-icon" aria-hidden="true"><EnvelopeSimple size={25} weight="duotone"/></span><h2 id="completion-email-title">Email notifications</h2></div>
    {enabled===null&&!error?<p role="status">Loading email preferences…</p>:enabled!==null&&<label className="completion-email-toggle"><input type="checkbox" checked={enabled} disabled={busy} onChange={event=>void save(event.target.checked)}/><span>Email me when a change reaches its opinion target.<small>A note from Lance, with a link to your private results.</small></span></label>}
    {error&&<p className="error" role="alert">{error}</p>}{notice&&<p role="status" className="completion-email-notice">{notice}</p>}
    <p className="completion-email-help">Sign-in and account emails will still reach you.</p>
  </section>;
}
