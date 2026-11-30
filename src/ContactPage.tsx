import { useRef, useState, type FormEvent } from 'react';
import { CheckCircle } from '@phosphor-icons/react';
import './contact.css';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const status = useRef<HTMLDivElement>(null);
  const messageInput = useRef<HTMLTextAreaElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setSending(true);
    setError('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, website }),
      });
      const data = await response.json().catch(() => null) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !data?.ok) throw new Error(data?.error || 'Your note couldn’t be sent. Please try again.');
      setSent(true);
      setMessage('');
      requestAnimationFrame(() => status.current?.focus());
    } catch (cause) {
      setError(cause instanceof Error && cause.message !== 'Failed to fetch'
        ? cause.message : 'Your note couldn’t be sent. Check your connection and try again.');
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  return <main className="contact-page" aria-labelledby="contact-title">
    <div className="contact-intro">
      <h1 id="contact-title">Send a little <span>hello.<img className="contact-emphasis" src="/contact/emphasis.png" alt="" aria-hidden="true" width="1254" height="1254" /></span></h1>
    </div>

    <div className="contact-layout">
      <section className="contact-about" aria-label="About Lance">
        <h2><span>Hi, I’m Lance.</span></h2>
        <p>I’m the person behind OneChange, and the human reading your message.</p>
        <p>Got a question, an idea, or something I should fix? I'd like to hear it. Or just share some love. ❤️</p>
        <img src="/contact/signature.png" className="contact-signature" alt="Lance" width="1774" height="887" />
      </section>
      <div className="contact-postcard">
        <picture>
          <source media="(max-width:700px)" srcSet="/contact/character-mobile.png" width="1254" height="1254" />
          <img className="contact-character" src="/contact/character.png" alt="" aria-hidden="true" width="1024" height="1536" />
        </picture>
        {sent ? <div className="contact-success" ref={status} tabIndex={-1} role="status">
          <CheckCircle size={48} weight="duotone" aria-hidden="true" />
          <h2>Your note is on its way.</h2>
          <p>Thanks for getting in touch. I’ll read it in my inbox.</p>
          <img src="/contact/signature.png" className="contact-signature" alt="Lance" width="1774" height="887" />
          <button className="text-button" onClick={() => { setSent(false); setError(''); requestAnimationFrame(() => messageInput.current?.focus()); }}>Send another note</button>
        </div> : <form className="contact-form" onSubmit={submit} aria-busy={sending}>
          <div className="contact-letter">
            <h2>Dear Lance,<img className="contact-emphasis" src="/contact/emphasis.png" alt="" aria-hidden="true" width="1254" height="1254" /></h2>
            <label htmlFor="contact-message">Your message</label>
            <textarea ref={messageInput} id="contact-message" name="message" required maxLength={4000} value={message} onChange={event => setMessage(event.target.value)} disabled={sending} aria-describedby={error ? 'contact-error' : undefined} />
          </div>
          <div className="contact-address">
            <img className="contact-stamp" src="/contact/stamp.png?v=enamel-20261129" alt="" aria-hidden="true" width="1650" height="953" />
            <label htmlFor="contact-name">Your name</label>
            <input id="contact-name" name="name" autoComplete="name" required maxLength={80} value={name} onChange={event => setName(event.target.value)} disabled={sending} />
            <label htmlFor="contact-email">Your email</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} disabled={sending} aria-describedby="contact-email-note" />
            <div className="contact-trap" aria-hidden="true">
              <label htmlFor="contact-website">Leave this field empty</label>
              <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)} />
            </div>
            {error && <p className="contact-error" id="contact-error" role="alert">{error}</p>}
            <button className="primary contact-send" type="submit" disabled={sending}>{sending ? 'Sending your note…' : 'Send to Lance'}</button>
            <p className="contact-email-note" id="contact-email-note">Your email is just so I can reply.</p>
          </div>
        </form>}
      </div>
    </div>
  </main>;
}
