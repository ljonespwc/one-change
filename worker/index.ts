import { humanCheckConfig, protectHumanAction, pruneHumanChecks, votingVerifiedUntil, type HumanCheckEnv } from './humanCheck';
import { flushCompletionEmails, completionPreference, unsubscribeCompletion, completionEmailHistory, type CompletionEnv } from './completionEmails';
import { analyticsConfig, type AnalyticsEnv } from './analytics';
import { metaConfig, rememberSignIn, registrationCreated, publicationCompleted, type ConversionEnv } from './conversions';
import { generationApi, type GenerationEnv } from './generation';
export { ImageGenerationJob } from './generationJob';
import { contact, type ContactEnv } from './contact';
import {billingApi,billingWebhook,type BillingEnv} from './billing';
import { isAdministrator, reportQueue, reportDetail, reviewReport } from './admin';
import { adminAnalytics } from './adminAnalytics';
import { deliver, localMail, mailReady, flushNotices, type MailEnv } from './email';
import { publicPage, robotsTxt } from './publicPage';
import { claimMilestone } from './milestones';
import { participation } from './participation';
import { orderFeed, type FeedCandidate } from './feed';
import { isRecentSignIn, resendEmailChange } from './emailChange';
import { creatorResults } from './results';
import { choiceToken, readChoice, claimChoices } from './onboarding';
import { validChoices, voteDuration } from '../src/onboardingRules';
import { hasCompleteProfile, type Profile } from '../src/profile';
import { betterAuth } from "better-auth";
import { magicLink, emailOTP } from "better-auth/plugins";

import { summary, library, publish, closeVoting, serveImage, type StoredComparison as Comparison } from "./creator";

interface Env extends HumanCheckEnv, CompletionEnv, MailEnv, BillingEnv, ContactEnv, GenerationEnv, AnalyticsEnv, ConversionEnv {
  ASSETS?: Fetcher;
  APP_ORIGIN?: string;
  PUBLISH_EMAILS?: string;
  UPLOADS_ENABLED?: string;
  NO_INDEX?: string;
  IMAGES: R2Bucket;
  DB: D1Database;
  AUTH_SECRET: string;
  LOCAL_EMAIL?: string;
}
const genders = [
  "Man",
  "Woman",
  "Non-binary",
  "Another identity",
  "Prefer not to say",
];
const ages = [
  "Under 18",
  "18–24",
  "25–34",
  "35–44",
  "45–54",
  "55–64",
  "65+",
  "Prefer not to say",
];
const reasons = [
  "Too many changes",
  "Misleading original",
  "Explicit content",
  "Someone else’s photo",
  "Other",
];
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const isLocal = localMail;

function authentication(request: Request, env: Env, verifyCurrentEmail = true, execution?: ExecutionContext) {
  const origin = env.APP_ORIGIN || new URL(request.url).origin;
  const send = (email: string, kind: string, body: string) => deliver(request,env,email,kind,body);
  return betterAuth({
    appName: "OneChange",
    database: env.DB,
    secret: env.AUTH_SECRET,
    baseURL: origin,
    trustedOrigins: [origin],
    emailAndPassword: { enabled: false },
    advanced: { cookiePrefix: "one-change", ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
    rateLimit: { enabled: true, storage: "database", window: 60, max: 60 },
    databaseHooks: { user: { create: { after: async user => {
      const task = registrationCreated(request,env,user);
      if (execution) execution.waitUntil(task); else await task;
    } } } },
    plugins: [
      magicLink({
        expiresIn: 600,
        storeToken: "hashed",
        rateLimit: { window: 60, max: 3 },
        sendMagicLink: async ({ email, url }) => {
          await rememberSignIn(request,env,email);
          await send(email, "link", url);
        },
      }),
      emailOTP({
        changeEmail: { enabled: true, verifyCurrentEmail },
        expiresIn: 600,
        otpLength: 6,
        allowedAttempts: 5,
        storeOTP: "hashed",
        sendVerificationOTP: async ({ email, otp, type }, context) => {
          if (type === "change-email") {
            const current = context?.context.session?.user;
            if (!current || !mailReady(request, env)) throw new Error("Sign in to change your email.");
            const now = Date.now();
            await env.DB.batch([
              env.DB.prepare("DELETE FROM verification WHERE identifier=? OR substr(identifier,1,length(?))=? AND identifier<>?").bind(`one-change-email:${current.id}`, `change-email-otp-${current.id}:`, `change-email-otp-${current.id}:`, `change-email-otp-${current.id}:${email}`),
              env.DB.prepare("INSERT INTO verification(id,identifier,value,expiresAt,createdAt,updatedAt) VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(), `one-change-email:${current.id}`, JSON.stringify({ oldEmail: current.email, newEmail: email }), new Date(now + 600000).toISOString(), new Date(now).toISOString(), new Date(now).toISOString()),
            ]);
          }
          if (type === 'sign-in') await rememberSignIn(request,env,email);
          await send(email, "code", otp);
          if (type === 'change-email') {
            const id=context!.context.session!.user.id;
            await env.DB.prepare('INSERT INTO rateLimit(id,key,count,lastRequest) VALUES(?,?,1,?) ON CONFLICT(key) DO UPDATE SET lastRequest=excluded.lastRequest,count=1').bind(crypto.randomUUID(),`email-resend:${id}`,Date.now()).run();
          }
        },
      }),
    ],
  });
}

export default {
  async scheduled(_event: ScheduledController, env: Env) { await flushNotices(env); await flushCompletionEmails(env); await pruneHumanChecks(env); },
  async fetch(request: Request, env: Env, execution?: ExecutionContext): Promise<Response> {
    try {
      const url = new URL(request.url);
      if (env.APP_ORIGIN && url.origin !== env.APP_ORIGIN) {
        if (request.method !== 'GET' && request.method !== 'HEAD') return json({error:'Please open OneChange at its main address.'},403);
        return Response.redirect(new URL(url.pathname+url.search,env.APP_ORIGIN).toString(),308);
      }
      if (url.pathname === '/api/human-check' && request.method === 'GET' && url.searchParams.get('action')!=='vote') return json(humanCheckConfig(env));
      if (url.pathname === '/api/analytics/config' && request.method === 'GET') return json({...analyticsConfig(request, env),meta:metaConfig(request,env)});
      if (url.pathname === '/api/health') {
        await env.DB.prepare('SELECT 1 FROM comparisons LIMIT 1').first();
        return json({ok:true,emailReady:mailReady(request,env)});
      }
      if (url.pathname === '/robots.txt') return new Response(robotsTxt(env.NO_INDEX === 'true'), {headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=300'}});
      if (url.pathname === '/mail' && !isLocal(request,env)) return new Response('Not found',{status:404});
      // Previously issued links also sign in directly, without a landing screen.
      if (url.pathname === "/auth/confirm") {
        const target = new URL("/api/auth/magic-link/verify", url);
        target.searchParams.set("token", url.searchParams.get("token") || "");
        let callback = "/";
        try {
          const requested = new URL(url.searchParams.get("callbackURL") || "/", url);
          if (requested.origin === url.origin) callback = requested.pathname + requested.search;
        } catch {
          // Malformed destinations return to the comparison feed.
        }
        target.searchParams.set("callbackURL", callback);
        return new Response(null, {
          status: 302,
          headers: { Location: target.toString(), "Cache-Control": "no-store" },
        });
      }
      if (url.pathname.startsWith("/api/auth/")) {
        const signInRequest = request.method === 'POST' && (url.pathname === '/api/auth/sign-in/magic-link'
          || url.pathname === '/api/auth/email-otp/send-verification-otp' && (await request.clone().json() as {type?:string}).type === 'sign-in');
        if (signInRequest) {
          if(request.headers.get('origin')!==url.origin)return json({error:'Please refresh and try again.'},403);
          const denied=await protectHumanAction(request,env,'signin');
          if(denied)return denied;
        }
        let auth = authentication(request, env, true, execution);
        if (["/api/auth/email-otp/request-email-change", "/api/auth/email-otp/resend-email-change"].includes(url.pathname)) {
          if (request.method !== "POST" || request.headers.get("origin") !== url.origin) return json({ error: "Please refresh and try again." }, 403);
          const current = await auth.api.getSession({ headers: request.headers, query: { disableCookieCache: true } });
          if (!current) return json({ error: "Sign in to change your email." }, 401);
          if (!mailReady(request, env)) return json({ error: "Email delivery is not configured." }, 503);
          const body = await request.clone().json() as { newEmail?: unknown; otp?: unknown };
          if (url.pathname.endsWith("/resend-email-change")) return resendEmailChange(env.DB, current.user, body.newEmail, (email, code) => deliver(request,env,email,"code",code));
          if (typeof body.newEmail === "string" && await env.DB.prepare('SELECT id FROM user WHERE lower(email)=?').bind(body.newEmail.toLowerCase()).first())
            return json({ error: "That email is already connected to an account. Choose another address." }, 409);
          if (!body.otp) {
            if (!isRecentSignIn(current.session.createdAt))
              return json({ code: "CURRENT_EMAIL_VERIFICATION_REQUIRED", error: "Confirm your current email before changing it." }, 403);
            // Only this request may skip the old-mailbox OTP, based on the server session.
            // The normal pending-change guard, new-mailbox OTP and old-address notice still apply.
            auth = authentication(request, env, false, execution);
          }
        }
        const response = await auth.handler(request);
        if (url.pathname === '/api/auth/email-otp/change-email' && response.ok && !isLocal(request,env)) await flushNotices(env);
        return response;
      }
      const unsubscribe = url.pathname.match(/^\/email-preferences\/([a-f0-9]{64})$/);
      if (unsubscribe) return unsubscribeCompletion(request,env,unsubscribe[1]);
      if (url.pathname === '/api/contact') return contact(request,env);
      if (url.pathname === '/api/billing/webhook') return billingWebhook(request,env);
      if (!url.pathname.startsWith('/api/')) return publicPage(request,env);
      // Reject browser cross-origin mutations; auth endpoints also apply Better Auth's checks.
      if (
        request.method !== "GET" &&
        request.headers.get("origin") !== url.origin
      )
        return json({ error: "Please refresh and try again." }, 403);
      if (url.pathname === "/api/mail") {
        if (!isLocal(request, env)) return json({ error: "Not found" }, 404);
        const email = (url.searchParams.get("email") || "").toLowerCase();
        return json(
          await env.DB.prepare(
            "SELECT kind,body,created_at FROM local_mail WHERE email=? AND created_at > datetime('now', '-10 minutes') ORDER BY rowid DESC LIMIT 1",
          )
            .bind(email)
            .first(),
        );
      }
      const auth = authentication(request, env);
      const session = await auth.api.getSession({ headers: request.headers });
      const postingEnabled = !!session && (env.UPLOADS_ENABLED === 'true' || isLocal(request,env) || (env.PUBLISH_EMAILS || '').split(',').map(email=>email.trim().toLowerCase()).includes(session.user.email.toLowerCase()));
      const createsOrSpends = request.method === 'POST' && (url.pathname.startsWith('/api/generation/') || url.pathname === '/api/billing/checkout');
      if (createsOrSpends) {
        if (!session) return json({error:'Sign in to save your change and purchases.'},401);
        if (!postingEnabled) return json({error:'Posting new changes isn’t available here yet. Please check back soon.'},503);
        if (!(await participation(env.DB,session.user.id)).unlocked) return json({error:'Give ten opinions to unlock your first upload.'},403);
      }
      if (url.pathname === '/api/billing' || url.pathname.startsWith('/api/billing/')) return billingApi(request,env,session?.user ?? null);
      const userId = session?.user.id;
      if (url.pathname === '/api/human-check' && request.method === 'GET') {
        const verifiedUntil=session?.user.emailVerified ? await votingVerifiedUntil(request,env,userId,session.session.id) : 0;
        return json({...humanCheckConfig(env),verified:verifiedUntil>0,verifiedUntil});
      }
      if (url.pathname === '/api/account/completion-emails') return completionPreference(request,env,session?.user);
      if (url.pathname === '/api/generation' || url.pathname.startsWith('/api/generation/')) {
        const result = await generationApi(request, env, userId);
        if (result.ok && userId && request.method === 'POST' && /^\/api\/generation\/[0-9a-f-]{36}\/publish$/i.test(url.pathname)) {
          const created = await result.clone().json() as {id:string};
          const task = publicationCompleted(request,env,userId,created.id);
          if (execution) execution.waitUntil(task); else await task;
        }
        return result;
      }
      const admin = isAdministrator(session?.user);
      if (url.pathname.startsWith('/api/admin/')) {
        if (!userId) return json({error:"Sign in to open the admin dashboard."},401);
        if (!admin) return json({error:"This account cannot open the admin dashboard."},403);
        if (url.pathname === '/api/admin/analytics' && request.method === 'GET') return adminAnalytics(env,url);
        if (url.pathname === '/api/admin/completion-emails' && request.method === 'GET') return completionEmailHistory(env,url);
        if (url.pathname === "/api/admin/reports" && request.method === "GET") return reportQueue(env,url);
        const report = url.pathname.match(/^\/api\/admin\/reports\/([a-zA-Z0-9-]{1,80})$/);
        if (report && request.method === "GET") return reportDetail(env,report[1]);
        if (report && request.method === "POST") return reviewReport(request,env,report[1],userId);
        return json({error:"Not found"},404);
      }

      if (url.pathname === '/api/milestones/claim' && request.method === 'POST') {
        if (!userId || !session?.user.emailVerified) return json({error:'Sign in to see your milestones.'},401);
        return json(await claimMilestone(env,userId,postingEnabled));
      }
      const profile = userId
        ? await env.DB.prepare(
            "SELECT gender,age_range AS ageRange,change_intent AS changeIntent FROM profiles WHERE user_id=?",
          )
            .bind(userId)
            .first<Profile>()
        : null;
      if (url.pathname === "/api/session")
        return json({ user: session?.user ?? null, isAdmin:admin, profile, participation:userId?await participation(env.DB,userId):null, emailChangeRequiresCurrentVerification: !isRecentSignIn(session?.session.createdAt) });
      if (url.pathname === '/api/onboarding/choice' && request.method === 'POST') {
        const raw = await request.text();
        if (raw.length > 4096) return json({error:'Please try that opinion again.'},400);
        const body = JSON.parse(raw);
        const {email} = body;
        const choices = body.choices ?? [{id:body.id,rating:body.rating,responseMs:body.responseMs}];
        if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !validChoices(choices))
          return json({error:'Enter your email and choose up to five different changes.'},400);
        // Availability is checked at claim time. A closed change must not discard
        // the other pending choices or prevent an expired sign-in link being resent.
        return json({token:await choiceToken(env.AUTH_SECRET,email,choices)});
      }
      if (url.pathname === '/api/onboarding/claim' && request.method === 'POST') {
        if (!userId || !session.user.emailVerified) return json({error:'Verify your email to save your opinions.'},401);
        const raw = await request.text();
        if(raw.length>4096)return json({error:'Those saved opinions have expired. You are signed in and can keep voting.'},400);
        const choice = await readChoice(env.AUTH_SECRET,session.user.email,(JSON.parse(raw) as {token?:unknown}).token);
        if (!choice) return json({error:'Those saved opinions have expired or belong to another email. You are signed in and can keep voting.'},400);
        const denied=await protectHumanAction(request,env,'vote',userId,choice.choices.length,session.session.id);
        if(denied)return denied;
        const outcomes=await claimChoices(env.DB,userId,choice.choices);
        // Keep the single outcome for already-open clients using the old contract.
        return json({outcome:outcomes[0].outcome,outcomes,participation:await participation(env.DB,userId)});
      }
      if (url.pathname === "/api/profile" && request.method === "PUT") {
        if (!userId) return json({ error: "Sign in to continue." }, 401);
        const body = (await request.json()) as Profile;
        if (
          !genders.includes(body.gender) ||
          !ages.includes(body.ageRange) ||
          !hasCompleteProfile(body)
        )
          return json({ error: "Please answer all three questions." }, 400);
        await env.DB.prepare(
          "INSERT INTO profiles (user_id,gender,age_range,country,change_intent) VALUES (?,?,?,'',?) ON CONFLICT(user_id) DO UPDATE SET gender=excluded.gender,age_range=excluded.age_range,change_intent=excluded.change_intent",
        )
          .bind(userId, body.gender, body.ageRange, body.changeIntent)
          .run();
        return json({ ok: true });
      }
      const resultsMatch = url.pathname.match(/^\/api\/my-comparisons\/([^/]+)\/results$/);
      if (resultsMatch && request.method === "GET") {
        if (!userId) return json({ error: "Sign in to see your results." }, 401);
        return creatorResults(env, resultsMatch[1], userId, postingEnabled);
      }
      if (url.pathname === "/api/my-comparisons" && request.method === "GET") {
        if (!userId) return json({ error: "Sign in to see your results." }, 401);
        return json({...await library(env, userId), postingEnabled});
      }
      if (url.pathname === "/api/comparisons" && request.method === "POST") {
        if (!userId) return json({ error: "Sign in to post your change." }, 401);
        if (!postingEnabled) return json({ error: "Posting new changes isn’t available here yet. Please check back soon." }, 503);
        const result = await publish(request, env, userId);
        if (result.ok) {
          const created = await result.clone().json() as {id:string};
          const task = publicationCompleted(request,env,userId,created.id);
          if (execution) execution.waitUntil(task); else await task;
        }
        return result;
      }
      const closeMatch=url.pathname.match(/^\/api\/comparisons\/([^/]+)\/close$/);
      if(closeMatch && request.method==='POST') {
        if(!userId)return json({error:'Sign in to manage your change.'},401);
        return closeVoting(env,closeMatch[1],userId);
      }
      if (url.pathname==='/api/feed' && request.method==='GET') {
        const ids=(key:string,max:number)=>(url.searchParams.get(key)||'').split(',').filter(id=>/^[a-zA-Z0-9-]{1,80}$/.test(id)).slice(-max);
        const rows=await env.DB.prepare(`SELECT c.*,
          (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id)+(SELECT SUM(value) FROM json_each(c.baseline)) AS total,
          (SELECT rating FROM votes WHERE user_id=? AND comparison_id=c.id) AS myVote
          FROM comparisons c WHERE status='live' AND moderation_status='visible'`).bind(userId ?? '').all<Comparison & FeedCandidate>();
        const recent=ids('recent',3).flatMap(id=>rows.results.filter(c=>c.id===id));
        // Only the existing loopback-only testing mode can browse owned/rated changes.
        // Vote writes still enforce ownership and one saved vote per person.
        const preview=isLocal(request,env) && url.searchParams.get('preview')==='1';
        const ordered=orderFeed(rows.results,userId,ids('seen',200),recent,Date.now(),Math.random,preview).slice(0,20);
        return json(await Promise.all(ordered.map(item=>summary(env,item,userId))));
      }
      const imageMatch = url.pathname.match(/^\/api\/comparisons\/([^/]+)\/image\/(original|edited)$/);
      if (imageMatch && request.method === "GET") return serveImage(env, imageMatch[1], imageMatch[2], userId, admin);
      if (url.pathname === "/api/comparisons" && request.method === "GET") {
        const items = await env.DB.prepare(
          "SELECT * FROM comparisons WHERE status='live' AND moderation_status='visible' ORDER BY position",
        ).all<Comparison>();
        return json(
          await Promise.all(
            items.results.map((item) => summary(env, item, userId)),
          ),
        );
      }
      const match = url.pathname.match(
        /^\/api\/comparisons\/([^/]+)(?:\/(vote|report))?$/,
      );
      if (!match) return json({ error: "Not found" }, 404);
      const item = await env.DB.prepare("SELECT * FROM comparisons WHERE id=?")
        .bind(match[1])
        .first<Comparison>();
      if (!item || item.status !== "live" || item.moderation_status === "removed")
        return json({ error: "This change isn’t available." }, 404);
      if (match[2] === "vote" && request.method === "POST") {
        if (!userId) return json({ error: "Sign in to save your vote." }, 401);
        if (item.owner_id === userId) return json({ error: "You can’t vote on your own change. Other people can give their opinions." }, 403);
        if (!session?.user.emailVerified) return json({error:"Verify your email before voting."},403);
        const { rating, responseMs } = (await request.json()) as { rating: number; responseMs?: unknown };
        if (!Number.isInteger(rating) || rating < -1 || rating > 1)
          return json({ error: "Choose Original photo, No preference, or Proposed change." }, 400);
        const denied=await protectHumanAction(request,env,'vote',userId,1,session.session.id);
        if(denied)return denied;
        await env.DB.prepare(
          "INSERT INTO votes(user_id,comparison_id,rating,response_ms) VALUES (?,?,?,?) ON CONFLICT(user_id,comparison_id) DO NOTHING",
        )
          .bind(userId, item.id, rating, voteDuration(responseMs) ?? null)
          .run();
        return json({...await summary(env, item, userId),participation:await participation(env.DB,userId!)});
      }
      if (match[2] === "report" && request.method === "POST") {
        const { reason } = (await request.json()) as { reason: string };
        if (!reasons.includes(reason))
          return json({ error: "Choose a reason." }, 400);
        await env.DB.prepare(
          "INSERT INTO reports(id,comparison_id,user_id,reason) VALUES (?,?,?,?)",
        )
          .bind(crypto.randomUUID(), item.id, userId ?? null, reason)
          .run();
        return json({ ok: true });
      }
      if (!match[2] && request.method === "GET")
        return json(await summary(env, item, userId));
      return json({ error: "Not found" }, 404);
    } catch (error) {
      if(error instanceof Error && error.message.includes('profile_required'))return json({error:'Three quick questions, then keep the opinions coming.'},428);
      if(error instanceof Error && error.message.includes('ineligible_vote'))return json({error:'This change is no longer open for votes.'},404);
      console.error(error instanceof Error ? error.message : "Request failed");
      return json({ error: "That didn’t go through. Please try again." }, 500);
    }
  },
};
