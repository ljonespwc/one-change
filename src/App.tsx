import { analyticsUser, pageview, signInSent, signedInAnalytics, track, measurementHeaders } from './analytics';
import { useHumanCheck } from './useHumanCheck';

import { ContactPage } from './ContactPage';
import { Dialog } from './Dialog';
import { InstallGuide, standalone, useInstall } from './Install';
import { MilestoneCelebration } from './MilestoneCelebration';
import { useMilestone } from './useMilestone';
import { comparisonReturnPath, guestChoices, withGuestChoice, guestKey, legacyGuestKey, saveGuest, completedTurn, rememberTurn, continuation, saveContinuation, clearContinuation, type GuestChoice } from "./onboarding";
import { SilkBackdrop } from "./SilkBackdrop";
import { FeedEmpty } from "./FeedEmpty";
import { Homepage, SharedIntroduction, hasSeenIntroduction, introductionKey, saveIntroductionSeen } from "./Homepage";
import { AccountPage } from "./AccountPage";
import {
  Activity,
  lazy,
  useMemo,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type Ref,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CaretDown,
  CheckCircle,
  EnvelopeSimple,
  Flag,
  LockSimple,
  List,
  PaperPlaneTilt,
  X,
} from "@phosphor-icons/react";
import { playFeedbackSound, type FeedbackSound } from "./sounds";
import { type Comparison, type Participation, responseLabels, RequestError, readResponse } from "./comparison";
import { nextVoteThanks, type VoteThanks } from "./voteThanks";
import { PreferenceVoting, PreferenceFace } from "./PreferenceVoting";
import { preferenceKeys } from "./preferences";
import { useComparisonTransition } from "./useComparisonTransition";
import { canResume, comparisonLibrary, feedQuery } from "./navigation";
const loadCreator = () => import("./create/CreateChange").then(module => ({default:module.CreateChange}));
const LazyCreator = lazy(loadCreator);
import { YourComparisons } from "./YourComparisons";
import "./creator.css";
import { ResultsPage } from "./ResultsPage";
import { SiteSharePanel } from "./SiteSharePanel";
import type { SharePurpose } from "./shareCard";
import { SharePanel } from "./SharePanel";
import { ParticipationProgress } from "./ParticipationProgress";
import "./participation.css";
import "./change-invitation.css";
import { guestVoteLimit, profileVoteLimit, voteDuration, type OpinionChoice } from "./onboardingRules";
import { useVoteTiming } from "./useVoteTiming";
import { hasCompleteProfile, changeIntents, type Profile } from "./profile";
const AdminPage = lazy(() => import('./AdminPage').then(module => ({default:module.AdminPage})));
export type Session = {
  isAdmin?: boolean;
  user: { id: string; email: string; createdAt?: string } | null;
  profile: Profile | null;
  participation?: Participation | null;
  emailChangeRequiresCurrentVerification?: boolean;
};
type Pending = OpinionChoice;
type VoteReaction = Pending & { sequence: number; thanks: VoteThanks };
type ModalName =
  | "install"
  | "close-look"
  | "site-share"
  | "unlock"
  | "auth"
  | "profile"
  | "share"
  | "report"
  | null;
const localVotingControls = ["localhost", "127.0.0.1", "[::1]"].includes(
  location.hostname,
);
async function api<T>(
  path: string,
  body?: unknown,
  method = "POST",
  humanToken?: string,
): Promise<T> {
  const response = await fetch(
    path,
    body === undefined
      ? { credentials: "same-origin" }
      : {
          method,
          credentials: "same-origin",
          headers: { "Content-Type": "application/json", ...(humanToken ? {"X-Turnstile-Token":humanToken} : {}), ...(path.startsWith('/api/auth/') ? measurementHeaders() : {}) },
          body: JSON.stringify(body),
        },
  );
  const data = await response.json();
  if (!response.ok) {
    const failure = data as {
      error?: string | { message?: string };
      message?: string;
    };
    let message = (typeof failure.error === "string"
      ? failure.error
      : failure.error?.message) || failure.message || "Something went wrong. Please try again.";
    if (response.status === 429 && ["/api/auth/sign-in/magic-link", "/api/auth/email-otp/send-verification-otp"].includes(path)) {
      const seconds = Math.ceil(Number(response.headers.get("X-Retry-After") || response.headers.get("Retry-After")));
      message = Number.isFinite(seconds) && seconds > 0
        ? `You can request another sign-in email in ${seconds} ${seconds === 1 ? "second" : "seconds"}.`
        : "Please wait a little before requesting another sign-in email.";
    }
    throw new RequestError(message, response.status);
  }
  return data as T;
}
function savedChoice(): Pending | null {
  try {
    const value = JSON.parse(sessionStorage.getItem("one-change-choice") || "null");
    return value && typeof value.id === 'string' && Number.isInteger(value.rating) && Math.abs(value.rating)<=2
      ? {id:value.id,rating:Math.sign(value.rating),responseMs:voteDuration(value.responseMs)} : null;
  } catch {
    return null;
  }
}
function requestedId() {
  return window.location.pathname.match(/^\/c\/([^/]+)/)?.[1] ?? null;
}
function Brand() {
  return (
    <a className="brand" href="/welcome" aria-label="OneChange home — For a change, ask a human.">
      <img className="brand-symbol" src="/brand/symbol.svg?v=enamel-20261129" width="256" height="224" alt="" aria-hidden="true" />
      <span className="brand-copy">
        <img className="brand-wordmark" src="/brand/wordmark.svg" width="176" height="31" alt="" aria-hidden="true" />
        <span className="brand-tagline">For a change, ask a human.</span>
      </span>
    </a>
  );
}
function AccountOpinions({ value, path, navigationOpen }: { value: Participation | null | undefined; path: string; navigationOpen: boolean }) {
  const opinions = value?.votesGiven ?? 0;
  const opinionsLabel = `${opinions.toLocaleString()} ${opinions === 1 ? 'opinion' : 'opinions'} given`;
  const badgeCount = opinions < 1000 ? String(opinions) : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: opinions < 10_000 ? 1 : 0 }).format(opinions);
  const [expanded, setExpanded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { setExpanded(false); }, [path, navigationOpen]);
  useEffect(() => {
    if (expanded && navigationOpen) {
      ref.current?.querySelector('.opinion-breakdown-wrap')?.scrollIntoView({ block: 'nearest' });
    }
  }, [expanded, navigationOpen]);
  useEffect(() => {
    if (!expanded) return;
    const outside = (event: Event) => { if (!ref.current?.contains(event.target as Node)) setExpanded(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setExpanded(false); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape, true);
    };
  }, [expanded]);
  return <div className="account-opinions" ref={ref}
    onPointerEnter={event => { if (!navigationOpen && event.pointerType === 'mouse') setExpanded(true); }}
    onPointerLeave={() => { if (!ref.current?.contains(document.activeElement)) setExpanded(false); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false); }}>
    <button className="account-count-trigger" type="button" aria-label={`${opinionsLabel}. Show response breakdown`}
      aria-expanded={expanded} aria-controls="account-opinion-breakdown"
      onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setExpanded(true); }}
      onClick={() => setExpanded(current => !current)}>
      <span className="account-vote-count" data-compact={opinions >= 1000} aria-hidden="true">{badgeCount}</span>
    </button>
    {expanded && <div className="opinion-breakdown-wrap" id="account-opinion-breakdown">
      <section className="opinion-breakdown" aria-label="Your opinions">
        <h2>Your opinions</h2>
        <ul>{responseLabels.map((label, index) => <li key={label} className={`preference-${preferenceKeys[index]}`}>
          <PreferenceFace choice={preferenceKeys[index]} /><span>{label}</span><strong>{(value?.opinionCounts?.[index] ?? 0).toLocaleString()}</strong>
        </li>)}</ul>
      </section>
    </div>}
  </div>;
}
export function AppHeader({ path, session, onSignIn, allowSignIn, install }: { install?: React.ReactNode; path: string; session: Session; onSignIn: () => void; allowSignIn: boolean }) {
  const pathname = path.split('?')[0];
  const publicResults = pathname.startsWith('/c/') && new URLSearchParams(path.split('?')[1]).get('view') === 'results';
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); setOpen(false); toggleRef.current?.focus(); }
    };
    const desktop = matchMedia('(min-width: 1001px)');
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', escape);
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', escape);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [open]);
  return (
      <header className="header app-header" data-admin={!!session.isAdmin} ref={headerRef} onClick={event => {
        const target = event.target as Element;
        if (open && target.closest('a,button') && !target.closest('.account-opinions') && !toggleRef.current?.contains(target)) {
          setOpen(false);
          toggleRef.current?.focus();
        }
      }}>
        <Brand />
        <button className="menu-toggle" ref={toggleRef} type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="header-navigation" onClick={() => setOpen(value => !value)}>
          {open ? <X size={24} aria-hidden="true" /> : <List size={24} aria-hidden="true" />}
        </button>
        <div className="header-navigation" id="header-navigation" data-open={open}>
        {install}
        <nav className="main-nav" aria-label="Main navigation">
          <a href="/" aria-current={!publicResults && (pathname.startsWith('/c/') || pathname === '/') ? 'page' : undefined}>Give opinions</a>
          <a href="/create" aria-current={pathname === '/create' ? 'page' : undefined}>{!session.participation?.unlocked && <LockSimple className="nav-lock" size={14} aria-hidden="true"/>}Get opinions</a>
          <a href="/your-comparisons" aria-current={path.startsWith('/your-comparisons') ? 'page' : undefined}>Your results</a>
          {session.isAdmin && <a href="/admin" aria-current={pathname==='/admin'?'page':undefined}>Admin</a>}
        </nav>
        <nav aria-label="Account">
          {session.user ? <div className="account-nav-group" data-current={pathname === '/account'}>
            <AccountOpinions value={session.participation} path={path} navigationOpen={open} />
            <a className="nav-button account-nav" href="/account" aria-current={pathname === "/account" ? "page" : undefined}>Your account</a>
          </div> : allowSignIn ? <button className="nav-button" onClick={onSignIn}>Sign In</button> : null}
        </nav>
        </div>
      </header>
  );
}
// Shared unchanged site footer, also used by isolated local interaction reviews.
export function AppFooter({ onShare, pathname }: { onShare: () => void; pathname: string }) {
  return <footer className="site-footer">
    <div className="postscript-invitation">
      <span className="postscript-mark" aria-hidden="true"><img src="/contact/postscript.png" alt="" width="1484" height="1060" /></span>
      <div className="postscript-copy"><p>Know someone with strong opinions?</p><button className="postscript-share" onClick={onShare}>Invite them</button></div>
    </div>
    <div className="postscript-contact"><p>A question for the human behind this?</p><a href="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>Contact us</a></div>
  </footer>;
}
function MailPage() {
  const email = new URLSearchParams(location.search).get("email") || "";
  const [mail, setMail] = useState<{ kind: string; body: string } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ kind: string; body: string } | null>(
      `/api/mail?email=${encodeURIComponent(email)}`,
    )
      .then(setMail)
      .catch((e) => setError(e.message));
  }, [email]);
  return (
    <>
      <header className="header">
        <Brand />
      </header>
      <main className="standalone">
        <div className="mail-symbol">
          <EnvelopeSimple size={34} />
        </div>
        <h1>Your OneChange email</h1>
        <p>
          {mail?.kind === "notice" ? "Account update" : `Your ${mail?.kind === "code" ? "code" : "sign-in link"}`} for{" "}
          <strong>{email}</strong>
        </p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {mail ? (
          mail.kind === "notice" ? <p className="email-success">{mail.body}</p> : mail.kind === "code" ? (
            <>
              <div className="mail-code">{mail.body}</div>
              <p className="muted">
                Enter this code in the window where you started.
              </p>
            </>
          ) : (
            <a className="primary" href={mail.body}>
              Sign in to OneChange
            </a>
          )
        ) : (
          !error && (
            <p>
              No message yet.{" "}
              <button className="text-button" onClick={() => location.reload()}>
                Check again
              </button>
            </p>
          )
        )}
        {mail?.kind !== "notice" && <p className="small muted">
          This {mail?.kind === "code" ? "code" : "link"} expires in 10 minutes.
        </p>}
      </main>
    </>
  );
}
export function SignIn({ onDone, initialError = "", choices = [], continueVoting = false }: { onDone: (session: Session) => void | Promise<void>; initialError?: string; choices?: GuestChoice[]; continueVoting?: boolean }) {
  const humanCheck=useHumanCheck('signin');
  const [email, setEmail] = useState(""),
    [mode, setMode] = useState<"link" | "code">(() => standalone() ? "code" : "link"),
    [sent, setSent] = useState(false),
    [code, setCode] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(initialError),
    [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (!cooldown) return;
    const id = setTimeout(() => setCooldown((v) => v - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);
  const check = useCallback(async () => {
    const account = await api<Session>("/api/session");
    if (account.user) await onDone(account);
    return !!account.user;
  }, [onDone]);
  useEffect(() => {
    const focus = () => {
      check().catch(() => {});
    };
    window.addEventListener("focus", focus);
    return () => window.removeEventListener("focus", focus);
  }, [check]);
  async function send(event?: FormEvent) {
    event?.preventDefault();
    setBusy(true);
    setError("");
    try {
      let token: string | null = null;
      if (choices.length) token = (await api<{token:string}>("/api/onboarding/choice", {email,choices})).token;
      const destination = continueVoting ? `/c/${choices.at(-1)!.id}` : location.pathname + location.search;
      const callbackURL = token ? `${destination}#continue=${encodeURIComponent(token)}` : location.pathname + location.search;
      const humanToken=await humanCheck.getToken();
      await api(
        mode === "link"
          ? "/api/auth/sign-in/magic-link"
          : "/api/auth/email-otp/send-verification-otp",
        mode === "link"
          ? { email, callbackURL, errorCallbackURL: callbackURL }
          : { email, type: "sign-in" },
        'POST', humanToken,
      );
      signInSent(mode);
      saveContinuation(token);
      setSent(true);
      setCooldown(60);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function verify(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/sign-in/email-otp", { email, otp: code });
      await check();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p className="dialog-copy">
        {sent ? (
          <>
            Check your email for a {mode === "code" ? "code" : "sign-in link"}: {" "}
            <strong>{email}</strong>.
          </>
        ) : (
          continueVoting ? "Save your opinions and keep going. Every vote brings you closer to posting a change of your own." : "Give opinions, post a change, and keep your results. No password needed."
        )}
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {humanCheck.element}
      {!sent ? (
        <form onSubmit={send}>
          <label className="field">
            Email address
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </label>
          <button className="primary full" disabled={busy}>
            <EnvelopeSimple size={20} />
            {busy
              ? humanCheck.waiting ? "Checking…" : "Sending…"
              : mode === "link"
                ? "Email me a sign-in link"
                : "Send me an email code"}
          </button>
          <button
            type="button"
            className="text-button full"
            disabled={busy}
            onClick={() => setMode(mode === "link" ? "code" : "link")}
          >
            {mode === "link"
              ? "Use a code instead"
              : "Use a link instead"}
          </button>
        </form>
      ) : (
        <>
          {localVotingControls && <a
            className="mail-open"
            href={`/mail?email=${encodeURIComponent(email)}`}
            target="_blank"
            rel="noreferrer"
          >
            Open email <ArrowUpRight size={18} />
          </a>}
          {mode === "code" ? (
            <form onSubmit={verify}>
              <label className="field">
                Six-digit code
                <input
                  className="code-input"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  required
                  autoFocus
                />
              </label>
              <button
                className="primary full"
                disabled={busy || code.length !== 6}
              >
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>
          ) : null}
          {mode === "link" && <button className="text-button full" disabled={busy} onClick={() => { setMode("code"); setSent(false); setCode(""); setError(""); }}>Use an email code instead</button>}
          <div className="inline-actions">
            <button
              className="text-button"
              disabled={cooldown > 0 || busy}
              onClick={() => send()}
            >
              {cooldown ? `Send again in ${cooldown}s` : "Send again"}
            </button>
            <button
              className="text-button"
              disabled={busy}
              onClick={() => {
                setSent(false);
                setCode("");
                setError("");
              }}
            >
              Use a different email
            </button>
          </div>
        </>
      )}
    </>
  );
}
function ProfileForm({
  initial,
  onDone,
  account = false,
}: {
  initial: Profile | null;
  onDone: () => void | Promise<void>;
  account?: boolean;
}) {
  const [value, setValue] = useState<Profile>(
      initial || { gender: "", ageRange: "", changeIntent: "" },
    ),
    [saved, setSaved] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      await api("/api/profile", value, "PUT");
      await onDone();
      if (account) setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} className={account ? "profile-form account-profile-form" : "profile-form"} onChange={() => setSaved(false)}>
      <p className="dialog-copy">
        Tell us a little about yourself. Your email is never shared.
      </p>
      <label className="field">
        Gender
        <select
          disabled={busy}
          required
          value={value.gender}
          onChange={(e) => setValue({ ...value, gender: e.target.value })}
        >
          <option value="" disabled>
            Choose an answer
          </option>
          {[
            "Man",
            "Woman",
            "Non-binary",
            "Another identity",
            "Prefer not to say",
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <CaretDown className="profile-select-chevron" size={16} weight="bold" aria-hidden="true" />
      </label>
      <label className="field">
        Age range
        <select
          disabled={busy}
          required
          value={value.ageRange}
          onChange={(e) => setValue({ ...value, ageRange: e.target.value })}
        >
          <option value="" disabled>
            Choose an answer
          </option>
          {[
            "Under 18",
            "18–24",
            "25–34",
            "35–44",
            "45–54",
            "55–64",
            "65+",
            "Prefer not to say",
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <CaretDown className="profile-select-chevron" size={16} weight="bold" aria-hidden="true" />
      </label>
      <label className="field">
        Are you considering a change of your own?
        <select
          disabled={busy}
          required
          value={value.changeIntent ?? ""}
          onChange={(e) => setValue({ ...value, changeIntent: e.target.value })}
        >
          <option value="" disabled>
            Choose an answer
          </option>
          {changeIntents.map((v) => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
        <CaretDown className="profile-select-chevron" size={16} weight="bold" aria-hidden="true" />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className={account ? "account-profile-actions" : undefined}>
        {account && <p className="account-profile-status" role="status">{saved ? "Your answers are saved." : ""}</p>}
        <button className={account ? "account-outline-button" : "primary full"} disabled={busy}>
          {busy ? "Saving…" : account || initial ? "Save answers" : "Save & continue"}
        </button>
      </div>
    </form>
  );
}
function ComparisonScene({ item, activeReaction, results, pending, sceneRef, disabled, repeat, onVote }: {
  item: Comparison; activeReaction: VoteReaction | null;
  results: boolean; pending: boolean; sceneRef: Ref<HTMLDivElement>;
  disabled: boolean; repeat: boolean; onVote: (rating: number) => void;
}) {
  return <div className={`comparison-scene${pending ? ' comparison-scene-pending' : ''}`} ref={sceneRef}
    data-comparison-id={item.id} aria-hidden={pending || undefined} inert={pending || undefined}>
    <section className="intro" aria-labelledby={pending ? "pending-page-title" : "page-title"}>
      <h1 id={pending ? "pending-page-title" : "page-title"} tabIndex={-1}>{item.description}</h1>
      {item.context && <p className="comparison-context">{item.context}</p>}
    </section>
    <PreferenceVoting item={item} showResults={results} disabled={disabled || pending} repeat={repeat} animateSelection inviteVote reaction={activeReaction} onVote={onVote} />
  </div>;
}

const nextFillMs = 2000;

function VotingApp() {
  const [guest, setGuest] = useState<GuestChoice[]>(guestChoices);
  const guestRef = useRef(guest);
  function keepGuest(choices: GuestChoice[]) { guestRef.current=choices; setGuest(choices); saveGuest(choices); }
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === guestKey || event.key === legacyGuestKey || event.key === null) {
        const choices=guestChoices(); guestRef.current=choices; setGuest(choices);
      }
    };
    window.addEventListener("storage",sync);
    return () => window.removeEventListener("storage",sync);
  }, []);
  const [turnComplete, setTurnComplete] = useState(completedTurn);
  const resuming = useRef(false);
  const profileNext = useRef(false);
  function finishGuestTurn() { rememberTurn(); setTurnComplete(true); }
  function clearGuest() { keepGuest([]); }
  const [path, setPath] = useState(location.pathname + location.search);
  const pathname = path.split("?")[0];
  const votingRoute = pathname === "/" || pathname === "/welcome" || pathname.startsWith("/c/");
  const [authNotice, setAuthNotice] = useState("");
  const [feedBusy,setFeedBusy]=useState(false);
  const resumeRequest = useRef<AbortController | null>(null);
  const feedRequest = useRef<AbortController | null>(null);
  const photoTransition = useComparisonTransition();
  const preloadRequest = useRef<AbortController | null>(null);
  const [preparedFeed, setPreparedFeed] = useState<Comparison[] | 'failed' | null>(null);
  const cancelPreload = useCallback(() => {
    if (!preloadRequest.current) return;
    preloadRequest.current.abort();
    preloadRequest.current = null;
    setPreparedFeed(null);
    photoTransition.cancel();
  }, [photoTransition.cancel]);
  const cancelFeed = useCallback(() => {
    cancelPreload();
    resumeRequest.current?.abort();
    feedRequest.current?.abort();
    feedRequest.current = null;
    setFeedBusy(false);
    photoTransition.cancel();
  }, [cancelPreload, photoTransition.cancel]);
  useEffect(() => () => { resumeRequest.current?.abort(); feedRequest.current?.abort(); }, []);
  const seen=useRef<string[]>([]), recent=useRef<string[]>([]), firstFeedId=useRef<string|null>(null);
  const [closeCandidate,setCloseCandidate]=useState<Comparison|null>(null),[closing,setClosing]=useState(false),[closeError,setCloseError]=useState(''),[resultsVersion,setResultsVersion]=useState(0),[closedNotice,setClosedNotice]=useState(false);
  const closedNoticeRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(closedNotice)closedNoticeRef.current?.focus();},[closedNotice,resultsVersion]);
  const [unavailableId,setUnavailableId]=useState<string|null>(null);
  const [resultShare, setResultShare] = useState<{item: Comparison; purpose: SharePurpose} | null>(null);
  function openShare(item: Comparison, purpose: SharePurpose) {
    setResultShare({item, purpose});
    setModal('share');
  }
  const privateResults = pathname.match(/^\/your-comparisons\/([^/?]+)$/)?.[1];
  const publicResults = path.startsWith("/c/") && new URLSearchParams(path.split("?")[1]).get("view") === "results";
  const routeRef = useRef(path), dirtyDraft = useRef(false);
  const [createVisit, setCreateVisit] = useState(0);
  const draftChanged = useCallback((dirty: boolean) => { dirtyDraft.current = dirty; }, []);
  function canLeaveDraft() {
    return !dirtyDraft.current || window.confirm("Leave this change? Your photos and edits haven’t been saved.");
  }
  function localLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest('a');
    if (!link || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !(/^\/c\/[^/]+$/.test(url.pathname) || /^\/your-comparisons\/[^/]+$/.test(url.pathname) || ['/', '/welcome', '/contact', '/create', '/your-comparisons', '/account', '/admin'].includes(url.pathname))) return;
    event.preventDefault();
    if (url.pathname === "/" && showHomepage) { enterVoting(); return; }
    if(url.pathname==="/create" && !session.participation?.unlocked && !showHomepage) {rememberIntroduction();setModal("unlock");return;}
    if (url.pathname + url.search !== routeRef.current) goPage(url.pathname + url.search);
    else {
      if (url.pathname === "/create" && canLeaveDraft()) setCreateVisit(value => value + 1);
      setModal(null);
    }
  }
  const [items, setItems] = useState<Comparison[]>([]),
    [currentId, setCurrentId] = useState<string | null>(requestedId),
    [session, setSession] = useState<Session>({ user: null, profile: null }),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [modal, setModal] = useState<ModalName>(null),
    [pending, setPending] = useState<Pending | null>(savedChoice),
    [busy, setBusy] = useState(false),
    [reason, setReason] = useState(""),
    [reported, setReported] = useState(false),
    [finished, setFinished] = useState(false),
    [repeatVoting, setRepeatVoting] = useState(
      () =>
        localVotingControls &&
        localStorage.getItem("one-change-repeat-voting") === "on",
    ),
    [soundEnabled, setSoundEnabled] = useState(
      () => localStorage.getItem("one-change-sound") === "on",
    ),
    [optimisticVote, setOptimisticVote] = useState<Pending | null>(null),
    [previewVote, setPreviewVote] = useState<Pending | null>(null),
    [reaction, setReaction] = useState<VoteReaction | null>(
      null,
    );
  const [readyCreator, setCreator] = useState<typeof import('./create/CreateChange').CreateChange>();
  const CreateChange = readyCreator ?? LazyCreator;
  const updateResultsProgress = useCallback((participation: Participation) => {
    setSession(old => old.user ? {...old, participation} : old);
  }, []);
  const [visitedResults, setVisitedResults] = useState(false);
  useEffect(() => {
    if (!session.user) setVisitedResults(false);
    else if (pathname === '/your-comparisons') setVisitedResults(true);
  }, [session.user, pathname]);
  const library = useMemo(comparisonLibrary, [session.user?.id, resultsVersion]);
  useEffect(() => {
    if (!session.user || !session.participation?.unlocked) return;
    // Use the resolved component on the first click, avoiding a Suspense
    // fallback even when the browser has already fetched the creator chunk.
    void loadCreator().then(module => {
      if (routeRef.current.split('?')[0] !== '/create') setCreator(() => module.default);
    }).catch(() => {});
    void library.load().catch(() => {});
  }, [library, session.participation?.unlocked]);
  const voteCheck=useHumanCheck('vote',!!session.user && votingRoute && pathname!='/welcome' && !publicResults && !repeatVoting
    && (loading || items.some(value=>value.id===currentId && value.myVote===null && !value.isOwner)));
  useEffect(()=>()=>voteCheck.cancel(),[path,voteCheck.cancel]);
  useEffect(()=>{if(session.user && votingRoute)voteCheck.prepare();},[currentId,session.user?.id,votingRoute,voteCheck.prepare]);
  const installation = useInstall(() => setModal("install"), dirtyDraft);
  const [introduced, setIntroduced] = useState(hasSeenIntroduction);
  const rememberIntroduction = useCallback(() => {
    setIntroduced(true);
    saveIntroductionSeen();
  }, []);
  useEffect(() => {
    const update = (event: StorageEvent) => {
      if (event.key === introductionKey || event.key === null) setIntroduced(hasSeenIntroduction());
    };
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, []);
  const showIntro = !introduced && !standalone();
  const showHomepage = pathname === '/welcome' || (pathname === '/' && showIntro && !session.user && !pending && !authNotice);
  const returnTo = new URLSearchParams(path.split('?')[1]).get('returnTo') || '';
  const homeReturn = comparisonReturnPath(returnTo);
  const focusSavedVote = useRef(false);
  const nextLookButton = useRef<HTMLButtonElement>(null);
  const audioContext = useRef<AudioContext | null>(null),
    stopVoteSound = useRef<(() => void) | undefined>(undefined),
    soundPreference = useRef(soundEnabled),
    lastSoundAt = useRef(0);
  function prepareSound() {
    if (!soundPreference.current || typeof window.AudioContext !== "function")
      return null;
    try {
      if (!audioContext.current || audioContext.current.state === "closed")
        audioContext.current = new AudioContext();
      if (audioContext.current.state === "suspended")
        void audioContext.current.resume().catch(() => {});
      return audioContext.current;
    } catch {
      return null;
    }
  }
  function playSound(kind: FeedbackSound, rating = 0) {
    const context = prepareSound();
    const now = performance.now();
    if (!context || now - lastSoundAt.current < 100) return;
    lastSoundAt.current = now;
    try {
      stopVoteSound.current?.();
      const stop = playFeedbackSound(context, kind, rating);
      stopVoteSound.current = kind === 'vote' ? stop : undefined;
    } catch {
      /* Audio never blocks a vote. */
    }
  }
  function toggleSound() {
    const enabled = !soundPreference.current;
    soundPreference.current = enabled;
    setSoundEnabled(enabled);
    localStorage.setItem("one-change-sound", enabled ? "on" : "off");
    if (enabled) playSound("ready");
    else {
      void audioContext.current?.close().catch(() => {});
      audioContext.current = null;
    }
  }
  useEffect(() => {
    const onVisibility = () => { if (document.hidden) stopVoteSound.current?.(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      void audioContext.current?.close().catch(() => {});
      audioContext.current = null;
    };
  }, []);
  const motionSequence = useRef(0),
    navigationVersion = useRef(0);
  const storedItem = items.find((i) => i.id === currentId && i.status!=="retired");
  const isUnavailable = currentId !== null && unavailableId === currentId;
  const previewRating =
    previewVote?.id === currentId ? previewVote.rating : null;
  const guestPick = guest.find(choice=>choice.id===currentId);
  const transientRating = repeatVoting ? previewRating
    : optimisticVote?.id === currentId ? optimisticVote.rating
    : (!session.user || continuation()) && guestPick ? guestPick.rating : undefined;
  const item = storedItem && transientRating !== undefined ? {
    ...storedItem, myVote: transientRating,
    counts: storedItem.counts.map((count, index) => count
      - (storedItem.myVote === index - 1 ? 1 : 0) + (transientRating === index - 1 ? 1 : 0)),
    total: storedItem.total - (storedItem.myVote !== null ? 1 : 0) + (transientRating !== null ? 1 : 0),
  } : storedItem;
  useEffect(() => {
    if (pathname === '/contact') document.title = 'Contact Lance — OneChange';
    else if (pathname.startsWith('/c/') && storedItem) document.title = `${storedItem.description} — OneChange`;
    else document.title = 'OneChange — A new look. A big decision.';
  }, [showHomepage, pathname, storedItem?.description]);
  const results = item && (item.myVote !== null || (!repeatVoting && item.isOwner));
  useEffect(() => {
    if (loading) return;
    if (session.user) signedInAnalytics(session.user.id,session.user.createdAt);
    else analyticsUser(null);
    if (pathname === '/admin' || privateResults || publicResults) return;
    const screen = showHomepage ? 'home' : pathname === '/create' ? (session.participation?.unlocked ? 'upload' : 'upload_locked')
      : pathname === '/your-comparisons' ? 'your_results' : pathname === '/account' ? 'account' : pathname === '/contact' ? 'contact'
      : finished ? 'feed_empty' : isUnavailable ? 'change_unavailable'
      : item && currentId ? 'voting' : null;
    if (screen) pageview(screen, { signed_in: !!session.user, ...(screen === 'voting' && item ? { comparison_id: item.id } : {}) });
  }, [loading, path, showHomepage, finished, isUnavailable, item?.id, session.user?.id, session.participation?.unlocked]);
  const trackedModal = useRef<ModalName>(null);
  useEffect(() => {
    if (modal === 'auth' && trackedModal.current !== modal) track('sign_in_viewed', {guest_vote_count:guest.length});
    if (modal === 'profile' && trackedModal.current !== modal) track('profile_viewed', {votes_given:session.participation?.votesGiven ?? 0});
    trackedModal.current = modal;
  }, [modal,guest.length,session.participation?.votesGiven]);
  const activeReaction = reaction?.id === item?.id ? reaction : null;
  const milestoneReady = !loading && !showHomepage && !modal && !busy && !feedBusy && !repeatVoting && !pending && !closedNotice && !isUnavailable
    && (pathname === '/' || pathname.startsWith('/c/') || pathname.startsWith('/your-comparisons'));
  const { notice: milestoneNotice, dismiss: dismissMilestone } = useMilestone(session.user?.id, milestoneReady,
    `${path}:${session.participation?.votesGiven}:${session.participation?.activeLook?.feedLimit}:${resultsVersion}`);
  useEffect(() => {
    if (!milestoneNotice) return;
    setSession(old => ({...old,participation:milestoneNotice.participation}));
    if (milestoneNotice.milestone.kind === 'complete') setResultsVersion(value => value + 1);
  }, [milestoneNotice]);
  const timingId = !loading && votingRoute && !showHomepage && !publicResults && !feedBusy && !repeatVoting
    && !results && !isUnavailable ? item?.id : undefined;
  const takeResponseTime = useVoteTiming(photoTransition.scene, timingId, !!(modal || installation.prompting || busy || (milestoneReady && milestoneNotice)));
  function clearReaction() {
    stopVoteSound.current?.();
    focusSavedVote.current = false;
    setReaction(null);
    setPreviewVote(null);
    setOptimisticVote(null);
  }
  function toggleRepeatVoting() {
    const enabled = !repeatVoting;
    setRepeatVoting(enabled);
    localStorage.setItem("one-change-repeat-voting", enabled ? "on" : "off");
    clearReaction();
  }
  const keepPending = useCallback((choice: Pending | null) => {
    setPending(choice);
    if (choice)
      sessionStorage.setItem("one-change-choice", JSON.stringify(choice));
    else sessionStorage.removeItem("one-change-choice");
  }, []);
  const refresh = useCallback(async () => {
    const directId=routeRef.current.match(/^\/c\/([^/?]+)/)?.[1];
    const query=new URLSearchParams({seen:guestRef.current.map(choice=>choice.id).join(",")});
    if(localVotingControls && localStorage.getItem("one-change-repeat-voting") === "on") query.set("preview","1");
    const [comparisons, account, direct] = await Promise.all([
      api<Comparison[]>(`/api/feed?${query}`), api<Session>("/api/session"),
      directId?api<Comparison>(`/api/comparisons/${directId}`).catch(()=>null):null,
    ]);
    firstFeedId.current=comparisons[0]?.id ?? null;
    if (account.user) signedInAnalytics(account.user.id,account.user.createdAt);
    else analyticsUser(null);
    setItems(direct?[direct,...comparisons.filter(c=>c.id!==direct.id)]:comparisons);
    setSession(account);
    if(!directId && routeRef.current.split('?')[0]==='/') setFinished(comparisons.length===0);
    return account;
  }, []);
  useEffect(()=>{
    if(!currentId || storedItem || loading || unavailableId===currentId) return;
    let active=true;
    api<Comparison>(`/api/comparisons/${currentId}`).then(value=>{if(active)setItems(list=>[...list.filter(c=>c.id!==value.id),value]);}).catch(e=>{if(active){if(e instanceof RequestError && e.status===404){setUnavailableId(currentId);setError('');}else setError(e.message);}});
    return ()=>{active=false;};
  },[currentId,storedItem,loading,unavailableId]);
  useEffect(()=>{
    if(!currentId || !storedItem || publicResults) return;
    seen.current=[...seen.current.filter(id=>id!==currentId),currentId].slice(-200);
    recent.current=[...recent.current.filter(id=>id!==currentId),currentId].slice(-3);
  },[currentId,storedItem?.id,publicResults]);
  useEffect(() => {
    let active = true;
    const query = new URLSearchParams(location.search);
    const signInError = query.get("error");
    if (signInError) {
      query.delete("error");
      query.delete("error_description");
      const cleanPath = location.pathname + (query.size ? `?${query}` : "");
      history.replaceState(null, "", cleanPath);
      routeRef.current = cleanPath;
      setPath(cleanPath);
      setAuthNotice(signInError === "INVALID_TOKEN"
        ? "That sign-in link no longer works. Request a fresh link or use an email code."
        : "We couldn’t sign you in. Please try a new link or an email code.");
      setModal("auth");
    }
    refresh()
      .then(async (account) => {
        if (active && !signInError && account.user && continuation()) await signedIn(account);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    const back = () => {
      if (!canLeaveDraft()) { history.pushState(null, "", routeRef.current); return; }
      routeRef.current = location.pathname + location.search;
      setPath(location.pathname + location.search);
      setModal(null);
      setResultShare(null);
      navigationVersion.current++;
      cancelFeed();
      clearReaction();
      setCurrentId(requestedId());
      setFinished(location.pathname === '/' && !firstFeedId.current);
    };
    window.addEventListener("popstate", back);
    return () => {
      active = false;
      window.removeEventListener("popstate", back);
    };
  }, [refresh, cancelFeed]);
  useEffect(() => {
    if (!loading && !showHomepage && !feedBusy && !currentId && firstFeedId.current && items.some(c=>c.id===firstFeedId.current) && location.pathname === "/") {
      setCurrentId(firstFeedId.current);
      const nextPath = `/c/${firstFeedId.current}`;
      history.replaceState(null, "", nextPath);
      routeRef.current = nextPath;
      setPath(nextPath);
    }
  }, [currentId, items, path, loading, showHomepage, feedBusy]);
  async function signedIn(account: Session) {
    if(resuming.current)return;
    resuming.current=true;
    setBusy(true);
    const startedAt=navigationVersion.current;
    if (account.user) signedInAnalytics(account.user.id,account.user.createdAt);
    rememberIntroduction(); finishGuestTurn(); setSession(account); setAuthNotice("");
    let token=continuation();
    try {
      if(!token && guestRef.current.length && account.user) {
        token=(await api<{token:string}>("/api/onboarding/choice",{email:account.user.email,choices:guestRef.current})).token;
        saveContinuation(token);
      }
      if(token) {
        setModal(null);
        const humanToken=await voteCheck.getToken();
        if(navigationVersion.current!==startedAt)return;
        const result=await api<{outcomes:{id:string;outcome:string}[];participation:Participation}>("/api/onboarding/claim",{token},'POST',humanToken);
        voteCheck.prepare();
        if(navigationVersion.current!==startedAt)return;
        for (const saved of result.outcomes.filter(value=>value.outcome==='saved')) track('opinion_saved', { source:'guest_claim', comparison_id:saved.id, $insert_id:`vote:${account.user!.id}:${saved.id}` });
        setSession({...account,participation:result.participation});
        if(result.outcomes.some(value=>value.outcome==='profile_required')) {
          await refresh(); profileNext.current=true; setModal('profile'); return;
        }
        clearContinuation(); clearGuest(); keepPending(null); setModal(null);
        if(!routeRef.current.startsWith('/c/')) await refresh();
        else if(!hasCompleteProfile(account.profile) && result.participation.votesGiven>=profileVoteLimit) {
          await refresh(); profileNext.current=true; setModal('profile');
        } else await loadNext();
        if(result.outcomes.some(value=>value.outcome==='unavailable' || value.outcome==='own')) setError('Only opinions on other people’s open changes could be saved. Your progress is up to date.');
      } else { setModal(null); clearGuest(); keepPending(null); await refresh(); }
    } catch(e) {
      if(e instanceof RequestError && e.status===428) { profileNext.current=true;setModal('profile'); }
      else if(e instanceof RequestError && e.status===400) {
        clearContinuation();clearGuest();keepPending(null);setModal(null);await refresh();setError(e.message);
      } else { setModal(null);setError((e as Error).message); }
    } finally {resuming.current=false;setBusy(false);}
  }
  function close() {
    if(closing)return;
    setCloseCandidate(null);setCloseError("");
    setAuthNotice("");
    setModal(null);
    setResultShare(null);
    setError("");
    keepPending(null);
  }
  function askCloseLook(value:Comparison) {setCloseCandidate(value);setCloseError('');setModal('close-look');}
  async function confirmCloseLook() {
    if(!closeCandidate || closing)return;
    const id=closeCandidate.id;
    setClosing(true);setCloseError('');
    try {
      const result=await api<{comparison:Comparison;participation:Participation}>(`/api/comparisons/${id}/close`,{});
      setItems(list=>list.map(value=>value.id===id?result.comparison:value));
      setSession(old=>({...old,participation:result.participation}));
      setResultsVersion(value=>value+1);setClosedNotice(true);
      setModal(null);setCloseCandidate(null);
    } catch(e){setCloseError((e as Error).message);}finally{setClosing(false);}
  }
  function navigate(id: string) { goPage(`/c/${id}`); }
  function goPage(destination: string, fromFeed = false) {
    if (!canLeaveDraft()) return;
    if (destination.split('?')[0] !== '/welcome') rememberIntroduction();
    const returning = destination.split("?")[0] === "/";
    if (returning && !resumePair) { void loadNext(); return; }
    const nextPath = returning ? '/c/' + resumePair!.id : destination;
    if (returning && pathname === nextPath && !publicResults) {
      setModal(null);
      return;
    }
    if (!fromFeed) cancelFeed();
    navigationVersion.current++;
    setUnavailableId(null);setClosedNotice(false);
    clearReaction();
    setCurrentId(nextPath.match(/^\/c\/([^/?]+)/)?.[1] ?? null);
    history.pushState(null, "", nextPath);
    routeRef.current = nextPath;
    setPath(nextPath);
    if (returning) void checkResumedPair(resumePair!.id);
    setModal(null);
    setResultShare(null);
    setError("");
    setFinished(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  // Recheck the exact pair. A valid pair can rank outside the first 20.
  async function checkResumedPair(id: string) {
    const request = new AbortController();
    resumeRequest.current = request;
    let fresh: Comparison | undefined;
    try {
      const response = await fetch('/api/comparisons/' + id, { signal: request.signal });
      if (response.status !== 404) fresh = await readResponse<Comparison>(response);
    } catch { return; } // A transient failure is no reason to skip the pair.
    if (request.signal.aborted || guestRef.current.some(choice => choice.id === id)) return;
    if (fresh && canResume(fresh, guestRef.current)) {
      setItems(list => list.map(pair => pair.id === id ? fresh : pair));
    } else {
      setItems(list => list.filter(pair => pair.id !== id));
      setUnavailableId(id);
      void loadNext();
    }
  }
  const fetchFeed = useCallback((signal: AbortSignal, restart = false) => {
    const query = feedQuery(guestRef.current, recent.current, localVotingControls && repeatVoting && !restart ? seen.current : undefined);
    return fetch(`/api/feed?${query}`, { credentials: 'same-origin', signal }).then(readResponse<Comparison[]>);
  }, [repeatVoting]);

  // A new choice starts the reveal. Returning to saved results never starts a timer.
  const selection = results ? activeReaction?.sequence : undefined;
  const [revealed, setRevealed] = useState<number>();
  useEffect(() => {
    if (!selection) return;
    const timer = window.setTimeout(() => setRevealed(selection), nextFillMs);
    return () => window.clearTimeout(timer);
  }, [selection]);
  const needsSignIn = !session.user && guest.length >= guestVoteLimit;
  const needsProfile = !!session.user && !hasCompleteProfile(session.profile)
    && (session.participation?.votesGiven ?? 0) >= profileVoteLimit;
  const needsClaim = !!session.user && !!(continuation() || guest.length);
  const preloadId = selection && !busy && !feedBusy && !error && !needsSignIn && !needsProfile && !needsClaim
    ? currentId : null;
  const filling = !!selection && !feedBusy && (selection !== revealed || busy || (!!preloadId && !preparedFeed));

  useEffect(() => {
    if (!results || !focusSavedVote.current || nextLookButton.current?.disabled) return;
    focusSavedVote.current = false;
    if (document.activeElement === document.body) nextLookButton.current?.focus({ preventScroll: true });
  }, [results, filling, busy]);

  // A suspended tab may have missed changes to feed eligibility.
  const [refreshPreload, setRefreshPreload] = useState(0);
  // Decode one pair in its final, inert scene. A replay restarts the reveal
  // but reuses this work. Only a deliberate click may promote that scene.
  useEffect(() => {
    if (!preloadId) return;
    const request = new AbortController();
    preloadRequest.current = request;
    const timeout = window.setTimeout(() => request.abort(), 15000);
    async function prepareNext() {
      try {
        const feed = await fetchFeed(request.signal);
        if (preloadRequest.current !== request) return;
        if (feed[0]) await photoTransition.prepare(feed[0], request.signal);
        if (preloadRequest.current === request) setPreparedFeed(feed);
      } catch {
        if (preloadRequest.current === request) {
          photoTransition.cancel();
          setPreparedFeed('failed');
        }
      } finally { window.clearTimeout(timeout); }
    }
    const started = Date.now();
    function resume() {
      if (!document.hidden && Date.now() - started > 60_000) setRefreshPreload(value => value + 1);
    }
    document.addEventListener('visibilitychange', resume);
    void prepareNext();
    return () => {
      document.removeEventListener('visibilitychange', resume);
      window.clearTimeout(timeout);
      if (preloadRequest.current === request) cancelPreload();
    };
  }, [preloadId, refreshPreload, guest, session.user?.id, fetchFeed, photoTransition.prepare, photoTransition.cancel, cancelPreload]);

  async function loadNext(restart=false, prepared?: Comparison[]) {
    if (feedRequest.current || busy) return;
    if (prepared) {
      // Transfer the mounted photos to transitionTo before the effect cleans up.
      preloadRequest.current = null;
      setPreparedFeed(null);
    } else cancelPreload();
    const request = new AbortController();
    feedRequest.current = request;
    const startedAt = navigationVersion.current;
    const timeout = window.setTimeout(() => request.abort('timeout'), 15000);
    setFeedBusy(true);setError('');
    try {
      const feed = prepared ?? await fetchFeed(request.signal, restart);
      if (navigationVersion.current !== startedAt || request.signal.aborted) return;
      if (feed[0]) {
        if (!prepared) await photoTransition.prepare(feed[0], request.signal);
        if (navigationVersion.current !== startedAt || request.signal.aborted) return;
        await photoTransition.transitionTo(() => {
          window.clearTimeout(timeout);
          if(restart) seen.current=[];
          firstFeedId.current=feed[0].id;
          setItems(list=>[...list.filter(c=>!feed.some(f=>f.id===c.id)),...feed]);
          goPage(`/c/${feed[0].id}`, true);
        }, request.signal);
      } else {
        if(restart) seen.current=[];
        firstFeedId.current=null;
        navigationVersion.current++;
        setCurrentId(null);setUnavailableId(null);setClosedNotice(false);
        if (location.pathname + location.search !== '/') history.pushState(null, '', '/');
        routeRef.current='/';setPath('/');
        setModal(null);setResultShare(null);setFinished(true);clearReaction();
        window.scrollTo({top:0,behavior:'instant'});
      }
    } catch(e) {
      if (navigationVersion.current === startedAt && (!request.signal.aborted || request.signal.reason === 'timeout')) {
        setError(request.signal.reason === 'timeout' ? 'The next change is taking too long to load. Please try again.' : (e as Error).message);
      }
    } finally {
      window.clearTimeout(timeout);
      request.abort();
      if (feedRequest.current === request) { photoTransition.cancel(); feedRequest.current = null; setFeedBusy(false); }
    }
  }
  function enterVoting() {
    track('homepage_started');
    rememberIntroduction();
    if (homeReturn) { goPage(homeReturn); return; }
    if (resumePair) goPage('/');
    else void loadNext(true);
  }
  function dismissIntroduction() {
    rememberIntroduction();
    const heading = document.querySelector<HTMLElement>('main h1');
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }
  function next() {
    if (filling) return;
    rememberIntroduction();
    if(needsClaim) { void signedIn(session);return; }
    if(needsSignIn) { finishGuestTurn();setModal('auth');return; }
    if(needsProfile) {
      profileNext.current=true;setModal('profile');return;
    }
    playSound("next");
    void loadNext(false, preloadId && Array.isArray(preparedFeed) ? preparedFeed : undefined);
  }
  function startRating() {
    rememberIntroduction();
    // Unlock progress needs saved votes; the local preview switch remains available.
    setRepeatVoting(false);localStorage.setItem('one-change-repeat-voting','off');clearReaction();
    setModal(null);void loadNext(true);
  }
  function tryLook() {rememberIntroduction();if(session.participation?.unlocked)goPage('/create');else setModal('unlock');}
  async function vote(rating: number, id = item?.id, account = session) {
    if (!id || busy || feedRequest.current || (!repeatVoting && (items.find(i => i.id === id)?.isOwner
      || items.find(i => i.id === id)?.myVote != null || guestRef.current.some(choice => choice.id === id)))) return;
    resumeRequest.current?.abort();
    // Retrying the same choice after sign-in, a profile prompt or a failed
    // request must not include time spent waiting for that step.
    const responseMs = pending?.id === id
      ? (pending.rating === rating ? pending.responseMs : undefined)
      : takeResponseTime(id);
    rememberIntroduction();
    prepareSound();
    if (!account.user) {
      if(repeatVoting) { setModal('auth');return; }
      // Read storage again for another tab's choices; retain in-memory choices
      // as a fallback for browsers that disallow storage.
      const current=guestChoices().reduce(withGuestChoice,guestRef.current.filter(choice=>choice.expires>Date.now()));
      if(current.length>=guestVoteLimit && !current.some(choice=>choice.id===id)) { keepGuest(current); finishGuestTurn();setModal('auth');return; }
      const choice={id,rating,responseMs,expires:Date.now()+24*60*60_000};
      const choices=withGuestChoice(current,choice);
      keepGuest(choices);clearContinuation();setModal(null);
      track('guest_opinion_selected', { comparison_id:id, guest_vote_count:choices.length });
      focusSavedVote.current=true;
      setReaction({ id, rating, sequence: ++motionSequence.current, thanks: nextVoteThanks() });
      playSound('vote',rating);
      return;
    }
    keepPending({ id, rating, responseMs });
    if (!hasCompleteProfile(account.profile) && (repeatVoting || ((account.participation?.votesGiven ?? 0)>=profileVoteLimit && items.find(i=>i.id===id)?.myVote==null))) {
      profileNext.current=false;setModal("profile");return;
    }
    setBusy(true);
    setError("");
    if (repeatVoting) setPreviewVote({ id, rating });
    else setOptimisticVote({ id, rating });
    setReaction({ id, rating, sequence: ++motionSequence.current, thanks: nextVoteThanks() });
    playSound("vote", rating);
    const startedAt = navigationVersion.current;
    try {
      if (!repeatVoting) {
        const humanToken=await voteCheck.getToken();
        if (navigationVersion.current !== startedAt) return;
        const updated = await api<Comparison & {participation:Participation}>(`/api/comparisons/${id}/vote`, {
          rating, responseMs,
        },'POST',humanToken);
        voteCheck.prepare();
        analyticsUser(account.user.id);
        track('opinion_saved', { comparison_id: id, source: 'voting', $insert_id: `vote:${account.user.id}:${id}` });
        setItems((list) => list.map((i) => (i.id === id ? updated : i)));
        setSession(old=>({...old,participation:updated.participation}));
      }
      // A late response must not animate a different person's comparison.
      if (navigationVersion.current !== startedAt) {
        keepPending(null);
        return;
      }
      if (currentId !== id) navigate(id);
      if (repeatVoting) setPreviewVote({ id, rating });
      focusSavedVote.current = true;
      setModal(null);
      keepPending(null);
    } catch (e) {
      if(e instanceof RequestError && e.status===428) {
        await refresh();profileNext.current=false;setModal('profile');
      } else if(e instanceof RequestError && e.status===404) {
        setItems(list=>list.filter(value=>value.id!==id));
        if(navigationVersion.current===startedAt){setUnavailableId(id);setModal(null);keepPending(null);setError('');}
      } else if(navigationVersion.current===startedAt)setError((e as Error).message);
    } finally {
      setOptimisticVote(null);
      setBusy(false);
    }
  }
  async function profileDone() {
    const account=await refresh();
    track('profile_completed');
    setModal(null);
    if(continuation()) await signedIn(account);
    else if(pending) await vote(pending.rating,pending.id,account);
    else if(profileNext.current) { profileNext.current=false;await loadNext(); }
  }
  async function report(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(`/api/comparisons/${item!.id}/report`, { reason });
      setReported(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function refreshAccount() {
    setSession(await api<Session>("/api/session"));
  }
  async function signOut() {
    voteCheck.cancel();
    await api("/api/auth/sign-out", {});
    analyticsUser(null);
    keepPending(null);clearGuest();clearContinuation();
    setModal(null);
    setSession({ user: null, profile: null });
    await refresh().catch(() => {});
  }
  const checkingVote = busy && voteCheck.interactive;
  const thanks = results && !feedBusy && !checkingVote && activeReaction?.thanks;
  // A guest can sign in to save opinions from the installation guide or Your
  // results. Keep a verification host there too, without duplicating the one
  // beneath an active photo pair or the one on the loading screen.
  const votingScreen = votingRoute && !showHomepage && !publicResults && !finished && !!item;
  const resumeId = votingScreen ? item.id : recent.current.at(-1) ?? firstFeedId.current;
  const resumePair = items.find(pair => pair.id === resumeId && canResume(pair, guest));
  // Keep only the unanswered scene mounted. Activity suspends its effects
  // while away, retaining both decoded images without persistent storage.
  const sceneItem = votingScreen ? item : recent.current.length ? resumePair : undefined;
  return (
    <div className="app-shell" onClick={localLink}>
      <SilkBackdrop />
      <AppHeader path={path} session={session} install={installation.button}
        allowSignIn={turnComplete || pathname==="/admin" || pathname==="/account" || pathname.startsWith("/your-comparisons")} onSignIn={() => setModal("auth")} />
      {!loading && !showHomepage && !privateResults && pathname!=="/contact" && pathname!=="/create" && pathname!=="/admin" && pathname!=="/account" &&
        (pathname !== "/your-comparisons" || !session.participation?.unlocked) &&
        <div className="participation-wrap">{(!!session.participation?.votesGiven || session.participation?.unlocked) && <ParticipationProgress compact value={session.participation ?? null} onCreate={tryLook}/>}</div>}
      {error && (path.startsWith("/your-comparisons") || finished) && <p className="participation-wrap error" role="alert">{error}</p>}
      {!loading && showIntro && !session.user && !pending && !authNotice && pathname.startsWith('/c/') && item && !isUnavailable && <SharedIntroduction path={comparisonReturnPath(path) || pathname} onDismiss={dismissIntroduction}/>}
      {closedNotice && path.startsWith('/your-comparisons') && <div className="close-success" role="status" tabIndex={-1} ref={closedNoticeRef}><CheckCircle size={21} weight="duotone"/><span>Voting is closed. Your photos and results are saved.</span><button className="icon-button" aria-label="Dismiss confirmation" onClick={()=>setClosedNotice(false)}><X size={17}/></button></div>}
      {(!loading || pathname === "/contact") && !votingScreen && voteCheck.element}
      {pathname === "/contact" ? <ContactPage /> : loading ? (
        <main className="standalone">
          <div className="loading-dot" />
          <p className="muted">Loading changes…</p>
          {voteCheck.element}
        </main>
      ) : showHomepage ? (
        <Homepage onVote={enterVoting} returnToChange={!!homeReturn} busy={feedBusy} error={error}/>
      ) : pathname === "/admin" ? (
        <Suspense fallback={<main className="standalone"><p>Loading dashboard…</p></main>}><AdminPage key={session.user?.id || "guest"} signedIn={!!session.user} allowed={!!session.isAdmin} signIn={()=>setModal("auth")} onChanged={()=>{setResultsVersion(value=>value+1);void refresh().catch(()=>{});}}/></Suspense>
      ) : pathname === "/account" ? (
        <AccountPage key={session.user?.id || "guest"} email={session.user?.email ?? null} emailChangeRequiresCurrentVerification={session.emailChangeRequiresCurrentVerification ?? true} signIn={() => setModal("auth")} signOut={signOut} refreshAccount={refreshAccount}>
          <ProfileForm initial={session.profile} onDone={refreshAccount} account />
        </AccountPage>
      ) : pathname === "/create" && !session.participation?.unlocked ? (
        <main className="creator-page unlock-page"><div className="creator-intro"><h1>Give a few opinions. Then get yours.</h1><p>Vote on 10 changes, then post your own. Every opinion counts.</p></div><ParticipationProgress value={session.participation ?? null} onCreate={tryLook}/><button className="primary" onClick={startRating} disabled={feedBusy}>Give opinions</button>{error && <p className="error" role="alert">{error}</p>}</main>
      ) : pathname === "/create" ? (
        <Suspense fallback={<main className="creator-page"><p>Loading your change…</p></main>}><CreateChange key={`${path}:${session.user!.id}:${createVisit}`} userId={session.user!.id} loadLibrary={library.load} onDirtyChange={draftChanged} onCreated={created => {
          dirtyDraft.current = false;
          void api<Session>("/api/session").then(setSession).catch(()=>{});
          setItems(list => [...list.filter(i => i.id !== created.id && !i.isOwner), created]);
          setResultsVersion(value => value + 1);
        }} /></Suspense>
      ) : pathname === "/your-comparisons" ? (
        null
      ) : privateResults || publicResults ? (
        <ResultsPage onCreate={tryLook} closeLook={askCloseLook} key={path + (session.user?.id || 'guest')+resultsVersion} id={privateResults || currentId || ''} ownerView={!!privateResults} signedIn={!!session.user} signIn={() => setModal("auth")} share={openShare} />
      ) : !item && !finished ? (
        <main className="standalone">
          <h1>
            {error && !isUnavailable
              ? "Let’s try that again."
              : "This change isn’t available."}
          </h1>
          <p>{isUnavailable?"It may have been closed or removed. Head back to see what’s available.":error || "Give opinions and help people decide."}</p>
          <button
            className="primary"
            disabled={feedBusy} onClick={() => (error && !isUnavailable ? location.reload() : next())}
          >
            {error && !isUnavailable ? "Try again" : "Give opinions"}
          </button>
        </main>
      ) : finished ? (
        <FeedEmpty participation={session.participation ?? null} hasBrowsed={seen.current.length > 0} busy={feedBusy} onCheck={() => void loadNext(true)} onCreate={tryLook} onResults={() => goPage("/your-comparisons")} onShare={() => setModal("site-share")}/>
      ) : null}
      {!loading && (pathname === '/your-comparisons' || (session.user && visitedResults && library.current)) &&
        <Activity mode={pathname === '/your-comparisons' ? 'visible' : 'hidden'}>
          <YourComparisons librarySource={library} onCreate={tryLook} closeLook={askCloseLook} share={openShare} onProgress={updateResultsProgress} key={JSON.stringify([session.user?.id, resultsVersion])} signedIn={!!session.user} signIn={() => setModal("auth")} />
        </Activity>}
      {sceneItem && !loading && (votingScreen || !votingRoute) && <Activity mode={votingScreen ? 'visible' : 'hidden'}>
        <main className="comparison preference-comparison">
          <div className="comparison-stage" ref={photoTransition.stage}>
          {(photoTransition.pending && photoTransition.pending.id !== sceneItem.id ? [sceneItem, photoTransition.pending] : [sceneItem]).map(value =>
            <ComparisonScene key={value.id} item={value} pending={value.id !== sceneItem.id}
              sceneRef={value.id !== sceneItem.id ? photoTransition.pendingScene : photoTransition.scene}
              activeReaction={value.id === sceneItem.id ? activeReaction : null}
              results={value.id === sceneItem.id && !!results} disabled={busy || feedBusy} repeat={repeatVoting} onVote={rating => void vote(rating)} />
          )}
          </div>
          {votingScreen && item && <>
          {voteCheck.element}
          <p className="sr-only" role="status">{feedBusy || filling ? "Preparing the next change…" : preparedFeed === "failed" ? "The next change couldn’t load. Please retry." : ""}</p>
          <div className="comparison-share">
            <button className="share-action" disabled={feedBusy} onClick={() => setModal("share")}>
              <PaperPlaneTilt size={19} aria-hidden="true" />
              Send this change to a friend
            </button>
          </div>
          <section className="voting" aria-label="Voting status">
            {(results || repeatVoting) && <div className="comparison-navigation">
                <button ref={nextLookButton} className="primary next-button" disabled={busy || feedBusy || filling}
                  data-filling={filling} aria-busy={filling || feedBusy} onClick={next}>
                  {thanks && <span className="next-thanks" aria-hidden="true" key={selection}>
                    <span className="next-emoji">{thanks.emoji}</span>
                    <span>{thanks.text}</span>
                    {filling && <span className="next-fill" style={{ animationDuration: nextFillMs + 'ms' }}>
                      <span>{thanks.text}</span>
                    </span>}
                  </span>}
                  <span className="next-label">
                    {feedBusy ? "Loading…" : checkingVote ? "Checking…" :
                      !filling && (preparedFeed === 'failed' || (selection && error)) ? "Retry next change" : "Next change"}
                  </span>
                </button>
            </div>}
            <p className="sr-only" role="status">{busy ? voteCheck.waiting ? voteCheck.interactive ? 'Check the box above to save your vote.' : 'Checking before saving…' : 'Saving your vote…' : ''}</p>
            {item.isOwner && <a className="library-result-link comparison-results-link" href={`/your-comparisons/${item.id}`}><span>See your full results</span><ArrowRight size={17} aria-hidden="true" /></a>}
            {error && !modal && (
              <p className="error" role="alert">
                {error}
                {session.user && continuation() ? <button className="text-button" onClick={() => void signedIn(session)}>Try again</button> : pending && (
                  <button
                    className="text-button"
                    onClick={() => vote(pending.rating, pending.id)}
                  >
                    Try again
                  </button>
                )}
              </p>
            )}
          </section>
          <section className="change-invitation" aria-labelledby="change-invitation-title">
            <div className="change-invitation-body">
              <div className="change-invitation-copy">
                <h2 id="change-invitation-title">That look you keep thinking about?</h2>
                <p className="change-invitation-description">A shorter cut. Different glasses. A bolder colour. See it on your own photo, then find out what people think before you decide.</p>
              </div>
              <ul className="change-invitation-benefits">
                {['Free to post your change', 'No hurtful ratings', 'No comments from voters'].map(benefit => (
                  <li key={benefit}><CheckCircle size={25} weight="regular" aria-hidden="true"/><span>{benefit}</span></li>
                ))}
              </ul>
              <button className="primary change-invitation-action" onClick={tryLook}>Get opinions on my change</button>
            </div>
            <p className="change-invitation-promise">
              <strong>100 opinions within 72&nbsp;hours.</strong>{' '}
              <span>That’s our promise.</span>
            </p>
          </section>
          <div className="secondary-actions">
            <div className="repeat-toolbar">
              <button
                className="repeat-toggle"
                role="switch"
                aria-checked={soundEnabled}
                onClick={toggleSound}
              >
                <span className="switch-track" aria-hidden="true">
                  <span />
                </span>
                Sound
              </button>
              {localVotingControls && (
                <button
                  className="repeat-toggle"
                  role="switch"
                  aria-checked={repeatVoting}
                  disabled={busy || feedBusy}
                  onClick={toggleRepeatVoting}
                >
                  <span className="switch-track" aria-hidden="true">
                    <span />
                  </span>
                  Repeat voting
                </button>
              )}
            </div>
            <div className="quiet-actions">
              <button
                aria-label="Report this change"
                disabled={feedBusy}
                onClick={() => {
                  setReported(false);
                  setReason("");
                  setModal("report");
                }}
              >
                <Flag size={16} />
                <span>Report</span>
              </button>
            </div>
          </div>
          </>}
        </main>
      </Activity>}
      {(!loading || pathname === "/contact") && <AppFooter pathname={pathname} onShare={() => setModal("site-share")} />}
      {milestoneNotice && milestoneReady && <MilestoneCelebration milestone={milestoneNotice.milestone} onClose={dismissMilestone}
        onCreate={() => {dismissMilestone();goPage('/create');}}
        onResults={() => {const milestone=milestoneNotice.milestone;dismissMilestone();if(milestone.kind==='complete')goPage(`/your-comparisons/${milestone.item.id}`);}}
        onContinue={() => {dismissMilestone();goPage('/');}} />}
      {modal && (
        <Dialog
          emblem={modal === "install" ? <img className="install-icon" alt="" width="64" height="64" src="/apple-touch-icon.png" /> : undefined}
          kind={modal === "auth" && guest.length>0 && votingRoute ? "join" : modal}
          title={
            modal === "install" ? installation.label :
            modal === "close-look" ? "Close voting on this change?" : modal === "site-share" ? "Bring a friend" : modal === "unlock" ? "Give a few opinions. Then get yours." : modal === "auth"
              ? guest.length>0 && votingRoute ? "Ready for another?" : pathname === "/create" ? "Sign in to get opinions." : path.startsWith("/your-comparisons") ? "Sign in to see your results" : pathname === "/account" ? "Sign in to your account." : "Come on in."
              : modal === "profile"
                ? session.profile
                  ? "Your profile answers"
                  : "Three quick questions."
                : modal === "share"
                    ? resultShare?.purpose === "results" ? "Share results" : "Share this change"
                    : modal === "report"
                      ? reported
                        ? "Thanks for looking out."
                        : "What doesn’t look right?"
                      : "OneChange"
          }
          close={modal === "install" ? () => setModal(null) : close}
        >
          {modal === "install" && installation.guide && <InstallGuide kind={installation.guide}
            saveVotes={!session.user && guest.length ? () => setModal("auth") : undefined} />}
          {modal === "close-look" && closeCandidate && <>
            <p className="close-look-question">{closeCandidate.description}</p>
            <p className="dialog-copy">It will leave the voting feed, and its shared link will stop working. Your photos and results will stay in Your results.</p>
            <p className="dialog-copy">You can’t reopen this change.</p>
            {closeError && <p className="error" role="alert">{closeError}</p>}
            <div className="close-look-actions"><button className="primary full" disabled={closing} onClick={confirmCloseLook}>{closing?'Closing voting…':'Close voting'}</button><button className="text-button" disabled={closing} onClick={close}>Keep it open</button></div>
          </>}
          {modal === "site-share" && <SiteSharePanel/>}
          {modal === "unlock" && <><p className="dialog-copy">Vote on 10 changes to unlock your first upload and help your change get more votes.</p><ParticipationProgress value={session.participation ?? null} onCreate={tryLook}/><button className="primary full" disabled={feedBusy} onClick={startRating}>Give opinions</button></>}
          {modal === "auth" && <SignIn onDone={signedIn} initialError={authNotice} choices={guest} continueVoting={guest.length>0 && votingRoute} />}
          {modal === "profile" && (
            <ProfileForm initial={session.profile} onDone={profileDone} />
          )}
          {modal === "share" && (resultShare?.item || storedItem) && <SharePanel key={(resultShare?.item || storedItem)!.id} item={(resultShare?.item || storedItem)!} initialPurpose={resultShare?.purpose ?? "opinion"} />}
          {modal === "report" &&
            (reported ? (
              <>
                <div className="report-success">
                  <CheckCircle size={42} weight="duotone" />
                </div>
                <p className="dialog-copy">
                  Your report is saved. Thanks for flagging it.
                </p>
                <button
                  className="primary full"
                  onClick={() => {
                    close();
                    next();
                  }}
                >
                  Give another opinion
                </button>
              </>
            ) : (
              <form onSubmit={report}>
                <p className="dialog-copy">
                  Tell us what’s wrong with this change.
                </p>
                <div className="report-options">
                  {[
                    "Too many changes",
                    "Misleading original",
                    "Explicit content",
                    "Someone else’s photo",
                    "Other",
                  ].map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
                        name="reason"
                        value={v}
                        checked={reason === v}
                        onChange={() => setReason(v)}
                        required
                      />
                      {v}
                    </label>
                  ))}
                </div>
                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
                <button className="primary full" disabled={busy || !reason}>
                  {busy ? "Sending…" : "Send report"}
                </button>
              </form>
            ))}
        </Dialog>
      )}
    </div>
  );
}
export default function App() {
  if (localVotingControls && location.pathname === "/mail") return <MailPage />;
  return <VotingApp />;
}
