import {CompletionEmailPreference} from './CompletionEmailPreference';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle, EnvelopeSimple, Images, Sparkle, UsersThree, UserCircle } from '@phosphor-icons/react';
import { ChangeEmail } from './ChangeEmail';
import './account.css';

type AccountPageProps = {
  email: string | null;
  emailChangeRequiresCurrentVerification: boolean;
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
      {upgraded ? <><CheckCircle size={18} weight="bold" aria-hidden="true" />Upgraded</> : 'Upgrade'}
    </button>
  </article>;
}

export function AccountPage({ email, emailChangeRequiresCurrentVerification, signIn, signOut, refreshAccount, children }: AccountPageProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const emailToggle = useRef<HTMLButtonElement>(null);
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailChanged, setEmailChanged] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const previousTitle = document.title;
    document.title = 'Your account — OneChange';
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
      <div className="creator-intro"><h1 ref={heading} tabIndex={-1}>Your account</h1></div>
      {email && <div className="account-heading-actions">
        <button className="account-outline-button account-signout-button" disabled={signingOut} onClick={leave}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
      </div>}
    </div>
    {email && error && <p className="error account-error" role="alert">{error}</p>}
    {!email ? <div className="welcome-card">
      <UserCircle size={46} weight="duotone" aria-hidden="true" />
      <h2>Make yourself at home.</h2>
      <p>Sign in to manage your profile and email.</p>
      <button className="primary" onClick={signIn}>Sign In</button>
      <a className="text-button account-browse-link" href="/">Give an opinion</a>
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
          <ChangeEmail email={email} requiresCurrentVerification={emailChangeRequiresCurrentVerification} onChanged={async () => { await refreshAccount(); setEmailChanged(true); }} />
        </div>}
      </section>
      <CompletionEmailPreference />
      <section className="account-premium" aria-labelledby="account-premium-title">
        <div className="account-premium-heading"><h2 id="account-premium-title">Premium</h2><p>More creative freedom. More say in who you reach.</p></div>
        <div className="premium-features">
          <PremiumFeature title="Bring your idea to life" description="Turn your photo into a realistic preview with premium AI. Explore your idea without leaving OneChange." icon={<Sparkle size={32} weight="duotone" />} tone="blue" />
          <PremiumFeature title="Post more changes at once" description="Torn between a few ideas? Get opinions on each at the same time, so you can weigh your options before you commit." icon={<Images size={32} weight="duotone" />} tone="violet" />
          <PremiumFeature title="Choose your audience" description="See how your change lands with the people you want to reach. Target voters by gender, age group, and personal style." icon={<UsersThree size={32} weight="duotone" />} tone="coral" />
        </div>
      </section>
    </>}
  </main>;
}
