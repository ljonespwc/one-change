import { CompletedChangePrompt } from './MilestoneCelebration';
import { useCallback, useEffect, useState } from 'react';
import { Sparkle, UsersThree } from '@phosphor-icons/react';
import { ComparisonPair } from './ComparisonImage';
import { ParticipationProgress } from './ParticipationProgress';
import { UploadAllowance } from './UploadAllowance';
import { lookStatus } from './lookStatus';
import { RequestError, type Comparison, type Participation } from './comparison';
import type { comparisonLibrary } from './navigation';
import {
  ChangeHeading, loadPrivateResults, RefreshResults, ResultsContent, useRefreshOnReturn,
  type ResultActions, type ResultsData,
} from './ResultsPage';

type Props = ResultActions & {
  librarySource: ReturnType<typeof comparisonLibrary>;
  signedIn: boolean;
  signIn: () => void;
  onCreate: () => void;
  onProgress: (participation: Participation) => void;
};

export function YourComparisons({librarySource, signedIn, signIn, share, closeLook, onCreate, onProgress}: Props) {
  const [library, setLibrary] = useState(librarySource.current);
  const [details, setDetails] = useState<ResultsData[]>([]);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const refresh = useCallback(() => { setRefreshing(true); setRetry(value => value + 1); }, []);
  useRefreshOnReturn(refresh, signedIn);

  useEffect(() => {
    if (!signedIn) return;
    const controller = new AbortController();
    const { signal } = controller;
    setError('');
    setRefreshing(true);

    async function update() {
      const latest = await librarySource.load();
      if (signal.aborted) return;
      // The list already contains the photos, counts and percentages. Only
      // request private timing and group breakdowns for current changes.
      setLibrary(latest);
      onProgress(latest.participation);
      const current = latest.comparisons.filter(item => item.status === 'live');
      // Keep an expanded breakdown on refresh, but never let outdated details
      // obscure new votes or restored/removed controls if the second read fails.
      setDetails(previous => previous.filter(({comparison: old}) => current.some(item =>
        item.id === old.id && item.total === old.total && item.inFeed === old.inFeed &&
        item.feedLimit === old.feedLimit && item.moderationStatus === old.moderationStatus
      )));
      const results = await Promise.all(current.map(item => loadPrivateResults(item.id, signal)));
      if (signal.aborted) return;
      if (results.some(result => result.comparison.status === 'retired')) {
        // Voting closed in another tab between the two reads.
        const updated = await librarySource.load();
        if (signal.aborted) return;
        setLibrary(updated);
        onProgress(updated.participation);
      }
      setDetails(results);
    }
    update().catch(e => {
      if (signal.aborted) return;
      if (e instanceof RequestError && [401, 403, 404].includes(e.status)) {
        setLibrary(null);
        setDetails([]);
      }
      setError(e.message);
    }).finally(() => { if (!signal.aborted) setRefreshing(false); });
    return () => controller.abort();
  }, [signedIn, retry, librarySource, onProgress]);

  const active = library?.comparisons.filter(item => item.status === 'live') ?? [];
  const past = library?.comparisons.filter(item => item.status === 'retired') ?? [];
  const refreshButton = <RefreshResults loading={refreshing} error={error} refresh={refresh}/>;
  return <main className="creator-page library-page">
    <div className="library-heading"><div className="creator-intro"><h1>Your changes. Their votes.</h1><p>See how your changes are doing.</p></div></div>
    {!signedIn ? <div className="welcome-card"><UsersThree size={48} weight="duotone"/><h2>Your results, all in one place.</h2><p>Sign in to see your photos and results.</p><button className="primary" onClick={signIn}>Sign In</button></div> : <>
      {error && <p className="error" role="alert">{error} <button className="text-button" onClick={refresh}>Try again</button></p>}
      {library ? <>
        <UploadAllowance library={library} refresh={refresh}/>
        {active.length ? active.map(item => {
          const detail = details.find(value => value.comparison.id === item.id);
          return <section className="current-results" aria-label="Your current change" key={item.id}>
            <ResultsContent data={detail ?? {comparison: item}} ownerView inline
              refresh={refreshButton} share={share} closeLook={closeLook}/>
          </section>;
        }) : <div className="welcome-card library-empty">
          {refreshButton}
          <Sparkle size={42} weight="duotone"/>
          <h2>{library.participation.unlocked?'Ready to get opinions?':'Your first change starts with ten votes.'}</h2>
          <p>{library.participation.unlocked?'Add your original photo and a second photo showing one change. Let people help you decide.':'Vote on a few changes, then post your own.'}</p>
          <a className="primary" href={library.participation.unlocked?'/create':'/'}>{library.participation.unlocked?'Get opinions':'Give an opinion'}</a>
        </div>}
        {active.some(item => !item.inFeed && item.moderationStatus !== 'removed') && <CompletedChangePrompt nextPostAt={library.nextPostAt} postingEnabled={library.postingEnabled} onCreate={onCreate}/>}
        {active.length > 0 && library.participation.activeLook && <ParticipationProgress compact value={library.participation} onCreate={onCreate}/>}
        {past.length > 0 && <section className="past-looks">
          <div className="library-section-heading"><h2>Your past changes</h2><p>(Voting is closed. Your results stay here.)</p></div>
          <div className="library-grid">{past.map(item => <PastChange key={item.id} item={item}/>)}</div>
        </section>}
      </> : !error && <p className="muted">Loading your results…</p>}
    </>}
  </main>;
}

function PastChange({item}: {item: Comparison}) {
  return <article className="library-card">
    <ChangeHeading item={item}/>
    <h2>{item.description}</h2>
    {item.context && <p className="comparison-context">{item.context}</p>}
    <ComparisonPair item={item}/>
    <div className="library-total"><UsersThree size={24} weight="duotone"/><strong>{item.total.toLocaleString()}</strong><span>{item.total===1?'vote':'votes'}</span></div>
    <p className="library-caption">{lookStatus(item).detail}</p>
    <a className="library-result-link" href={`/your-comparisons/${item.id}`}>See results</a>
  </article>;
}
