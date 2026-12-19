import { CompletedChangePrompt } from './MilestoneCelebration';
import { useCallback, useEffect, useState } from 'react';
import { ArrowClockwise, PaperPlaneTilt, Sparkle, UsersThree } from '@phosphor-icons/react';
import { ComparisonPair } from './ComparisonImage';
import { UploadAllowance } from './UploadAllowance';
import { lookStatus } from './lookStatus';
import type { Comparison } from './comparison';
import type { comparisonLibrary } from './navigation';

export function YourComparisons({librarySource,signedIn,signIn,share,closeLook,participationVersion,onCreate}:{librarySource:ReturnType<typeof comparisonLibrary>;signedIn:boolean;signIn:()=>void;share:(item:Comparison)=>void;closeLook:(item:Comparison)=>void;participationVersion?:string;onCreate:()=>void}) {
  const [error,setError]=useState(''),[retry,setRetry]=useState(0),[refreshing,setRefreshing]=useState(false);
  const refresh=useCallback(()=>setRetry(value=>value+1),[]);
  const library = librarySource.current;
  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    setError('');
    setRefreshing(true);
    librarySource.load().catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setRefreshing(false); });
    return () => { active = false; };
  }, [signedIn, retry, participationVersion, librarySource]);
  const active=library?.comparisons.filter(item=>item.status==='live')??[],past=library?.comparisons.filter(item=>item.status==='retired')??[];
  const refreshButton=<button className="text-button" onClick={refresh} disabled={refreshing}><ArrowClockwise size={18}/>{refreshing?'Refreshing…':'Refresh results'}</button>;
  return <main className="creator-page library-page">
    <div className="library-heading"><div className="creator-intro"><h1>Your changes. Their votes.</h1><p>See how your changes are doing.</p></div></div>
    {!signedIn?<div className="welcome-card"><UsersThree size={48} weight="duotone"/><h2>Your results, all in one place.</h2><p>Sign in to see your photos and results.</p><button className="primary" onClick={signIn}>Sign In</button></div>:<>
      {error&&<p className="error" role="alert">{error}<button className="text-button" onClick={refresh}>Try again</button></p>}
      {library?<><UploadAllowance library={library} refresh={refresh}/>
        {active.length>0&&<div className="library-section-heading">
          <h2>{active.length===1?'Your current change':'Your current changes'}</h2>
          {refreshButton}
        </div>}
        {active.some(item=>!item.inFeed&&item.moderationStatus!=='removed') && <CompletedChangePrompt nextPostAt={library.nextPostAt} postingEnabled={library.postingEnabled} onCreate={onCreate}/>}
        {active.length?<div className="library-grid">{active.map(item=><LookCard key={item.id} item={item} share={share} closeLook={closeLook}/>)}</div>:<div className="welcome-card library-empty">
          {refreshButton}
          <Sparkle size={42} weight="duotone"/>
          <h2>{library.participation.unlocked?'Ready to get opinions?':'Your first change starts with ten votes.'}</h2>
          <p>{library.participation.unlocked?'Add your original photo and a second photo showing one change. Let people help you decide.':'Vote on a few changes, then post your own.'}</p>
          <a className="primary" href={library.participation.unlocked?'/create':'/'}>{library.participation.unlocked?'Get opinions':'Give an opinion'}</a>
        </div>}
        {past.length>0&&<section className="past-looks"><div className="library-section-heading"><h2>Your past changes</h2><p>(Voting is closed. Your results stay here.)</p></div><div className="library-grid">{past.map(item=><LookCard key={item.id} item={item} share={share} closeLook={closeLook}/>)}</div></section>}
      </>:!error&&<p className="muted">Loading your results…</p>}
    </>}
  </main>;
}
function LookCard({item,share,closeLook}:{item:Comparison;share:(item:Comparison)=>void;closeLook:(item:Comparison)=>void}) {
  const status=lookStatus(item),live=item.status==='live',visible=live&&item.moderationStatus!=='removed';
  return <article className="library-card"><div className="library-card-top"><span className={`status-pill ${status.tone}`}>{status.label}</span><time dateTime={`${item.createdAt?.replace(' ','T')}Z`}>{new Date(`${item.createdAt?.replace(' ','T')}Z`).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</time></div>
    <h2>{item.description}</h2>{item.context && <p className="comparison-context">{item.context}</p>}<ComparisonPair item={item}/><div className="library-total"><UsersThree size={24} weight="duotone"/><strong>{item.total.toLocaleString()}</strong><span>{item.total===1?'vote':'votes'}</span></div><p className="library-caption">{status.detail}</p>
    {visible&&!item.inFeed&&(item.feedLimit??100)<200&&<a className="text-button library-earn" href="/">Vote on changes to help yours get more votes</a>}
    <a className="library-result-link" href={`/your-comparisons/${item.id}`}>See results</a>
    {visible&&<div className="library-actions"><button className="primary" onClick={()=>share(item)}><PaperPlaneTilt size={18}/>Share this change</button><a className="text-button" href={`/c/${item.id}`}>View this change</a></div>}
    {live&&<button className="text-button close-look-link" onClick={()=>closeLook(item)}>Close voting</button>}
  </article>;
}
