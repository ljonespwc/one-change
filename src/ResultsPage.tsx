import { pageview, track } from './analytics';
import { CompletedChangePrompt } from './MilestoneCelebration';
import type { PostingAvailability } from './milestones';
import { useCallback, useEffect, useId, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowClockwise, CaretDown, CheckCircle, Clock, PaperPlaneTilt, UsersThree } from '@phosphor-icons/react';
import type { SharePurpose } from './shareCard';
import { ComparisonPair } from './ComparisonImage';
import { PreferenceFace } from './PreferenceVoting';
import { preferenceKeys, preferencePercentages } from './preferences';
import { readResponse, RequestError, responseLabels, type Comparison } from './comparison';
import { lookStatus } from './lookStatus';
import { resultSummary, type Audience, type TimingResults, type VoteTiming } from './resultMath';

function seconds(ms: number) {
  return ms < 100 ? '<0.1 s' : `${(ms / 1000).toFixed(1)} s`;
}

function ChoiceTime({ value }: { value: VoteTiming | null }) {
  return <div className="choice-time">
    Median time
    <strong>{value
      ? <><Clock size={16} weight="bold" aria-hidden="true" />{seconds(value.medianMs)}</>
      : <><span aria-hidden="true">—</span><span className="sr-only">Not enough data yet</span></>}
    </strong>
  </div>;
}

const timeRanges = ['Under 1 second', '1 to under 2 s', '2 to under 5 s', '5 seconds or more'];
function TimingBreakdown({ timing, total }: { timing: TimingResults; total: number }) {
  return <details className="vote-timing">
    <summary>
      <span>Overall median time</span>
      <strong>{seconds(timing.medianMs)}</strong>
      <CaretDown size={30} weight="bold" aria-hidden="true" />
    </summary>
    <table>
      <caption>{timing.count.toLocaleString()} of {total.toLocaleString()} opinions timed</caption>
      <thead><tr><th scope="col">Time to choose</th><th scope="col">Opinions</th></tr></thead>
      <tbody>{timeRanges.map((label, index) => <tr key={label}>
        <th scope="row">{label}</th>
        <td><div><span aria-hidden="true"><i style={{width: `${100 * timing.ranges[index] / timing.count}%`}} /></span>{timing.ranges[index].toLocaleString()}</div></td>
      </tr>)}</tbody>
    </table>
    <p>Timing starts when both photos are visible and voting is available. It stops at the first choice.
      {timing.choices.includes(null) && ' A dash means fewer than 10 people were timed for that choice.'}
    </p>
  </details>;
}

export function Distribution({ counts, timing }: { counts: number[]; timing?: TimingResults }) {
  const percentages = preferencePercentages(counts);
  return <div className="preference-breakdown" role="list" aria-label="Preference results">{responseLabels.map((label, index) =>
    <div className={`preference-stat preference-${preferenceKeys[index]}`} role="listitem" key={label}>
      <PreferenceFace choice={preferenceKeys[index]} />
      <span>{label}</span><strong>{percentages[index]}<small>%</small></strong>
      <span className="preference-count">{counts[index].toLocaleString()} {counts[index] === 1 ? 'opinion' : 'opinions'}</span>
      {timing && <ChoiceTime value={timing.choices[index]} />}
    </div>
  )}</div>;
}

export type ResultsData = { comparison: Comparison; audience?: Audience; posting?: PostingAvailability; timing?: TimingResults };
export type ResultActions = {
  share: (item: Comparison, purpose: SharePurpose) => void;
  closeLook: (item: Comparison) => void;
};

export function loadPrivateResults(id: string, signal: AbortSignal) {
  return fetch(`/api/my-comparisons/${id}/results`, { signal }).then(readResponse<ResultsData>);
}

// React re-runs the page effects when the results tab becomes visible in
// the app. Also handle returning from a different browser tab or the BFCache.
export function useRefreshOnReturn(refresh: () => void, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const visible = () => { if (!document.hidden) refresh(); };
    const restored = (event: PageTransitionEvent) => { if (event.persisted) visible(); };
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('pageshow', restored);
    return () => {
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('pageshow', restored);
    };
  }, [enabled, refresh]);
}

export function RefreshResults({loading, error, refresh}: {
  loading: boolean; error: string; refresh: () => void;
}) {
  const [requested, setRequested] = useState(false);
  const updated = requested && !loading && !error;
  useEffect(() => {
    if (error) setRequested(false);
    if (!updated) return;
    const timer = window.setTimeout(() => setRequested(false), 3500);
    return () => window.clearTimeout(timer);
  }, [updated, error]);
  return <button className="text-button refresh-results" aria-label="Refresh results" disabled={loading}
    onClick={() => { setRequested(true); refresh(); }}>
    {updated ? <CheckCircle size={18} weight="fill" /> : <ArrowClockwise size={18} />}
    <span role="status">{loading ? 'Refreshing…' : updated ? 'Updated just now' : 'Refresh results'}</span>
  </button>;
}

export function ResultsPage({ id, ownerView, signedIn, signIn, share, closeLook, onCreate }: { id: string; ownerView: boolean; signedIn: boolean; signIn: () => void; onCreate:()=>void } & ResultActions) {
  const [data, setData] = useState<ResultsData | null>(null);
  const [error, setError] = useState(''), [refresh, setRefresh] = useState(0), [loading, setLoading] = useState(true);
  const [unavailable,setUnavailable]=useState(false);
  const reload = useCallback(() => { setLoading(true); setRefresh(v => v + 1); }, []);
  useRefreshOnReturn(reload, ownerView && signedIn && data?.comparison.status === 'live');
  useEffect(() => {
    if (ownerView && !signedIn) { setLoading(false); return; }
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true); setError(''); setUnavailable(false);
    const request = ownerView ? loadPrivateResults(id, signal)
      : fetch(`/api/comparisons/${id}`, { signal }).then(readResponse<Comparison>).then(comparison => ({ comparison }));
    request.then(value => { if (!signal.aborted) setData(value); })
      .catch(e => {
        if (signal.aborted) return;
        setError(e.message);
        if (e instanceof RequestError && [401, 403, 404].includes(e.status)) {
          setData(null); setUnavailable(e.status === 404);
        }
      }).finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, ownerView, signedIn, refresh]);
  useEffect(() => {
    if (data && !loading && !error && !unavailable) pageview(ownerView ? 'private_results' : 'public_results', { comparison_id: id, signed_in: signedIn });
  }, [data, loading, error, unavailable, id, ownerView, signedIn]);
  if (ownerView && !signedIn) return <main className="creator-page"><div className="welcome-card"><UsersThree size={48} weight="duotone" /><h1>Your results</h1><p>Sign in to see how people voted on your changes.</p><button className="primary" onClick={signIn}>Sign In</button></div></main>;
  if(unavailable)return <main className="creator-page"><div className="welcome-card"><h1>This change isn’t available.</h1><p>{ownerView?'See your current and past changes, along with their votes, in Your results.':'Head to the voting feed to give an opinion on another change.'}</p><a className="primary" href={ownerView?'/your-comparisons':'/'}>{ownerView?'Your results':'Give another opinion'}</a></div></main>;
  if (error && !data) return <main className="creator-page"><div className="welcome-card results-error-card">
    <h1>We couldn’t load these results.</h1>
    <p role="alert">{error}</p>
    <div className="results-error-actions">
      <button className="primary" onClick={reload}>Try again</button>
      <a className="text-button" href="/">Give another opinion</a>
    </div>
  </div></main>;
  if (!data) return <main className="standalone"><div className="loading-dot" /><p>Loading results…</p></main>;
  const item = data.comparison;
  return <main className="creator-page results-page">
    <a className="text-button results-back" href={ownerView ? '/your-comparisons' : `/c/${id}`}><ArrowLeft size={17} />{ownerView ? 'Your results' : 'Back to this change'}</a>
    <div className="results-intro"><h1>{item.description}</h1>{item.context && <p className="comparison-context">{item.context}</p>}</div>
    {ownerView && item.status === 'live' && item.moderationStatus !== 'removed' && !item.inFeed && data.posting && <CompletedChangePrompt {...data.posting} onCreate={onCreate}/>}
    {error && <p className="error" role="alert">{error} <button className="text-button" onClick={reload}>Try again</button></p>}
    <ResultsContent data={data} ownerView={ownerView} share={share} closeLook={closeLook}
      refresh={ownerView ? item.status === 'live' && <RefreshResults loading={loading} error={error} refresh={reload} />
        : <button className="icon-button" aria-label="Refresh results" disabled={loading} onClick={reload}><ArrowClockwise size={20} /></button>} />
    {!ownerView && loading && <span className="small muted" role="status">Refreshing…</span>}
  </main>;
}

export function ChangeHeading({ item }: { item: Comparison }) {
  const status = lookStatus(item);
  const date = item.createdAt && item.createdAt.replace(' ', 'T') + 'Z';
  return <div className="library-card-top">
    <span className={`status-pill ${status.tone}`}>{status.label}</span>
    {date && <time dateTime={date}>{new Date(date).toLocaleDateString(undefined, {month:'short', day:'numeric'})}</time>}
  </div>;
}

export function ResultsContent({data, ownerView, inline = false, refresh, share, closeLook}: ResultActions & {
  data: ResultsData; ownerView: boolean; inline?: boolean; refresh: ReactNode;
}) {
  const [dimension, setDimension] = useState<keyof Audience>('gender');
  const audienceId = useId();
  const item = data.comparison, id = item.id, result = resultSummary(item.counts);
  const audience = ownerView ? data.audience?.[dimension] : undefined;
  const timing = ownerView ? data.timing : undefined;
  const live = item.status !== 'retired';
  const visible = live && item.moderationStatus !== 'removed';
  const target = item.feedLimit || 100;
  return <>
    <div className={`results-layout${ownerView ? ' owner-results' : ''}`}>
      <div className={`results-photos${ownerView ? ' library-card' : ''}`}>
        <div className={ownerView ? 'owner-pair' : undefined}>
          {ownerView && <ChangeHeading item={item} />}
          {inline && <><h2>{item.description}</h2>{item.context && <p className="comparison-context">{item.context}</p>}</>}
          <ComparisonPair item={item} />
        </div>
        {ownerView ? <div className="owner-controls">
          <p className="look-status-detail">{lookStatus(item).detail}</p>
          {visible && !item.inFeed && target < 200 && <a className="text-button library-earn" href="/">Vote on changes to help yours get more votes</a>}
          {live && <div className="library-actions">
            {visible && <>
              <button className="primary" onClick={() => share(item, 'opinion')}><PaperPlaneTilt size={18} />Share this change</button>
              <a className="text-button" href={`/c/${id}`}>View this change</a>
            </>}
            <button className="text-button close-look-link" onClick={() => closeLook(item)}>Close voting</button>
          </div>}
        </div> : <span className="status-pill live">Open for votes</span>}
      </div>
      <section className="results-score" aria-label="Overall results">
        <div className="results-total">
          <UsersThree size={30} weight="duotone" /><strong>{item.total.toLocaleString()}</strong>
          <span>{item.total === 1 ? 'opinion' : 'opinions'}</span>
          {refresh}
        </div>
        {ownerView && visible && <div className="results-target">
          <span className="target-track" aria-hidden="true"><span style={{width: Math.min(100, 100 * item.total / target) + '%'}} /></span>
          <span>Current target <strong>{target}</strong></span>
        </div>}
        <h2>{!live && !item.total ? 'No votes on this change.' : result.title}</h2>
        <Distribution counts={item.counts} timing={timing} />
        {timing && <TimingBreakdown key={id} timing={timing} total={item.total} />}
        {visible && (!ownerView || item.total > 0) && <div className="results-actions">
          <button className="primary" onClick={() => share(item, item.total ? 'results' : 'opinion')}><PaperPlaneTilt size={20} />{item.total ? 'Share results' : 'Send this change to a friend'}</button>
          {!ownerView && <a className="text-button" href={`/c/${id}`}>Vote on this change</a>}
        </div>}
      </section>
    </div>
    {ownerView && data.audience && <section className="audience-section" aria-labelledby={audienceId}><div className="audience-heading"><div><h2 id={audienceId}>How different groups voted</h2><p>Only you can see these group results. Individual answers stay private.</p></div><div className="segmented" role="group" aria-label="Group results by">{(['gender', 'age'] as const).map(key => <button key={key} aria-pressed={dimension === key} onClick={() => { setDimension(key); track('results_group_selected', { dimension: key, comparison_id: id }); }}>{key === 'gender' ? 'Gender' : 'Age'}</button>)}</div></div>
      {audience?.status === 'ready' ? <div className="audience-grid">{audience.groups.map(group => <article className="audience-card" key={group.label}><h3>{group.label}</h3><p>{group.total} votes</p><Distribution counts={group.counts} /></article>)}</div> : <div className="audience-waiting"><UsersThree size={36} weight="duotone" /><div><h3>{item.status === 'retired' ? 'Not enough votes to show this.' : 'More votes needed.'}</h3><p>{item.status === 'retired' ? 'Group results stay private unless every group with votes has at least 10.' : `${audience?.status === 'empty' ? 'No votes yet.' : 'Some groups still have fewer than 10 votes.'} This view appears once every group with votes has at least 10.`}</p></div></div>}
    </section>}
  </>;
}
