import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, PaperPlaneTilt, UsersThree } from '@phosphor-icons/react';
import App, { AppHeader } from '../../src/App';
import { Dialog } from '../../src/Dialog';
import { ComparisonPair } from '../../src/ComparisonImage';
import { Distribution } from '../../src/ResultsPage';
import { SharePanel } from '../../src/SharePanel';
import { MilestoneCelebration, CompletedChangePrompt } from '../../src/MilestoneCelebration';
import { resultSummary } from '../../src/resultMath';
import { completed, library, participation } from './fixtures';
import '../../src/styles.css';
import '../../src/results-and-modals.css';
import '../../src/reactions.css';
import '../../src/milestones.css';

const query = new URLSearchParams(location.search);
const completion = location.pathname === `/your-comparisons/${completed.id}`;
const blocked = query.get('allowance') === 'used';
const creatorPath = `/create?from=${completion ? 'complete' : 'unlock'}`;
const go = (path: string) => { location.href = path; };

function Preview() {
  const [open, setOpen] = useState(query.has('celebrate'));
  const [sharing, setSharing] = useState(false);
  const allowance = library(true, blocked);
  const resultsPath = `/your-comparisons/${completed.id}${blocked ? '?allowance=used' : ''}`;
  return <>
    {completion ? <div className="app-shell">
      <AppHeader path="/your-comparisons" session={{user: {id: 'local-milestone-review', email: 'milestones@example.com'}, profile: null, participation: participation(true)}} onSignIn={() => {}} allowSignIn={false} />
      <main className="creator-page results-page">
        <a className="text-button results-back" href="/your-comparisons"><ArrowLeft size={17}/>Your results</a>
        <div className="results-intro"><h1>{completed.description}</h1><p className="comparison-context">{completed.context}</p></div>
        <CompletedChangePrompt nextPostAt={allowance.nextPostAt} onCreate={() => go(creatorPath)} />
        <div className="results-layout">
          <div className="results-photos"><ComparisonPair item={completed}/><span className="status-pill link-only">Voting open via shared link</span><p className="look-status-detail">Your change has finished its turn in the feed. Friends can still vote through your link.</p></div>
          <section className="results-score" aria-label="Overall results"><div className="results-total"><UsersThree size={30} weight="duotone"/><strong>120</strong><span>votes</span></div><h2>{resultSummary(completed.counts).title}</h2><Distribution counts={completed.counts}/><div className="results-actions"><button className="primary" onClick={() => setSharing(true)}><PaperPlaneTilt size={20}/>Share results</button></div></section>
        </div>
        <div className="results-bottom"><h2>Help someone else decide.</h2><a className="primary" href="/">Give an opinion</a></div>
      </main>
    </div> : <App />}
    {open && <MilestoneCelebration milestone={completion ? {kind: 'complete', item: completed, nextPostAt: allowance.nextPostAt, postingEnabled: true} : {kind: 'unlock'}}
      onClose={() => setOpen(false)} onCreate={() => go(creatorPath)} onResults={() => go(resultsPath)} onContinue={() => go('/')} />}
    {sharing && <Dialog title="Share this change" kind="share" close={() => setSharing(false)}><SharePanel item={completed} initialPurpose="results"/></Dialog>}
  </>;
}

const root = createRoot(document.getElementById('root')!);
root.render(<Preview/>);
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
