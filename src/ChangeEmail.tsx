import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle, EnvelopeSimple } from '@phosphor-icons/react';

async function send(path: string, body: unknown) {
  const response = await fetch(`/api/auth/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await response.json() as { code?: string; error?: string; message?: string };
  if (!response.ok) {
    const code = data.code || '';
    throw Object.assign(new Error(code.includes('OTP') ? 'That code isn’t right, or it has expired. Check the latest email or send a new one.' : typeof data.error === 'string' ? data.error : data.message || 'That didn’t go through. Try again.'), { code });
  }
}
export function ChangeEmail({ email, requiresCurrentVerification, onChanged }: { email: string; requiresCurrentVerification: boolean; onChanged: () => Promise<void> }) {
  const [checkCurrentEmail, setCheckCurrentEmail] = useState(requiresCurrentVerification);
  const [step, setStep] = useState<'address' | 'current' | 'new' | 'done'>('address');
  const [newEmail, setNewEmail] = useState(''), [code, setCode] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [cooldown, setCooldown] = useState(0);
  useEffect(() => { if (!cooldown) return; const timer = setTimeout(() => setCooldown(n => n - 1), 1000); return () => clearTimeout(timer); }, [cooldown]);
  async function start(address: string) {
    if (!checkCurrentEmail) {
      try {
        await send('email-otp/request-email-change', { newEmail: address });
        setStep('new'); setCode(''); setCooldown(60);
        return;
      } catch (cause) {
        if (!(cause instanceof Error) || !('code' in cause) || cause.code !== 'CURRENT_EMAIL_VERIFICATION_REQUIRED') throw cause;
        // The 30-minute window can close while this page is open.
        setCheckCurrentEmail(true);
      }
    }
    await send('email-otp/send-verification-otp', { email, type: 'email-verification' });
    setStep('current'); setCode(''); setCooldown(60);
  }
  async function submit(event?: FormEvent) {
    event?.preventDefault(); if (busy) return; setBusy(true); setError('');
    try {
      if (step === 'address') {
        if (newEmail.trim().toLowerCase() === email.toLowerCase()) throw new Error('That’s already your email. Try a new one.');
        const address = newEmail.trim().toLowerCase();
        setNewEmail(address); await start(address);
      } else if (step === 'current') {
        await send('email-otp/request-email-change', { newEmail, otp: code });
        setStep('new'); setCode(''); setCooldown(60);
      } else if (step === 'new') {
        await send('email-otp/change-email', { newEmail, otp: code });
        setStep('done'); await onChanged();
      }
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true); setError('');
    try {
      if (step === 'new') await send('email-otp/resend-email-change', { newEmail });
      else await send('email-otp/send-verification-otp', { email, type: 'email-verification' });
      setCode(''); setCooldown(60);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  if (step === 'done') return <><div className="email-success"><CheckCircle size={44} weight="duotone" /><p><strong>Your email is updated.</strong></p><p>{newEmail}</p></div><p className="dialog-copy">Your photos, votes, and results are right where you left them. We’ve sent a heads-up to your previous address.</p>{error && <p className="error" role="alert">Your email changed, but your account view needs a refresh.<button className="text-button" onClick={() => location.reload()}>Refresh account</button></p>}</>;
  return <><div className="email-step-badge" role="status" aria-atomic="true">Step {step === 'address' ? 1 : step === 'current' || !checkCurrentEmail ? 2 : 3} of {checkCurrentEmail ? 3 : 2}</div>
    <p className="dialog-copy">{step === 'address' ? <>Your photos, votes, and results stay with you. {checkCurrentEmail ? 'We’ll send a code to your current email, then your new one.' : 'We’ll send a code to your new email to confirm it.'}</> : <>Enter the code sent to <strong>{step === 'current' ? email : newEmail}</strong>. {step === 'current' ? 'This confirms your current email.' : 'This confirms your new email and finishes the change.'}</>}</p>
    {['localhost','127.0.0.1','[::1]'].includes(location.hostname) && step !== 'address' && <a className="mail-open" href={`/mail?email=${encodeURIComponent(step === 'current' ? email : newEmail)}`} target="_blank" rel="noreferrer">Open email <ArrowUpRight size={18} /></a>}
    <form onSubmit={submit}><label className="field">{step === 'address' ? 'New email address' : 'Six-digit code'}{step === 'address' ? <input type="email" autoComplete="email" required value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="you@example.com" autoFocus /> : <input key={step} className="code-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} placeholder="000000" required autoFocus />}</label>
      {error && <p className="error" role="alert">{error}</p>}<button className="primary full" disabled={busy || (step !== 'address' && code.length !== 6)}>{step === 'address' ? <EnvelopeSimple size={20} /> : <ArrowRight size={20} />}{busy ? 'One moment…' : step === 'address' ? checkCurrentEmail ? 'Send code to current email' : 'Send code to new email' : step === 'current' ? 'Confirm & send next code' : 'Save new email'}</button>
    </form>{step !== 'address' && <div className="inline-actions"><button className="text-button" disabled={busy || cooldown > 0} onClick={resend}>{cooldown ? `Send again in ${cooldown}s` : 'Send again'}</button><button className="text-button" disabled={busy} onClick={() => { setStep('address'); setCode(''); setError(''); }}>Start over</button></div>}
  </>;
}
