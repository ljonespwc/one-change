import { useEffect, useState } from 'react';
import { ImageSquare } from '@phosphor-icons/react';
import { Dialog } from '../Dialog';
import { readResponse } from '../comparison';
import { SignIn, type Session } from '../App';
import { CreateChange } from '../create/CreateChange';

export default function UploadPreview() {
  const [session, setSession] = useState<Session | null>(null), [authOpen, setAuthOpen] = useState(false), [sessionError, setSessionError] = useState('');
  useEffect(() => { fetch('/api/session').then(readResponse<Session>).then(setSession).catch(e => setSessionError(e.message)); }, []);
  return <div className="app upload-preview-app">
    <header className="header app-header"><a className="brand" href="/welcome" target="_blank" rel="noreferrer" aria-label="OneChange home — opens in a new tab"><img className="brand-symbol" src="/brand/symbol.svg?v=enamel-20261129" width="256" height="224" alt="" /><span className="brand-copy"><img className="brand-wordmark" src="/brand/wordmark.svg" width="176" height="31" alt="OneChange" /><span className="brand-tagline">For a change, ask a human.</span></span></a><a href="/account" target="_blank" rel="noreferrer">{session?.user ? 'Your account' : ''}</a></header>
    {sessionError && <p className="error">{sessionError}</p>}
    {!session ? <main className="creator-page"><p>Loading your change…</p></main> : session.user ? <CreateChange userId={session.user.id} localPreview /> : <main className="creator-page"><div className="creator-intro"><h1>One change. Let’s see it.</h1></div><div className="welcome-card"><ImageSquare size={48} /><h2>Let people help you decide.</h2><p>Sign in to save your photos, purchases, and results.</p><button className="primary" onClick={() => setAuthOpen(true)}>Sign in to add photos</button></div></main>}
    {authOpen && <Dialog title="Welcome to OneChange" close={() => setAuthOpen(false)}><SignIn onDone={account => { setSession(account); setAuthOpen(false); }} /></Dialog>}
  </div>;
}
