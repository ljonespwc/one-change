import { pageview, track } from './analytics';
import { CompletedChangePrompt } from './MilestoneCelebration';
import type { PostingAvailability } from './milestones';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowClockwise, PaperPlaneTilt, UsersThree } from '@phosphor-icons/react';
import { ComparisonPair } from './ComparisonImage';
import { ReactionCharacter } from './ReactionCharacter';
import { readResponse, RequestError, responseLabels, type Comparison } from './comparison';
import { lookStatus } from './lookStatus';
import { resultSummary, type Audience } from './resultMath';

export function Distribution({ counts }: { counts: number[] }) {
  const total = counts.reduce((a, b) => a + b, 0);
  return <div className="distribution" role="list" aria-label="Voting results">{responseLabels.map((label, index) => {
    const percent = total ? counts[index] / total * 100 : 0;
    return <div className={`result-row result-tone-${index}`} role="listitem" aria-label={`${label}: ${Math.round(percent)}%, ${counts[index]} ${counts[index] === 1 ? 'vote' : 'votes'}`} key={label}>
      <span className="result-label" aria-hidden="true"><span className="result-face"><ReactionCharacter index={index} /></span><span>{label}</span></span>
      <span className="result-numbers" aria-hidden="true"><span className="percentage">{Math.round(percent)}%</span><span className="count">{counts[index]} {counts[index] === 1 ? 'vote' : 'votes'}</span></span>
      <span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${percent}%` }} /></span>
    </div>;
  })}</div>;
}

export function ResultsPage({ id, ownerView, signedIn, signIn, share, closeLook, onCreate }: { id: string; ownerView: boolean; signedIn: boolean; signIn: () => void; share: (item: Comparison) => void; closeLook:(item:Comparison)=>void; onCreate:()=>void }) {
  const [data, setData] = useState<{ comparison: Comparison; audience?: Audience; posting?: PostingAvailability } | null>(null);
  const [error, setError] = useState(''), [refresh, setRefresh] = useState(0), [loading, setLoading] = useState(true);
  const [unavailable,setUnavailable]=useState(false);
  const [dimension, setDimension] = useState<keyof Audience>('gender');
  useEffect(() => {
    if (ownerView && !signedIn) { setLoading(false); return; }
    let active = true; setLoading(true); setError('');setUnavailable(false);
    fetch(ownerView ? `/api/my-comparisons/${id}/results` : `/api/comparisons/${id}`)
      .then(readResponse<Comparison | { comparison: Comparison; audience: Audience; posting?: PostingAvailability }>)
      .then(value => { if (active) setData('comparison' in value ? value : { comparison: value }); })
      .catch(e => { if (active){setError(e.message);setUnavailable(e instanceof RequestError && e.status===404);} }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, ownerView, signedIn, refresh]);
  useEffect(() => {
    if (data && !loading && !error && !unavailable) pageview(ownerView ? 'private_results' : 'public_results', { comparison_id: id, signed_in: signedIn });
  }, [data, loading, error, unavailable, id, ownerView, signedIn]);
  if (ownerView && !signedIn) return <main className="creator-page"><div className="welcome-card"><UsersThree size={48} weight="duotone" /><h1>Your results</h1><p>Sign in to see how people voted on your changes.</p><button className="primary" onClick={signIn}>Sign In</button></div></main>;
  if(unavailable)return <main className="creator-page"><div className="welcome-card"><h1>This change isn’t available.</h1><p>{ownerView?'See your current and past changes, along with their votes, in Your results.':'Head to the voting feed to give an opinion on another change.'}</p><a className="primary" href={ownerView?'/your-comparisons':'/'}>{ownerView?'Your results':'Give another opinion'}</a></div></main>;
  if (error) return <main className="creator-page"><div className="welcome-card results-error-card">
    <h1>We couldn’t load these results.</h1>
    <p role="alert">{error}</p>
    <div className="results-error-actions">
      <button className="primary" onClick={() => setRefresh(v => v + 1)}>Try again</button>
      <a className="text-button" href="/">Give another opinion</a>
    </div>
  </div></main>;
  if (!data) return <main className="standalone"><div className="loading-dot" /><p>Loading results…</p></main>;
  const item = data.comparison, result = resultSummary(item.counts), status=lookStatus(item), audience = data.audience?.[dimension];
  return <main className="creator-page results-page">
    <a className="text-button results-back" href={ownerView ? '/your-comparisons' : `/c/${id}`}><ArrowLeft size={17} />{ownerView ? 'Your results' : 'Back to this change'}</a>
    <div className="results-intro"><h1>{item.description}</h1>{item.context && <p className="comparison-context">{item.context}</p>}</div>
    {ownerView && item.status === 'live' && item.moderationStatus !== 'removed' && !item.inFeed && data.posting && <CompletedChangePrompt {...data.posting} onCreate={onCreate}/>}
    <div className="results-layout"><div className="results-photos"><ComparisonPair item={item} /><span className={`status-pill ${status.tone}`}>{ownerView?status.label:item.status==='retired'?'Voting closed':'Open for votes'}</span>{ownerView && <p className="look-status-detail">{status.detail}</p>}</div>
      <section className="results-score" aria-label="Overall results">
        <div className="results-total"><UsersThree size={30} weight="duotone" /><strong>{item.total.toLocaleString()}</strong><span>{item.total === 1 ? 'vote' : 'votes'}</span><button className="icon-button" aria-label="Refresh results" disabled={loading} onClick={() => setRefresh(v => v + 1)}><ArrowClockwise size={20} /></button></div>
        <h2>{item.status === 'retired' && !item.total ? 'No votes on this change.' : result.title}</h2><Distribution counts={item.counts} />
        <div className="results-actions">{item.status !== 'retired' && item.moderationStatus !== 'removed' && <button className="primary" onClick={() => share(item)}><PaperPlaneTilt size={20} />{item.total ? 'Share results' : 'Send this change to a friend'}</button>}{!ownerView && <a className="text-button" href={`/c/${id}`}>Vote on this change</a>}</div>
        {ownerView && item.status==='live' && <button className="text-button close-look-link" onClick={()=>closeLook(item)}>Close voting</button>}
        {loading && <span className="small muted" role="status">Refreshing…</span>}
      </section>
    </div>
    {data.audience && <section className="audience-section" aria-labelledby="audience-title"><div className="audience-heading"><div><h2 id="audience-title">How different groups voted</h2><p>Only you can see these group results. Individual answers stay private.</p></div><div className="segmented" role="group" aria-label="Group results by">{(['gender', 'age', 'style'] as const).map(key => <button key={key} aria-pressed={dimension === key} onClick={() => { setDimension(key); track('results_group_selected', { dimension: key, comparison_id: id }); }}>{key === 'gender' ? 'Gender' : key === 'age' ? 'Age' : 'Personal style'}</button>)}</div></div>
      {audience?.status === 'ready' ? <div className="audience-grid">{audience.groups.map(group => <article className="audience-card" key={group.label}><h3>{group.label}</h3><p>{group.total} votes</p><Distribution counts={group.counts} /></article>)}</div> : <div className="audience-waiting"><UsersThree size={36} weight="duotone" /><div><h3>{item.status === 'retired' ? 'Not enough votes to show this.' : 'More votes needed.'}</h3><p>{item.status === 'retired' ? 'Group results stay private unless every group with votes has at least 10.' : `${audience?.status === 'empty' ? 'No votes yet.' : 'Some groups still have fewer than 10 votes.'} This view appears once every group with votes has at least 10.`}</p></div></div>}
    </section>}
  </main>;
}
