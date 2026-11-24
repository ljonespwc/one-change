import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowClockwise, ChartBar, PaperPlaneTilt, UsersThree, SmileySad, SmileyMeh, SmileyBlank, Smiley, SmileyWink } from '@phosphor-icons/react';
import { ComparisonPair } from './ComparisonImage';
import { readResponse, RequestError, responseLabels, type Comparison } from './comparison';
import { lookStatus } from './lookStatus';
import { resultSummary, type Audience } from './resultMath';

const faces = [SmileySad, SmileyMeh, SmileyBlank, Smiley, SmileyWink];
export function Distribution({ counts }: { counts: number[] }) {
  const total = counts.reduce((a, b) => a + b, 0);
  return <div className="distribution" role="list" aria-label="Voting results">{responseLabels.map((label, index) => {
    const percent = total ? counts[index] / total * 100 : 0, Face = faces[index];
    return <div className={`result-row result-tone-${index}`} role="listitem" aria-label={`${label}: ${Math.round(percent)}%, ${counts[index]} ${counts[index] === 1 ? 'vote' : 'votes'}`} key={label}>
      <span className="result-label" aria-hidden="true"><Face size={25} weight="duotone" />{label}</span>
      <span className="result-numbers" aria-hidden="true"><span className="percentage">{Math.round(percent)}%</span><span className="count">{counts[index]} {counts[index] === 1 ? 'vote' : 'votes'}</span></span>
      <span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${percent}%` }} /></span>
    </div>;
  })}</div>;
}

export function ResultsPage({ id, ownerView, signedIn, signIn, share, closeLook }: { id: string; ownerView: boolean; signedIn: boolean; signIn: () => void; share: (item: Comparison) => void; closeLook:(item:Comparison)=>void }) {
  const [data, setData] = useState<{ comparison: Comparison; audience?: Audience } | null>(null);
  const [error, setError] = useState(''), [refresh, setRefresh] = useState(0), [loading, setLoading] = useState(true);
  const [unavailable,setUnavailable]=useState(false);
  const [dimension, setDimension] = useState<keyof Audience>('gender');
  useEffect(() => {
    if (ownerView && !signedIn) { setLoading(false); return; }
    let active = true; setLoading(true); setError('');setUnavailable(false);
    fetch(ownerView ? `/api/my-comparisons/${id}/results` : `/api/comparisons/${id}`)
      .then(readResponse<Comparison | { comparison: Comparison; audience: Audience }>)
      .then(value => { if (active) setData('comparison' in value ? value : { comparison: value }); })
      .catch(e => { if (active){setError(e.message);setUnavailable(e instanceof RequestError && e.status===404);} }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, ownerView, signedIn, refresh]);
  if (ownerView && !signedIn) return <main className="creator-page"><div className="welcome-card"><UsersThree size={48} weight="duotone" /><h1>Your Results</h1><p>Sign in to see how people voted on your looks.</p><button className="primary" onClick={signIn}>Sign in <ArrowRight size={18} /></button></div></main>;
  if(unavailable)return <main className="creator-page"><div className="welcome-card"><h1>This look isn’t available.</h1><p>{ownerView?'This look isn’t in your results.':'It may have been closed or removed. There are more looks waiting for your vote.'}</p><a className="primary" href={ownerView?'/your-comparisons':'/'}>{ownerView?'Your Results':'Rate another look'}<ArrowRight size={18}/></a></div></main>;
  if (error) return <main className="creator-page"><div className="welcome-card"><h1>We couldn’t load these results.</h1><p role="alert">{error}</p><button className="text-button" onClick={() => setRefresh(v => v + 1)}>Try again</button><a className="primary" href="/">Rate another look <ArrowRight size={18} /></a></div></main>;
  if (!data) return <main className="standalone"><div className="loading-dot" /><p>Loading results…</p></main>;
  const item = data.comparison, result = resultSummary(item.counts), status=lookStatus(item), audience = data.audience?.[dimension];
  return <main className="creator-page results-page">
    <a className="text-button results-back" href={ownerView ? '/your-comparisons' : `/c/${id}`}><ArrowLeft size={17} />{ownerView ? 'Your Results' : 'Back to this look'}</a>
    <div className="results-intro"><span className="page-kicker"><ChartBar size={18} weight="duotone" /> {item.total || item.status === 'retired' ? 'THE RESULTS' : 'NO VOTES YET'}</span><h1>{item.description}</h1><p>{item.status === 'retired' ? 'Voting is closed. Your results are saved.' : 'See what people think of the change.'}</p></div>
    <div className="results-layout"><div className="results-photos"><ComparisonPair item={item} /><span className={`status-pill ${status.tone}`}>{ownerView?status.label:item.status==='retired'?'Voting closed':'Open for votes'}</span>{ownerView && <p className="look-status-detail">{status.detail}</p>}</div>
      <section className="results-score" aria-label="Overall results">
        <div className="results-total"><UsersThree size={30} weight="duotone" /><strong>{item.total.toLocaleString()}</strong><span>{item.total === 1 ? 'vote' : 'votes'}</span><button className="icon-button" aria-label="Refresh results" disabled={loading} onClick={() => setRefresh(v => v + 1)}><ArrowClockwise size={20} /></button></div>
        <h2>{item.status === 'retired' && !item.total ? 'No votes on this look.' : result.title}</h2><Distribution counts={item.counts} />
        <div className="results-actions">{item.status !== 'retired' && <button className="primary" onClick={() => share(item)}><PaperPlaneTilt size={20} />{item.total ? 'Share results' : 'Send this look to a friend'}</button>}{!ownerView && <a className="text-button" href={`/c/${id}`}>Rate this look <ArrowRight size={17} /></a>}</div>
        {ownerView && item.status==='live' && <button className="text-button close-look-link" onClick={()=>closeLook(item)}>Close voting</button>}
        {loading && <span className="small muted" role="status">Refreshing…</span>}
      </section>
    </div>
    {data.audience && <section className="audience-section" aria-labelledby="audience-title"><div className="audience-heading"><div><span className="page-kicker"><UsersThree size={18} /> ONLY YOU CAN SEE THIS</span><h2 id="audience-title">How different groups voted</h2><p>Compare votes by gender, age, or country. Individual answers stay private.</p></div><div className="segmented" role="group" aria-label="Group results by">{(['gender', 'age', 'country'] as const).map(key => <button key={key} aria-pressed={dimension === key} onClick={() => setDimension(key)}>{key === 'gender' ? 'Gender' : key === 'age' ? 'Age' : 'Country'}</button>)}</div></div>
      {audience?.status === 'ready' ? <div className="audience-grid">{audience.groups.map(group => <article className="audience-card" key={group.label}><h3>{group.label}</h3><p>{group.total} votes</p><Distribution counts={group.counts} /></article>)}</div> : <div className="audience-waiting"><UsersThree size={36} weight="duotone" /><div><h3>{item.status === 'retired' ? 'Not enough votes to show this.' : 'More votes needed.'}</h3><p>{item.status === 'retired' ? 'Group results stay private unless every group with votes has at least 10.' : `${audience?.status === 'empty' ? 'No votes yet.' : 'Some groups still have fewer than 10 votes.'} This view appears once every group with votes has at least 10.`}</p></div></div>}
    </section>}
    <div className="results-bottom"><h2>Help someone else decide.</h2><a className="primary" href="/">Rate a Look <ArrowRight size={18} /></a></div>
  </main>;
}
