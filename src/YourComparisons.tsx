import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, ArrowClockwise, PaperPlaneTilt, Sparkle, UsersThree } from '@phosphor-icons/react';
import { ComparisonPair } from './ComparisonImage';
import { UploadAllowance } from './UploadAllowance';
import { lookStatus } from './lookStatus';
import { readResponse, type Comparison, type Library } from './comparison';

export function YourComparisons({signedIn,signIn,share,closeLook,participationVersion}:{signedIn:boolean;signIn:()=>void;share:(item:Comparison)=>void;closeLook:(item:Comparison)=>void;participationVersion?:string}) {
  const [library,setLibrary]=useState<Library|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[refreshing,setRefreshing]=useState(false);
  const refresh=useCallback(()=>setRetry(value=>value+1),[]);
  useEffect(()=>{if(!signedIn)return;let active=true;setError('');setRefreshing(true);fetch('/api/my-comparisons').then(readResponse<Library>).then(data=>{if(active)setLibrary(data);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setRefreshing(false);});return()=>{active=false;};},[signedIn,retry,participationVersion]);
  const active=library?.comparisons.filter(item=>item.status==='live')??[],past=library?.comparisons.filter(item=>item.status==='retired')??[];
  return <main className="creator-page library-page">
    <div className="library-heading"><div className="creator-intro"><span className="page-kicker"><Sparkle size={18}/> YOUR RESULTS</span><h1>Your looks. Their votes.</h1><p>See what people think, share a look, or try something new.</p></div>{signedIn&&<a className="primary" href="/create">Try a Look <ArrowRight size={18}/></a>}</div>
    {!signedIn?<div className="welcome-card"><UsersThree size={48} weight="duotone"/><h2>Your results, all in one place.</h2><p>Sign in to see your photos and results.</p><button className="primary" onClick={signIn}>Sign in <ArrowRight size={18}/></button></div>:<>
      {error&&<p className="error" role="alert">{error}<button className="text-button" onClick={refresh}>Try again</button></p>}
      {library?<><UploadAllowance library={library} refresh={refresh}/><div className="library-section-heading"><h2>{active.length?'Your current look':'Ready when you are'}</h2><button className="text-button" onClick={refresh} disabled={refreshing}><ArrowClockwise size={18}/>{refreshing?'Refreshing…':'Refresh results'}</button></div>
        {active.length?<div className="library-grid">{active.map(item=><LookCard key={item.id} item={item} share={share} closeLook={closeLook}/>)}</div>:<div className="welcome-card"><Sparkle size={42} weight="duotone"/><h2>{library.participation.unlocked?'Ready to try a new look?':'Your first look starts with ten votes.'}</h2><p>{library.participation.unlocked?'Add a real photo and an AI edit with one change. Let people help you decide.':'Rate a few looks, then bring your own what-if.'}</p><a className="primary" href={library.participation.unlocked?'/create':'/'}>{library.participation.unlocked?'Try a Look':'Rate a Look'}<ArrowRight size={18}/></a></div>}
        {past.length>0&&<section className="past-looks"><div className="library-section-heading"><h2>Your past looks</h2><p>Voting is closed. Your results stay here.</p></div><div className="library-grid">{past.map(item=><LookCard key={item.id} item={item} share={share} closeLook={closeLook}/>)}</div></section>}
      </>:!error&&<p className="muted">Loading your results…</p>}
    </>}
  </main>;
}
function LookCard({item,share,closeLook}:{item:Comparison;share:(item:Comparison)=>void;closeLook:(item:Comparison)=>void}) {
  const status=lookStatus(item),live=item.status==='live';
  return <article className="library-card"><div className="library-card-top"><span className={`status-pill ${status.tone}`}>{status.label}</span><time dateTime={`${item.createdAt?.replace(' ','T')}Z`}>{new Date(`${item.createdAt?.replace(' ','T')}Z`).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</time></div>
    <h2>{item.description}</h2><ComparisonPair item={item}/><div className="library-total"><UsersThree size={24} weight="duotone"/><strong>{item.total.toLocaleString()}</strong><span>{item.total===1?'vote':'votes'}</span></div><p className="library-caption">{status.detail}</p>
    {live&&!item.inFeed&&(item.feedLimit??100)<200&&<a className="text-button library-earn" href="/">Rate looks to help yours get more votes <ArrowRight size={16}/></a>}
    <a className="library-result-link" href={`/your-comparisons/${item.id}`}>See your full results <ArrowRight size={18}/></a>
    {live&&<div className="library-actions"><button className="primary" onClick={()=>share(item)}><PaperPlaneTilt size={18}/>Share this look</button><a className="text-button" href={`/c/${item.id}`}>View this look <ArrowRight size={16}/></a></div>}
    {live&&<button className="text-button close-look-link" onClick={()=>closeLook(item)}>Close voting</button>}
  </article>;
}
