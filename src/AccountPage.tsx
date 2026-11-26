import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, CheckCircle, EnvelopeSimple, Images, SignOut, Sparkle, UsersThree, UserCircle } from '@phosphor-icons/react';
import { ChangeEmail } from './ChangeEmail';
import './account.css';

type AccountPageProps = {
  email: string | null;
  signIn: () => void;
  signOut: () => Promise<void>;
  refreshAccount: () => Promise<void>;
  children: ReactNode;
};

function PremiumFeature({ title, description, icon, tone, upgraded = false }: {
  title: string;
  description: string;
  icon: ReactNode;
  tone: 'blue' | 'violet' | 'coral';
  upgraded?: boolean;
}) {
  return <article className={`premium-feature premium-${tone}`} data-upgraded={upgraded}>
    <div className="premium-feature-icon" aria-hidden="true">{icon}</div>
    <h3>{title}</h3>
    <p>{description}</p>
    <button className="premium-upgrade" type="button" disabled aria-label={`${title}: ${upgraded ? 'upgraded' : 'upgrade unavailable'}`}>
      {upgraded ? <><CheckCircle size={18} weight="bold" aria-hidden="true" />Upgraded</> : <>Upgrade<ArrowRight size={18} aria-hidden="true" /></>}
    </button>
  </article>;
}

export function AccountPage({ email, signIn, signOut, refreshAccount, children }: AccountPageProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const emailToggle = useRef<HTMLButtonElement>(null);
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailChanged, setEmailChanged] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const previousTitle = document.title;
    document.title = 'Your Account — One Change';
    return () => { document.title = previousTitle; };
  }, []);

  async function leave() {
    setSigningOut(true);
    setError('');
    try { await signOut(); }
    catch (cause) { setError((cause as Error).message); }
    finally { setSigningOut(false); }
  }

  function toggleEmail() {
    setEditingEmail(!editingEmail);
    setEmailChanged(false);
    if (editingEmail) emailToggle.current?.focus();
  }

  return <main className="creator-page account-page">
    <div className="account-heading">
      <div className="creator-intro"><h1 ref={heading} tabIndex={-1}>Your account</h1><p>A little about you. All in one place.</p></div>
      {email && <a className="account-results-link" href="/your-comparisons">Your results<ArrowRight size={18} aria-hidden="true" /></a>}
    </div>
    {!email ? <div className="welcome-card">
      <UserCircle size={46} weight="duotone" aria-hidden="true" />
      <h2>Make yourself at home.</h2>
      <p>Sign in to manage your profile and email.</p>
      <button className="primary" onClick={signIn}>Sign In</button>
      <a className="text-button account-browse-link" href="/">Give an opinion<ArrowRight size={18} aria-hidden="true" /></a>
    </div> : <>
      <section className="account-section" aria-labelledby="account-profile-title">
        <div className="account-section-heading"><span className="account-section-icon" aria-hidden="true"><UserCircle size={25} weight="duotone" /></span><h2 id="account-profile-title">Your profile answers</h2></div>
        {children}
      </section>
      <section className="account-section" aria-labelledby="account-email-title">
        <div className="account-email-summary">
          <div className="account-section-heading"><span className="account-section-icon email-icon" aria-hidden="true"><EnvelopeSimple size={25} weight="duotone" /></span><div><h2 id="account-email-title">Email address</h2><p className="account-email-address">{email}</p></div></div>
          <button ref={emailToggle} className="account-outline-button" aria-expanded={editingEmail} aria-controls="account-email-editor" onClick={toggleEmail}>{editingEmail ? emailChanged ? 'Done' : 'Cancel' : 'Change email'}</button>
        </div>
        {editingEmail && <div id="account-email-editor" className="account-email-editor">
          <ChangeEmail email={email} onChanged={async () => { await refreshAccount(); setEmailChanged(true); }} />
        </div>}
      </section>
      <section className="account-signout" aria-labelledby="account-signout-title">
        <div><h2 id="account-signout-title">All done here?</h2><p>Your changes and results will be here when you return.</p></div>
        <button className="account-outline-button" disabled={signingOut} onClick={leave}><SignOut size={19} aria-hidden="true" />{signingOut ? 'Signing out…' : 'Sign out'}</button>
        {error && <p className="error" role="alert">{error}</p>}
      </section>
      <section className="account-premium" aria-labelledby="account-premium-title">
        <div className="account-premium-heading"><h2 id="account-premium-title">Premium</h2><p>More ways to explore your next change.</p></div>
        <div className="premium-features">
          <PremiumFeature title="AI image creation" description="Explore a change with AI, starting with your own photo." icon={<Sparkle size={32} weight="duotone" />} tone="blue" />
          <PremiumFeature title="More live changes" description="Keep more than one change open for opinions at the same time." icon={<Images size={32} weight="duotone" />} tone="violet" />
          <PremiumFeature title="Choose your audience" description="Hear from the gender or age groups you’d like to reach." icon={<UsersThree size={32} weight="duotone" />} tone="coral" />
        </div>
      </section>
    </>}
  </main>;
}
