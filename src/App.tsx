import { analyticsUser, pageview, signInSent, signedInAnalytics, track, measurementHeaders } from './analytics';
import { useHumanCheck } from './useHumanCheck';

import { ContactPage } from './ContactPage';
import { Dialog } from './Dialog';
import { MilestoneCelebration } from './MilestoneCelebration';
import { useMilestone } from './useMilestone';
import { comparisonReturnPath, guestChoices, withGuestChoice, guestKey, legacyGuestKey, saveGuest, completedTurn, rememberTurn, continuation, saveContinuation, clearContinuation, type GuestChoice } from "./onboarding";
import { FeedEmpty } from "./FeedEmpty";
import { Homepage, SharedIntroduction, hasSeenIntroduction, introductionKey, saveIntroductionSeen } from "./Homepage";
import { AccountPage } from "./AccountPage";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
  type Ref,
} from "react";
import {
  ArrowDown,
  ArrowUpRight,
  CaretDown,
  Check,
  CheckCircle,
  EnvelopeSimple,
  Flag,
  LockSimple,
  List,
  PaperPlaneTilt,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { playFeedbackSound, type FeedbackSound } from "./sounds";
import { type Comparison, type Participation, responseLabels, RequestError, readResponse } from "./comparison";
import { ComparisonImage } from "./ComparisonImage";
import { MobilePhotoEnlarge } from "./MobilePhotoEnlarge";
import { useComparisonTransition } from "./useComparisonTransition";
import { ReactionCharacter, useCharacterMotion } from "./ReactionCharacter";
const CreateChange = lazy(() => import("./create/CreateChange").then(module => ({default:module.CreateChange})));
import { YourComparisons } from "./YourComparisons";
import "./creator.css";
import { ResultsPage } from "./ResultsPage";
import { SiteSharePanel } from "./SiteSharePanel";
import { SharePanel } from "./SharePanel";
import { ParticipationProgress } from "./ParticipationProgress";
import "./participation.css";
import "./change-invitation.css";
import { guestVoteLimit, profileVoteLimit } from "./onboardingRules";
import { hasCompleteProfile, personalStyles, type Profile } from "./profile";
const AdminPage = lazy(() => import('./AdminPage').then(module => ({default:module.AdminPage})));
export type Session = {
  isAdmin?: boolean;
  user: { id: string; email: string; createdAt?: string } | null;
  profile: Profile | null;
  participation?: Participation | null;
  emailChangeRequiresCurrentVerification?: boolean;
};
type Pending = { id: string; rating: number };
type ModalName =
  | "close-look"
  | "site-share"
  | "unlock"
  | "auth"
  | "profile"
  | "share"
  | "report"
  | null;
const labels = responseLabels;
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
    return JSON.parse(sessionStorage.getItem("one-change-choice") || "null");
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
    onPointerEnter={event => { if (event.pointerType === 'mouse') setExpanded(true); }}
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
        <ul>{responseLabels.map((label, index) => <li key={label} className={`result-tone-${index}`}>
          <ReactionCharacter index={index} /><span>{label}</span><strong>{(value?.opinionCounts?.[index] ?? 0).toLocaleString()}</strong>
        </li>)}</ul>
      </section>
    </div>}
  </div>;
}
export function AppHeader({ path, session, onSignIn, allowSignIn }: { path: string; session: Session; onSignIn: () => void; allowSignIn: boolean }) {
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
        <nav className="main-nav" aria-label="Main navigation">
          <a href="/" aria-current={!publicResults && (pathname.startsWith('/c/') || pathname === '/') ? 'page' : undefined}>Give an opinion</a>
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
    [mode, setMode] = useState<"link" | "code">("link"),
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
      initial || { gender: "", ageRange: "", personalStyle: "" },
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
        Help creators understand who’s voting. Your email is never shared.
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
        Personal style
        <select
          disabled={busy}
          required
          value={value.personalStyle ?? ""}
          onChange={(e) => setValue({ ...value, personalStyle: e.target.value })}
        >
          <option value="" disabled>
            Choose an answer
          </option>
          {personalStyles.map((v) => (
            <option key={v} value={v}>{v === "A mix of understated and bold" ? "A mix of both" : v}</option>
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
function ComparisonScene({ item, activeReaction, results, pending, sceneRef }: {
  item: Comparison; activeReaction: (Pending & { sequence: number }) | null;
  results: boolean; pending: boolean; sceneRef: Ref<HTMLDivElement>;
}) {
  return <div className={`comparison-scene${pending ? ' comparison-scene-pending' : ''}`} ref={sceneRef}
    data-comparison-id={item.id} aria-hidden={pending || undefined} inert={pending || undefined}>
          <section className="intro" aria-labelledby={pending ? "pending-page-title" : "page-title"}>
            <h1 id={pending ? "pending-page-title" : "page-title"} tabIndex={-1}>{item.description}</h1>
            {item.context && <p className="comparison-context">{item.context}</p>}
          </section>
          <div className="photo-pair">
            <figure>
              <figcaption>
                <span className="photo-label">Original photo</span>
              </figcaption>
              <div className="photo-window" style={{ aspectRatio: item.framing?.ratio }}>
                <ComparisonImage item={item} side="original" priority />
                <MobilePhotoEnlarge item={item} side="original" disabled={pending} />
              </div>
            </figure>
            <figure>
              <figcaption>
                <span className="photo-label edited-label">
                  Proposed change
                </span>
              </figcaption>
              <div
                key={activeReaction?.sequence ?? "rest"}
                className={`edited-card ${item.myVote !== null ? `result-tone-${item.myVote + 2}` : ""} ${activeReaction ? "vote-pop" : ""}`}
              >
                <div className="photo-window" style={{ aspectRatio: item.framing?.ratio }}>
                  <ComparisonImage item={item} side="edited" priority />
                  <MobilePhotoEnlarge item={item} side="edited" disabled={pending} />
                  {results && item.myVote !== null && (
                    <>
                      <span className="vote-wash" aria-hidden="true" />
                      <span className="photo-reaction" aria-hidden="true">
                        <ReactionCharacter index={item.myVote + 2} variant="photo" play={activeReaction?.sequence} />
                      </span>
                    </>
                  )}
                </div>
              </div>
            </figure>
          </div>
  </div>;
}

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
  const [consecutiveSkips, setConsecutiveSkips] = useState(0);
  const [skipNudgeDismissed, setSkipNudgeDismissed] = useState(false);
  const [path, setPath] = useState(location.pathname + location.search);
  const pathname = path.split("?")[0];
  const votingRoute = pathname === "/" || pathname === "/welcome" || pathname.startsWith("/c/");
  const [authNotice, setAuthNotice] = useState("");
  const [feedBusy,setFeedBusy]=useState(false);
  const feedRequest = useRef<AbortController | null>(null);
  const photoTransition = useComparisonTransition();
  const cancelFeed = useCallback(() => {
    feedRequest.current?.abort();
    feedRequest.current = null;
    setFeedBusy(false);
    photoTransition.cancel();
  }, [photoTransition.cancel]);
  useEffect(() => () => { feedRequest.current?.abort(); }, []);
  const seen=useRef<string[]>([]), recent=useRef<string[]>([]), firstFeedId=useRef<string|null>(null);
  const [closeCandidate,setCloseCandidate]=useState<Comparison|null>(null),[closing,setClosing]=useState(false),[closeError,setCloseError]=useState(''),[resultsVersion,setResultsVersion]=useState(0),[closedNotice,setClosedNotice]=useState(false);
  const closedNoticeRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(closedNotice)closedNoticeRef.current?.focus();},[closedNotice,resultsVersion]);
  const [unavailableId,setUnavailableId]=useState<string|null>(null);
  const [resultShare, setResultShare] = useState<Comparison | null>(null);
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
    [currentId, setCurrentId] = useState<string | null>(requestedId()),
    [session, setSession] = useState<Session>({ user: null, profile: null }),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [modal, setModal] = useState<ModalName>(null),
    [pending, setPending] = useState<Pending | null>(savedChoice()),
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
    [previewVote, setPreviewVote] = useState<Pending | null>(null),
    [reaction, setReaction] = useState<(Pending & { sequence: number }) | null>(
      null,
    );
  const voteCheck=useHumanCheck('vote',!!session.user && votingRoute && pathname!='/welcome' && !publicResults && !repeatVoting
    && (loading || items.some(value=>value.id===currentId && value.myVote===null && !value.isOwner)));
  useEffect(()=>()=>voteCheck.cancel(),[path,voteCheck.cancel]);
  useEffect(()=>{if(session.user && votingRoute)voteCheck.prepare();},[currentId,session.user?.id,votingRoute,voteCheck.prepare]);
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
  const showHomepage = pathname === '/welcome' || (pathname === '/' && !introduced && !session.user && !pending && !authNotice);
  const returnTo = new URLSearchParams(path.split('?')[1]).get('returnTo') || '';
  const homeReturn = comparisonReturnPath(returnTo);
  const characterMotion = useCharacterMotion();
  const [showVoteReaction, setShowVoteReaction] = useState(false);
  const focusSavedVote = useRef(false);
  const nextLookButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!reaction || !characterMotion) { setShowVoteReaction(false); return; }
    const timer = setTimeout(() => setShowVoteReaction(false), 200);
    return () => clearTimeout(timer);
  }, [reaction, characterMotion]);
  const audioContext = useRef<AudioContext | null>(null),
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
      playFeedbackSound(context, kind, rating);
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
  useEffect(
    () => () => {
      void audioContext.current?.close().catch(() => {});
      audioContext.current = null;
    },
    [],
  );
  const motionSequence = useRef(0),
    navigationVersion = useRef(0);
  const storedItem = items.find((i) => i.id === currentId && i.status!=="retired");
  const isUnavailable = currentId !== null && unavailableId === currentId;
  const previewRating =
    previewVote?.id === currentId ? previewVote.rating : null;
  const guestPick = guest.find(choice=>choice.id===currentId);
  // Rehearse one replacement vote against the real totals; never mutate them.
  const item =
    storedItem && repeatVoting
      ? {
          ...storedItem,
          myVote: previewRating,
          counts: storedItem.counts.map(
            (count, index) =>
              count -
              (storedItem.myVote === index - 2 ? 1 : 0) +
              (previewRating === index - 2 ? 1 : 0),
          ),
          total:
            storedItem.total -
            (storedItem.myVote !== null ? 1 : 0) +
            (previewRating !== null ? 1 : 0),
        }
      : storedItem && (!session.user || continuation()) && guestPick?.id === storedItem.id
        ? {...storedItem, myVote: guestPick.rating}
        : storedItem;
  useEffect(() => {
    if (pathname === '/contact') document.title = 'Contact Lance — OneChange';
    else if (pathname.startsWith('/c/') && storedItem) document.title = `${storedItem.description} — OneChange`;
    else document.title = 'OneChange — A new look. A big decision.';
  }, [showHomepage, pathname, storedItem?.description]);
  const results = item && (item.myVote !== null || item.isOwner);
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
  const holdingVote = Boolean(activeReaction && showVoteReaction && characterMotion);
  const milestoneReady = !loading && !showHomepage && !modal && !busy && !feedBusy && !holdingVote && !repeatVoting && !pending && !closedNotice && !isUnavailable
    && (pathname === '/' || pathname.startsWith('/c/') || pathname.startsWith('/your-comparisons'));
  const { notice: milestoneNotice, dismiss: dismissMilestone } = useMilestone(session.user?.id, milestoneReady,
    `${path}:${session.participation?.votesGiven}:${session.participation?.activeLook?.feedLimit}:${resultsVersion}`);
  useEffect(() => {
    if (!milestoneNotice) return;
    setSession(old => ({...old,participation:milestoneNotice.participation}));
    if (milestoneNotice.milestone.kind === 'complete') setResultsVersion(value => value + 1);
  }, [milestoneNotice]);
  const showVoteControls = !results || repeatVoting || holdingVote;
  const showVoteActions = repeatVoting || Boolean(results && !holdingVote);
  useEffect(() => {
    if (!results || holdingVote || !focusSavedVote.current) return;
    focusSavedVote.current = false;
    if (document.activeElement === document.body) nextLookButton.current?.focus({ preventScroll: true });
  }, [results, holdingVote]);
  function clearReaction() {
    focusSavedVote.current = false;
    setReaction(null);
    setPreviewVote(null);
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
    if(!currentId || !storedItem) return;
    seen.current=[...seen.current.filter(id=>id!==currentId),currentId].slice(-200);
    recent.current=[...recent.current.filter(id=>id!==currentId),currentId].slice(-3);
  },[currentId,storedItem?.id]);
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
    if(destination.split("?")[0]==="/") {void loadNext();return;}
    const nextPath = destination;
    if (!fromFeed) cancelFeed();
    navigationVersion.current++;
    setUnavailableId(null);setClosedNotice(false);
    clearReaction();
    setCurrentId(nextPath.match(/^\/c\/([^/?]+)/)?.[1] ?? null);
    history.pushState(null, "", nextPath);
    routeRef.current = nextPath;
    setPath(nextPath);
    setModal(null);
    setResultShare(null);
    setError("");
    setFinished(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  async function loadNext(restart=false) {
    if (feedRequest.current || busy) return;
    const request = new AbortController();
    feedRequest.current = request;
    const startedAt = navigationVersion.current;
    const timeout = window.setTimeout(() => request.abort('timeout'), 15000);
    setFeedBusy(true);setError('');
    try {
      const excluded=[...new Set([...(restart?[]:seen.current),...guestRef.current.map(choice=>choice.id)])];
      const query=new URLSearchParams({seen:excluded.join(','),recent:recent.current.join(',')});
      if (localVotingControls && repeatVoting && !restart) query.set('preview','1');
      const feed = await fetch(`/api/feed?${query}`, { credentials: 'same-origin', signal: request.signal }).then(readResponse<Comparison[]>);
      if (navigationVersion.current !== startedAt || request.signal.aborted) return;
      if (feed[0]) {
        await photoTransition.prepare(feed[0], request.signal);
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
    const first = firstFeedId.current;
    if (first && items.some(value => value.id === first && value.status !== 'retired')) navigate(first);
    else void loadNext(true);
  }
  function dismissIntroduction() {
    rememberIntroduction();
    const heading = document.querySelector<HTMLElement>('main h1');
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }
  function next() {
    rememberIntroduction();
    if(session.user && (continuation() || guest.length)) { void signedIn(session);return; }
    if(!session.user && guest.length>=guestVoteLimit) { finishGuestTurn();setModal('auth');return; }
    if(session.user && !hasCompleteProfile(session.profile) && (session.participation?.votesGiven ?? 0)>=profileVoteLimit) {
      profileNext.current=true;setModal('profile');return;
    }
    playSound("next");void loadNext();
  }
  function startRating() {
    rememberIntroduction();
    // Unlock progress needs saved votes; the local preview switch remains available.
    setRepeatVoting(false);localStorage.setItem('one-change-repeat-voting','off');clearReaction();
    setModal(null);void loadNext(true);
  }
  function tryLook() {rememberIntroduction();if(session.participation?.unlocked)goPage('/create');else setModal('unlock');}
  function skip() {
    if (!item || busy || feedRequest.current) return;
    if (item.myVote === null) track('change_skipped', { comparison_id: item.id });
    if (item.myVote === null) setConsecutiveSkips(count => Math.min(count + 1, 5));
    next();
  }
  async function vote(rating: number, id = item?.id, account = session) {
    if (!id || busy || (!repeatVoting && items.find(i => i.id === id)?.isOwner)) return;
    rememberIntroduction();
    prepareSound();
    if (!account.user) {
      if(repeatVoting) { setModal('auth');return; }
      // Read storage again for another tab's choices; retain in-memory choices
      // as a fallback for browsers that disallow storage.
      const current=guestChoices().reduce(withGuestChoice,guestRef.current.filter(choice=>choice.expires>Date.now()));
      if(current.length>=guestVoteLimit && !current.some(choice=>choice.id===id)) { keepGuest(current); finishGuestTurn();setModal('auth');return; }
      const choice={id,rating,expires:Date.now()+24*60*60_000};
      const choices=withGuestChoice(current,choice);
      keepGuest(choices);clearContinuation();setModal(null);
      track('guest_opinion_selected', { comparison_id:id, guest_vote_count:choices.length });
      setConsecutiveSkips(0);setSkipNudgeDismissed(false);
      focusSavedVote.current=true;setShowVoteReaction(characterMotion);
      setReaction({id,rating,sequence:++motionSequence.current});
      playSound('vote',rating);
      return;
    }
    keepPending({ id, rating });
    if (!hasCompleteProfile(account.profile) && (repeatVoting || ((account.participation?.votesGiven ?? 0)>=profileVoteLimit && items.find(i=>i.id===id)?.myVote==null))) {
      profileNext.current=false;setModal("profile");return;
    }
    setBusy(true);
    setError("");
    const previous = items.find((i) => i.id === id)?.myVote;
    const startedAt = navigationVersion.current;
    try {
      if (!repeatVoting) {
        const humanToken=await voteCheck.getToken();
        if (navigationVersion.current !== startedAt) return;
        const updated = await api<Comparison & {participation:Participation}>(`/api/comparisons/${id}/vote`, {
          rating,
        },'POST',humanToken);
        voteCheck.prepare();
        analyticsUser(account.user.id);
        track(previous == null ? 'opinion_saved' : 'opinion_updated', {
          comparison_id: id, source: 'voting',
          ...(previous == null ? { $insert_id: `vote:${account.user.id}:${id}` } : {}),
        });
        setItems((list) => list.map((i) => (i.id === id ? updated : i)));
        setSession(old=>({...old,participation:updated.participation}));
      }
      setConsecutiveSkips(0);
      setSkipNudgeDismissed(false);
      // A late response must not animate a different person's comparison.
      if (navigationVersion.current !== startedAt) {
        keepPending(null);
        return;
      }
      if (currentId !== id) navigate(id);
      if (repeatVoting) setPreviewVote({ id, rating });
      focusSavedVote.current = true;
      setShowVoteReaction(characterMotion);
      setReaction({ id, rating, sequence: ++motionSequence.current });
      playSound("vote", rating);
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
  return (
    <div className="app-shell" onClick={localLink}>
      <AppHeader path={path} session={session} allowSignIn={turnComplete || pathname==="/admin" || pathname==="/account" || pathname.startsWith("/your-comparisons")} onSignIn={() => setModal("auth")} />
      {!loading && !showHomepage && pathname!=="/contact" && pathname!=="/create" && pathname!=="/admin" && pathname!=="/account" && <div className="participation-wrap">{(!!session.participation?.votesGiven || session.participation?.unlocked) && <ParticipationProgress compact value={session.participation ?? null} onCreate={tryLook}/>}{error && (path.startsWith("/your-comparisons") || finished) && <p className="error" role="alert">{error}</p>}</div>}
      {!loading && !introduced && !session.user && !pending && !authNotice && pathname.startsWith('/c/') && item && !isUnavailable && <SharedIntroduction path={path} onDismiss={dismissIntroduction}/>}
      {closedNotice && path.startsWith('/your-comparisons') && <div className="close-success" role="status" tabIndex={-1} ref={closedNoticeRef}><CheckCircle size={21} weight="duotone"/><span>Voting is closed. Your photos and results are saved.</span><button className="icon-button" aria-label="Dismiss confirmation" onClick={()=>setClosedNotice(false)}><X size={17}/></button></div>}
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
        <main className="creator-page unlock-page"><div className="creator-intro"><h1>Give a few opinions. Then get yours.</h1><p>Vote on 10 changes, then post your own. Every opinion counts.</p></div><ParticipationProgress value={session.participation ?? null} onCreate={tryLook}/><button className="primary" onClick={startRating} disabled={feedBusy}>Give an opinion</button>{error && <p className="error" role="alert">{error}</p>}</main>
      ) : pathname === "/create" ? (
        <Suspense fallback={<main className="creator-page"><p>Loading your change…</p></main>}><CreateChange key={`${path}:${session.user!.id}:${createVisit}`} userId={session.user!.id} onDirtyChange={draftChanged} onCreated={created => {
          dirtyDraft.current = false;
          void api<Session>("/api/session").then(setSession).catch(()=>{});
          setItems(list => [...list.filter(i => i.id !== created.id && !i.isOwner), created]);
          setResultsVersion(value => value + 1);
        }} /></Suspense>
      ) : pathname === "/your-comparisons" ? (
        <YourComparisons onCreate={tryLook} closeLook={askCloseLook} share={value=>{setResultShare(value);setModal("share");}} participationVersion={JSON.stringify(session.participation)+resultsVersion} key={session.user?.id || 'guest'} signedIn={!!session.user} signIn={() => setModal("auth")} />
      ) : privateResults || publicResults ? (
        <ResultsPage onCreate={tryLook} closeLook={askCloseLook} key={path + (session.user?.id || 'guest')+resultsVersion} id={privateResults || currentId || ''} ownerView={!!privateResults} signedIn={!!session.user} signIn={() => setModal("auth")} share={value => { setResultShare(value); setModal("share"); }} />
      ) : !item && !finished ? (
        <main className="standalone">
          <h1>
            {error && !isUnavailable
              ? "Let’s try that again."
              : "This change isn’t available."}
          </h1>
          <p>{isUnavailable?"It may have been closed or removed. Head back to see what’s available.":error || "Give an opinion and help someone decide."}</p>
          <button
            className="primary"
            disabled={feedBusy} onClick={() => (error && !isUnavailable ? location.reload() : next())}
          >
            {error && !isUnavailable ? "Try again" : "Give another opinion"}
          </button>
        </main>
      ) : finished ? (
        <FeedEmpty participation={session.participation ?? null} hasBrowsed={seen.current.length > 0} busy={feedBusy} onCheck={() => void loadNext()} onCreate={tryLook} onResults={() => goPage("/your-comparisons")} onShare={() => setModal("site-share")}/>
      ) : item ? (
        <main className="comparison">
          <div className="comparison-stage" ref={photoTransition.stage}>
          {(photoTransition.pending && photoTransition.pending.id !== item.id ? [item, photoTransition.pending] : [item]).map(value =>
            <ComparisonScene key={value.id} item={value} pending={value.id !== item.id}
              sceneRef={value.id !== item.id ? photoTransition.pendingScene : photoTransition.scene}
              activeReaction={value.id === item.id ? activeReaction : null}
              results={value.id === item.id && !!results} />
          )}
          </div>
          {voteCheck.element}
          <p className="sr-only" role="status">{feedBusy ? "Loading the next change…" : ""}</p>
          <div className="comparison-share">
            <button className="share-action" disabled={feedBusy} onClick={() => setModal("share")}>
              <PaperPlaneTilt size={19} aria-hidden="true" />
              Send this change to a friend
            </button>
          </div>
          <section
            className="voting"
            aria-label={
              results && !repeatVoting && !holdingVote ? "Votes and results" : undefined
            }
            aria-labelledby={
              results && !repeatVoting && !holdingVote ? undefined : "vote-question"
            }
          >
            <div className={`vote-stage ${repeatVoting ? "vote-stage-repeat" : ""}`}>
              <div className={`vote-stage-pane vote-action-pane ${showVoteActions ? "is-open" : ""}`} inert={!showVoteActions} aria-hidden={!showVoteActions}>
                <div className="vote-stage-clip">
                  <div className="comparison-actions post-vote-actions">
                    <button ref={nextLookButton} className="primary next-button" disabled={busy || feedBusy} onClick={next}>
                      {feedBusy ? "Loading…" : "Next change"}
                    </button>
                  </div>
                </div>
              </div>
              <div className={`vote-stage-pane vote-controls-pane ${showVoteControls ? "is-open" : ""}`} inert={!showVoteControls} aria-hidden={!showVoteControls}>
                <div className="vote-stage-clip"><div className="vote-controls-body">
                {!results && consecutiveSkips >= 5 && !skipNudgeDismissed && (
                  <aside className="skip-nudge" aria-label="A little encouragement">
                    <span className="skip-nudge-icon" aria-hidden="true"><UsersThree size={25} weight="duotone" /></span>
                    <div className="skip-nudge-copy" role="status">
                      <p className="skip-nudge-title">Got a take on this one?</p>
                      <p>Your honest opinion could help {item.name} decide.</p>
                    </div>
                    <button className="skip-nudge-dismiss" aria-label="Dismiss voting reminder" onClick={() => setSkipNudgeDismissed(true)}>
                      <X size={18} />
                    </button>
                  </aside>
                )}
                <h2 id="vote-question">
                  Compared with the original, how does the change look?
                </h2>
                <p className="vote-reminder">
                  A change can mean more than it seems. Your honest opinion can help someone decide.
                </p>
                <div
                  className="rating-options"
                  role="group"
                  aria-labelledby="vote-question"
                >
                  {labels.map((label, index) => {
                    return (
                      <button
                        key={label}
                        className={`rating rating-${index} ${item.myVote === index - 2 ? "rating-selected" : ""}`}
                        aria-pressed={item.myVote === index - 2}
                        disabled={busy || holdingVote || feedBusy}
                        onClick={() => vote(index - 2)}
                      >
                        <ReactionCharacter index={index} variant="button" play={activeReaction?.rating === index - 2 ? activeReaction.sequence : undefined} />
                        <span className="rating-label">{label}</span>
                        {item.myVote === index - 2 && (
                          <Check
                            className="rating-check"
                            size={18}
                            weight="bold"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                {busy && (
                  <p className="saving" role="status">
                    {voteCheck.waiting ? voteCheck.interactive ? 'Check the box above to save your vote.' : 'Checking before saving…' : 'Saving your vote…'}
                  </p>
                )}
                </div></div>
              </div>
            </div>
            {results && !holdingVote && (
              <div
                className={`results-expansion ${activeReaction ? "results-reveal" : ""}`}
                key={activeReaction?.sequence ?? "saved"}
              >
                <div className="results-clip">
                  <div className="result-panel">
                    <div className="result-heading">
                      <p className="acknowledgement" role="status">
                        <ArrowDown size={22} weight="bold" aria-hidden="true" />
                        Check out the results so far
                      </p>
                      <p className="vote-total">
                        <UsersThree size={24} weight="duotone" aria-hidden="true" />
                        <strong>{item.total.toLocaleString()}</strong>
                        <span>{item.total === 1 ? "vote" : "votes"}</span>
                      </p>
                    </div>
                    <div
                      className="distribution"
                      role="list"
                      aria-label="Voting results"
                    >
                      {labels.map((label, index) => {
                        const percent = item.total
                          ? (item.counts[index] / item.total) * 100
                          : 0;
                        const yours = item.myVote === index - 2;
                        return (
                          <div
                            className={`result-row result-tone-${index} ${yours ? "your-result" : ""}`}
                            key={label}
                            role="listitem"
                            aria-label={`${label}: ${Math.round(percent)}%, ${item.counts[index]} ${item.counts[index] === 1 ? "vote" : "votes"}${yours ? ", your vote" : ""}`}
                            style={
                              { "--row-delay": `${index * 10}ms` } as CSSProperties
                            }
                          >
                            <span className="result-label" aria-hidden="true">
                              <span className="result-face">
                                <ReactionCharacter index={index} play={yours ? activeReaction?.sequence : undefined} />
                              </span>
                              <span>{label}</span>
                              {yours && (
                                <span className="your-vote-chip">
                                  <Check size={12} weight="bold" /> You
                                </span>
                              )}
                            </span>
                            <span className="result-numbers" aria-hidden="true">
                              <span className="percentage">
                                {Math.round(percent)}%
                              </span>
                              <span className="count">
                                {item.counts[index]}{" "}
                                {item.counts[index] === 1 ? "vote" : "votes"}
                              </span>
                            </span>
                            <span className="bar-track" aria-hidden="true">
                              <span
                                className="bar-fill"
                                style={{ width: `${percent}%` }}
                              />
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {item.isOwner && <a className="library-result-link" href={`/your-comparisons/${item.id}`}>See your full results</a>}

                  </div>
                </div>
              </div>
            )}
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
          {!results && !repeatVoting && (
            <div className="comparison-actions pre-vote-actions">
              <div className="quiet-actions">
                <button onClick={skip} disabled={busy || feedBusy}>
                  {feedBusy ? "Loading…" : "Skip"}
                </button>
              </div>
            </div>
          )}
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
          {results && !holdingVote && !repeatVoting && !item.isOwner && !session.participation?.activeLook && (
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
          )}
        </main>
      ) : null}
      {(!loading || pathname === "/contact") && <footer className="site-footer">
          <div className="postscript-invitation">
            <span className="postscript-mark" aria-hidden="true"><img src="/contact/postscript.png" alt="" width="1484" height="1060" /></span>
            <div className="postscript-copy">
              <p>Know someone with strong opinions?</p>
              <button className="postscript-share" onClick={() => setModal("site-share")}>
                Invite them
              </button>
            </div>
          </div>
          <div className="postscript-contact">
            <p>A question for the human behind this?</p>
            <a href="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>Contact us</a>
          </div>
      </footer>}
      {milestoneNotice && milestoneReady && <MilestoneCelebration milestone={milestoneNotice.milestone} onClose={dismissMilestone}
        onCreate={() => {dismissMilestone();goPage('/create');}}
        onResults={() => {const milestone=milestoneNotice.milestone;dismissMilestone();if(milestone.kind==='complete')goPage(`/your-comparisons/${milestone.item.id}`);}}
        onContinue={() => {dismissMilestone();goPage('/');}} />}
      {modal && (
        <Dialog
          kind={modal === "auth" && guest.length>0 && votingRoute ? "join" : modal}
          title={
            modal === "close-look" ? "Close voting on this change?" : modal === "site-share" ? "Bring a friend" : modal === "unlock" ? "Give a few opinions. Then get yours." : modal === "auth"
              ? guest.length>0 && votingRoute ? "Ready for another?" : pathname === "/create" ? "Sign in to get opinions." : path.startsWith("/your-comparisons") ? "Sign in to see your results" : pathname === "/account" ? "Sign in to your account." : "Come on in."
              : modal === "profile"
                ? session.profile
                  ? "Your profile answers"
                  : "Three quick questions."
                : modal === "share"
                    ? "Share this change"
                    : modal === "report"
                      ? reported
                        ? "Thanks for looking out."
                        : "What doesn’t look right?"
                      : "OneChange"
          }
          close={close}
        >
          {modal === "close-look" && closeCandidate && <>
            <p className="close-look-question">{closeCandidate.description}</p>
            <p className="dialog-copy">It will leave the voting feed, and its shared link will stop working. Your photos and results will stay in Your results.</p>
            <p className="dialog-copy">You can’t reopen this change.</p>
            {closeError && <p className="error" role="alert">{closeError}</p>}
            <div className="close-look-actions"><button className="primary full" disabled={closing} onClick={confirmCloseLook}>{closing?'Closing voting…':'Close voting'}</button><button className="text-button" disabled={closing} onClick={close}>Keep it open</button></div>
          </>}
          {modal === "site-share" && <SiteSharePanel/>}
          {modal === "unlock" && <><p className="dialog-copy">Vote on 10 changes to unlock your first upload and help your change get more votes.</p><ParticipationProgress value={session.participation ?? null} onCreate={tryLook}/><button className="primary full" disabled={feedBusy} onClick={startRating}>Give an opinion</button></>}
          {modal === "auth" && <SignIn onDone={signedIn} initialError={authNotice} choices={guest} continueVoting={guest.length>0 && votingRoute} />}
          {modal === "profile" && (
            <ProfileForm initial={session.profile} onDone={profileDone} />
          )}
          {modal === "share" && (resultShare || storedItem) && <SharePanel key={(resultShare || storedItem)!.id} item={(resultShare || storedItem)!} initialPurpose={resultShare?.total ? "results" : "opinion"} />}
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
