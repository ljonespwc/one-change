import {CompletionEmailHistory} from './CompletionEmailHistory';
import {AdminAnalytics} from './AdminAnalytics';
import { useEffect, useState } from 'react';
import { ArrowClockwise, CheckCircle, Flag, ShieldCheck } from '@phosphor-icons/react';
import { Dialog } from './Dialog';
import { ComparisonPair } from './ComparisonImage';
import { readResponse, RequestError } from './comparison';
import type { ReportAction, ReportCase, ReportDetail, ReportQueue } from './adminTypes';
import './admin.css';

const date = (value:string) => new Date(value.replace(' ','T')+'Z').toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const visibility = (status:string, moderation:string) => moderation==='removed'?'Removed':status==='retired'?'Closed by creator':'Visible';
const actionLabels: Record<ReportAction,string> = {dismiss:'Dismissed reports',remove:'Removed change',restore:'Cleared removal'};

export function AdminPage({signedIn,allowed,signIn,onChanged}:{signedIn:boolean;allowed:boolean;signIn:()=>void;onChanged:()=>void}) {
  const [view,setView] = useState<'open'|'resolved'>('open'), [offset,setOffset] = useState(0), [revision,setRevision] = useState(0);
  const [queue,setQueue] = useState<ReportQueue|null>(null), [loading,setLoading] = useState(false), [error,setError] = useState(''), [notice,setNotice] = useState('');
  const [selected,setSelected] = useState<string|null>(null), [detail,setDetail] = useState<ReportDetail|null>(null), [detailError,setDetailError] = useState('');
  const [detailRevision,setDetailRevision] = useState(0), [busy,setBusy] = useState<string|null>(null), [confirmRemove,setConfirmRemove] = useState(false), [denied,setDenied] = useState(false);
  const refresh = () => {setNotice('');setRevision(value=>value+1);};
  const unauthorized = (e:unknown) => {
    if (e instanceof RequestError && [401,403].includes(e.status)) {setDenied(true);setDetail(null);setQueue(null);setSelected(null);return true;}
    return false;
  };
  useEffect(()=>{
    if(!allowed)return;
    const controller = new AbortController();setLoading(true);setError('');
    fetch(`/api/admin/reports?view=${view}&offset=${offset}`,{signal:controller.signal}).then(readResponse<ReportQueue>)
      .then(data=>{setQueue(data);if(offset>0&&data.cases.length===0)setOffset(Math.max(0,offset-25));})
      .catch(e=>{if(e.name!=='AbortError'&&!unauthorized(e))setError(e.message);})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
  },[allowed,view,offset,revision]);
  useEffect(()=>{
    if(!selected||!allowed)return;
    const controller = new AbortController();setDetail(null);setDetailError('');setConfirmRemove(false);
    fetch(`/api/admin/reports/${encodeURIComponent(selected)}`,{signal:controller.signal}).then(readResponse<ReportDetail>)
      .then(setDetail).catch(e=>{if(e.name!=='AbortError'&&!unauthorized(e))setDetailError(e.message);});
    return()=>controller.abort();
  },[selected,allowed,detailRevision]);
  async function act(action:ReportAction, snapshot:Pick<ReportCase,'id'|'version'|'reviewThrough'>) {
    if(busy)return;setBusy(snapshot.id);setError('');setDetailError('');setNotice('');
    try {
      const updated = await fetch(`/api/admin/reports/${encodeURIComponent(snapshot.id)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,version:snapshot.version,reviewThrough:snapshot.reviewThrough})}).then(readResponse<ReportDetail>);
      if(selected===snapshot.id)setDetail(updated);
      setConfirmRemove(false);setRevision(value=>value+1);onChanged();
      setNotice(action==='dismiss'?'Reports dismissed. Visibility hasn’t changed.':action==='remove'?'Change removed from public view. Photos and votes are saved.':updated.comparison.status==='retired'?'Removal cleared. The creator’s change remains closed.':'Change restored. Normal voting and feed rules apply.');
    } catch(e) {
      if(unauthorized(e))return;
      if(selected===snapshot.id)setDetailError((e as Error).message);else setError((e as Error).message);
      // Keep the stale snapshot blocked until the administrator explicitly reloads it.
      setRevision(value=>value+1);
    } finally {setBusy(null);}
  }
  if(!signedIn)return <main className="creator-page"><div className="welcome-card"><ShieldCheck size={44}/><h1>Admin</h1><p>Sign in to view activity and manage reports.</p><button className="primary" onClick={signIn}>Sign In</button></div></main>;
  if(!allowed||denied)return <main className="creator-page"><div className="welcome-card"><ShieldCheck size={44}/><h1>Admin access only</h1><p>This account can’t open the dashboard.</p><a className="primary" href="/account">Your account</a></div></main>;
  return <main className="admin-page">
    <div className="admin-heading"><div><h1>Admin</h1><p>Activity and community care, in one place.</p></div></div>
    <AdminAnalytics onDenied={setDenied}/>
    <section className="admin-reports" aria-labelledby="reports-title">
      <div className="admin-reports-heading"><div><h2 id="reports-title">Reported changes</h2><p>Review the reports. You decide what stays.</p></div><button className="text-button" onClick={refresh} disabled={loading||!!busy}><ArrowClockwise size={18}/>{loading?'Refreshing…':'Refresh'}</button></div>
      <div className="admin-counts"><div><strong>{queue?.counts.open??'—'}</strong><span>Need review</span></div><div><strong>{queue?.counts.resolved??'—'}</strong><span>Resolved</span></div><div><strong>{queue?.counts.removed??'—'}</strong><span>Removed</span></div></div>
      <div className="admin-views" role="group" aria-label="Report status">{(['open','resolved'] as const).map(tab=><button key={tab} aria-pressed={view===tab} disabled={!!busy} onClick={()=>{setView(tab);setOffset(0);setQueue(null);setNotice('');}}>{tab==='open'?'Needs review':'Resolved'}</button>)}</div>
      {error&&<p className="error admin-message" role="alert">{error} <button className="text-button" onClick={refresh}>Try again</button></p>}
      {notice&&<p className="admin-message admin-success" role="status"><CheckCircle size={20}/>{notice}</p>}
      {!queue&&!error?<p className="admin-empty" role="status">Loading reports…</p>:queue?.cases.length===0?<div className="admin-empty"><CheckCircle size={42} weight="duotone"/><h3>{view==='open'?'All caught up.':'No resolved reports yet.'}</h3><p>{view==='open'?'New reports will appear here.':'Reviewed reports will stay here for reference.'}</p></div>:queue&&<>
        <table className="admin-table"><caption className="sr-only">{view==='open'?'Changes needing report review':'Resolved report cases'}</caption><thead><tr><th scope="col">Change</th><th scope="col">Flagged for</th><th scope="col">Reports</th><th scope="col">Visibility</th><th scope="col">Actions</th></tr></thead><tbody>{queue.cases.map(item=><tr key={item.id}>
          <td data-label="Change"><strong className="admin-question">{item.description}</strong><span className="admin-byline">{item.name} · {item.voteCount.toLocaleString()} {item.voteCount===1?'vote':'votes'}</span><time dateTime={item.lastReportedAt.replace(' ','T')+'Z'}>{date(item.lastReportedAt)}</time></td>
          <td data-label="Flagged for"><div className="admin-reasons">{item.reasons.map(reason=><span key={reason}>{reason}</span>)}</div></td>
          <td data-label="Reports"><strong className="admin-report-count">{item.reportCount}</strong>{item.openCount>0&&<span className="admin-byline">{item.openCount} open</span>}</td>
          <td data-label="Visibility"><span className={`admin-visibility ${item.moderationStatus==='removed'?'removed':item.status==='retired'?'closed':'visible'}`}>{visibility(item.status,item.moderationStatus)}</span></td>
          <td data-label="Actions"><div className="admin-row-actions"><button className="admin-review-button" onClick={()=>{setNotice('');setSelected(item.id);}} disabled={!!busy}>View change</button>{item.openCount>0&&<button className="text-button" onClick={()=>act('dismiss',item)} disabled={!!busy}>{busy===item.id?'Saving…':'Dismiss reports'}</button>}</div></td>
        </tr>)}</tbody></table>
        {(offset>0||queue.hasMore)&&<div className="admin-pagination"><button className="text-button" disabled={offset===0||loading||!!busy} onClick={()=>setOffset(value=>Math.max(0,value-25))}>Previous</button><span>{offset+1}–{offset+queue.cases.length} of {queue.total}</span><button className="text-button" disabled={!queue.hasMore||loading||!!busy} onClick={()=>setOffset(value=>value+25)}>Next</button></div>}
      </>}
    </section>
    <CompletionEmailHistory />
    {selected&&<Dialog title="Review change" kind="admin-review" emblem={<span className="admin-dialog-emblem"><Flag size={26}/></span>} close={()=>{if(!busy){setSelected(null);setDetail(null);}}}>
      {detailError&&<p className="error" role="alert">{detailError} <button className="text-button" disabled={!!busy} onClick={()=>setDetailRevision(value=>value+1)}>Reload report</button></p>}
      {!detail&&!detailError&&<p role="status">Loading this change…</p>}
      {detail&&<><h3 className="admin-detail-question">{detail.comparison.description}</h3><div className="admin-detail-meta"><span>{detail.comparison.name}</span><span>{detail.creatorEmail||'No linked creator account'}</span><span className={`admin-visibility ${detail.comparison.moderationStatus==='removed'?'removed':'visible'}`}>{visibility(detail.comparison.status||'live',detail.comparison.moderationStatus||'visible')}</span></div>
        {detail.comparison.context&&<p className="comparison-context">{detail.comparison.context}</p>}
        <div className="admin-detail-grid"><div><ComparisonPair item={detail.comparison}/><p className="admin-photo-total">{detail.comparison.total.toLocaleString()} opinions saved</p>{detail.comparison.status==='live'&&detail.comparison.moderationStatus!=='removed'&&<a className="text-button" href={`/c/${detail.comparison.id}`} target="_blank" rel="noopener noreferrer">Open public page</a>}</div>
          <div className="admin-report-list"><h3>Reports ({detail.reports.length})</h3><ul>{detail.reports.map(report=><li key={report.id}><strong>{report.reason}</strong><span>{report.reporterEmail||'Guest report'}</span><time dateTime={report.createdAt.replace(' ','T')+'Z'}>{date(report.createdAt)}</time><span className={`admin-resolution ${report.resolution}`}>{report.resolution==='open'?'Needs review':report.resolution==='dismissed'?'Dismissed':'Removed'}</span></li>)}</ul></div></div>
        {detail.actions.length>0&&<details className="admin-history"><summary>Review history ({detail.actions.length})</summary><ul>{detail.actions.map(action=><li key={action.id}><strong>{actionLabels[action.action]}</strong><span>{date(action.createdAt)} · {action.adminEmail}</span></li>)}</ul></details>}
        {notice&&<p className="admin-message admin-success" role="status">{notice}</p>}
        <div className="admin-detail-actions">{confirmRemove?<><p>Remove this change from the feed and public links? Its photos and votes will stay saved.</p><button className="admin-remove-button" disabled={!!busy} onClick={()=>act('remove',{id:selected,version:detail.version,reviewThrough:detail.reviewThrough})}>{busy?'Removing…':'Remove change'}</button><button className="text-button" disabled={!!busy} onClick={()=>setConfirmRemove(false)}>Keep visible</button></>:<>
          {detail.reports.some(report=>report.resolution==='open')&&<button className="admin-review-button" disabled={!!busy||!!detailError} onClick={()=>act('dismiss',{id:selected,version:detail.version,reviewThrough:detail.reviewThrough})}>{busy?'Saving…':'Dismiss reports'}</button>}
          {detail.comparison.moderationStatus==='removed'?<button className="primary" disabled={!!busy||!!detailError} onClick={()=>act('restore',{id:selected,version:detail.version,reviewThrough:detail.reviewThrough})}>{busy?'Restoring…':detail.comparison.status==='retired'?'Clear removal':'Restore change'}</button>:<button className="admin-remove-button secondary" disabled={!!busy||!!detailError} onClick={()=>setConfirmRemove(true)}>Remove change</button>}
          {detail.comparison.status==='retired'&&detail.comparison.moderationStatus==='removed'&&<p>The creator closed this change. Clearing removal won’t reopen it.</p>}
        </>}</div>
      </>}
    </Dialog>}
  </main>;
}
