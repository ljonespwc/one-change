import {useEffect,useState,type FormEvent} from 'react';
import {ArrowClockwise} from '@phosphor-icons/react';
import {readResponse} from './comparison';
import './completionEmails.css';
type Row={comparisonId:string;question:string;target:number;status:string;sequence:number|null;templateVersion:string;recipientEmail:string|null;accountEmail:string;attempts:number;reason:string|null;createdAt:string;sentAt:string|null;messageId:string|null;accountSent:number};
type History={rows:Row[];counts:{total:number;sent:number;pending:number;attention:number;skipped:number};hasMore:boolean;enabled:boolean};
const date=(value:string)=>new Date(value.replace(' ','T')+'Z').toLocaleString();
const label=(row:Row)=>row.sequence===null?'Not assigned':row.sequence===1?'First founder note':row.sequence===2?'Welcome back':'Results note';
const status=(row:Row)=>row.status==='uncertain'?'Needs review':row.messageId?.startsWith('local:')?'Local inbox':row.status==='sent'?'Sent':row.status==='pending'?'Queued':row.status==='sending'?'Sending':row.status==='skipped'?'Skipped':'Failed';
const reasons:Record<string,string>={completed_before_email_launch:'Completed before these emails began',opted_out:'Creator turned emails off',change_unavailable:'Change removed or no longer available',recipient_or_change_updated:'Recipient or change updated before sending',send_interrupted:'Delivery interrupted; check before resending',unknown_send_outcome:'Delivery could not be confirmed; check before resending'};

export function CompletionEmailHistory() {
  const [data,setData]=useState<History|null>(null),[offset,setOffset]=useState(0),[email,setEmail]=useState(''),[filter,setFilter]=useState(''),[revision,setRevision]=useState(0),[loading,setLoading]=useState(false),[error,setError]=useState('');
  useEffect(()=>{
    const controller=new AbortController();setLoading(true);setError('');
    fetch(`/api/admin/completion-emails?offset=${offset}&email=${encodeURIComponent(filter)}`,{signal:controller.signal}).then(readResponse<History>).then(setData).catch(e=>{if(e.name!=='AbortError'){setData(null);setError(e.message);}}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
  },[offset,filter,revision]);
  function search(event:FormEvent){event.preventDefault();setOffset(0);setFilter(email.trim());setRevision(value=>value+1);}
  return <section className="admin-reports completion-email-history" aria-labelledby="completion-history-title">
    <div className="admin-reports-heading"><div><h2 id="completion-history-title">Founder emails</h2><p>See which note each creator received and when.</p></div><button className="text-button" disabled={loading} onClick={()=>setRevision(value=>value+1)}><ArrowClockwise size={18}/>{loading?'Refreshing…':'Refresh emails'}</button></div>
    {data&&!data.enabled&&<p className="completion-email-help">Automatic sending is off in this environment.</p>}
    <div className="admin-counts"><div><strong>{data?.counts.sent??'—'}</strong><span>Sent</span></div><div><strong>{data?.counts.pending??'—'}</strong><span>Queued</span></div><div><strong>{data?.counts.attention??'—'}</strong><span>Need attention</span></div><div><strong>{data?.counts.skipped??'—'}</strong><span>Skipped</span></div></div>
    <form onSubmit={search} className="completion-email-filter"><label htmlFor="founder-email-filter">Creator’s email</label><div><input id="founder-email-filter" type="search" value={email} onChange={event=>setEmail(event.target.value)} placeholder="All creators" maxLength={254}/><button className="account-outline-button" disabled={loading}>Find emails</button></div></form>
    {error&&<p className="error" role="alert">{error}</p>}
    {!data&&!error?<p role="status">Loading email history…</p>:data?.rows.length===0?<p className="admin-empty">No completion emails yet.</p>:data&&<><table className="admin-table"><caption className="sr-only">Founder completion email history</caption><thead><tr><th scope="col">Creator</th><th scope="col">Change</th><th scope="col">Email</th><th scope="col">Status</th></tr></thead><tbody>{data.rows.map(row=><tr key={row.comparisonId}>
      <td data-label="Creator"><strong className="admin-question">{row.recipientEmail||row.accountEmail}</strong><span className="admin-byline">{row.accountSent} sent to this account</span></td>
      <td data-label="Change"><strong className="admin-question">{row.question}</strong><span className="admin-byline">{row.target} opinions</span></td>
      <td data-label="Email"><strong>{label(row)}</strong><span className="admin-byline">{row.templateVersion} · {row.attempts} {row.attempts===1?'attempt':'attempts'}</span></td>
      <td data-label="Status"><strong>{status(row)}</strong><time dateTime={(row.sentAt||row.createdAt).replace(' ','T')+'Z'}>{date(row.sentAt||row.createdAt)}</time>{row.reason&&<span className="admin-byline">{reasons[row.reason]||row.reason}</span>}</td>
    </tr>)}</tbody></table><div className="completion-email-pages"><button className="text-button" disabled={offset===0||loading} onClick={()=>setOffset(Math.max(0,offset-25))}>Previous</button><span>{offset+1}–{offset+data.rows.length} of {data.counts.total}</span><button className="text-button" disabled={!data.hasMore||loading} onClick={()=>setOffset(offset+25)}>Next</button></div></>}
    <p className="completion-email-help">Sent means the email service accepted the message. Inbox delivery and opens aren’t tracked here. Uncertain sends are held for review to avoid duplicate notes.</p>
  </section>;
}
