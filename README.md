# One Change

The canonical app, product brief, and design references live here. SPEC.md tracks Completed, In progress, Planned — not started, Open decisions, and Deferred work. Its implemented baseline follows the verified app; its future requirements do not imply implementation or deployment approval.

- Live production: https://onechange.me · [Staging](https://one-change-staging.lancecj-github.workers.dev) · [Private GitHub](https://github.com/ljonespwc/one-change)
- Hosting and release commands: [RELEASE.md](RELEASE.md)
- Product brief and build tracker: [SPEC.md](SPEC.md)
- Selected direction: [DESIGN.md](DESIGN.md)
- Working rules: [AGENTS.md](AGENTS.md)
- Visual verification: [design-qa.md](design-qa.md)

## Run locally

Node 22.16+ and npm are used for this build.

```sh
npm install
npm run db:migrate
npm run dev
```

Open http://127.0.0.1:3436. The dev server binds to loopback. Votes, profiles, authentication sessions, reports, uploaded source photos, framing, and comparison history persist in `.wrangler/state`. D1 stores the records; local R2 stores the photos. Restarting the server preserves them. `npm test` checks vote eligibility, counting, publication limits, and replacement rollback; `npm run build` checks TypeScript and produces the Cloudflare build.

`.dev.vars` is ignored and contains a fresh app-specific `AUTH_SECRET` plus `LOCAL_EMAIL=true`. Never commit it. On a new checkout, create those values before starting. The D1 binding uses a local placeholder ID; no Cloudflare account or remote database is needed.

## Implemented

The interface now leads with the creator’s question, without decorative eyebrows or sign-in arrows. Pending votes remain visible through onboarding. Creator steps use concise instructions and keyboard-accessible photo selectors; sharing puts Copy link and Send to a friend above the preview. Rules, reset dates, consent and private-result explanations remain readable. See design-qa.md for the verified journeys.

Responsive Wanderlight interface with a prominent comparison headline, framed photos, and playful pastel response controls; eleven bundled comparison pairs plus uploaded comparisons; exactly five ratings; first-vote email link/code and three-question profile; explicit vote confirmation after onboarding; persistent one-vote-per-account/comparison with editing; five-category results with animated colour bars and reaction faces; springy edit-card, travelling-border and translucent-colour feedback; playful response labels and a prominent total-votes badge; short rotating acknowledgement; Next/Skip; stable comparison URLs; Copy link/native sharing; report submission; profile editing and sign-out.

The approved Soft sculpted Blender characters are now integrated locally: larger animated voting buttons, a transparent character over the edited-photo wash, and matching faces in result distributions. Saved votes trigger the facial response; reduced motion uses static poses and immediate results. The new assets and browser checks are recorded in SPEC.md (C32) and design-qa.md. This character integration is deployed to staging and production; see the 25 November release in RELEASE.md. Sharing stays centered directly beneath the photos before and after voting. Below it, the question and five choices smoothly give way to a centered Next change button, with the chart underneath. Repeat voting keeps Next change between sharing and the five choices. The same order applies on phones, with full-width Next change; reduced motion swaps immediately.

## Participation and feed

An empty feed keeps the photo-led visual style: existing fictional hairstyle imagery, a clear no-new-looks message, refresh and site-sharing actions. First-time visitors see “Small change. Big opinions.”; returning visitors see the caught-up headline. Eligible creators can go to Get opinions or their existing results. No decorative image is added as a votable look, and the ten-vote rule is unchanged.

Ten distinct saved eligible votes unlock a new account’s first upload; earlier votes count and existing creators retain access. The first publication spends one earned ten to start at a 110-vote feed threshold. Each later ten can be claimed once on the live look, up to 200. Unspent credit is banked without expiry locally; replacements cannot reuse it. Shared links accept votes after feed exit. The upper bar shows remaining contributions and the earned action, without technical limit/total text.

`/api/feed` excludes own/rated/retired/completed/visit-seen looks. Local Repeat voting can include owned and previously rated live changes for previewing; the server permits this only on loopback with its existing development flag. Closed, capped and visit-seen changes remain excluded, and vote-write rules stay unchanged. Initial-100 needs precede extension traffic; shortfall and age set priority, with soft variety penalties for the last three change categories/creators and small random tie-breaks. Exact URLs remain independent of feed selection. There is no guarantee deadline or selected-audience workflow yet.

Migrations `0005_participation.sql` and `0006_voting_samples.sql` preserve existing data and add the participation rules plus eight zero-baseline fictional pairs. `npm test` runs 25 checks including hosted schema parity and email isolation. After `npm run build`, `node tests/participation-http.mjs` exercises the built Worker with disposable D1/R2, including upload, concurrent claims, cross-client state, the cap, owner-only closing, safe retries and concurrent vote/close; it never opens `.wrangler/state`.

## Paired-photo navigation

Next change and Skip preload both incoming photos, then move the question/photo pair together with a short depth transition. The stage smoothly adjusts between square and portrait framing without stretching either crop; sharing stays centered below it. Reduced motion swaps immediately. Failed or slow loads retain the current pair, and navigating elsewhere cancels pending work. Normal voting, Skip and local Repeat voting use the same path. Released to staging and production on 25 November; see C40 in SPEC.md and the photo-transition release in RELEASE.md. The Repeat voting feed exception remains local only. Idea 5’s travelling vote reaction is deferred. See C38 in SPEC.md and the 25 November paired-photo entry in design-qa.md.

## Gentle encouragement after skipping

After five consecutive explicit skips in the current app visit, the next unrated comparison shows a small, dismissible reminder above the five responses: “Got a take on this one? Your honest opinion could help [name] decide.” Skip stays available. Dismissing the reminder keeps it quiet until a vote starts a fresh cycle. A successful vote, including Toss-up, clears the counter; a failed save or abandoned sign-in does not. Local Repeat voting previews also clear it so the interaction can be tried without saving votes. Next, navigation, and reporting do not count as skips. Nothing is stored in the database; a full reload starts a fresh visit.

## Creator flow

The header has Give an opinion, Get opinions, Your results, and Your Account (or Sign In). Internal navigation retains the loaded app and session, including empty-feed recovery and query-bearing create/results URLs, with browser Back/Forward support; it does not reload scripts or repeat session checks. Navigating away from an unfinished creation asks before discarding the draft. `/create` requires the one-time ten-vote unlock for new creators, then signs in before selecting photos, accepts separate JPG/PNG/WebP files up to 8 MiB each, and offers Portrait (3:4) or Square (1:1). Landscape input files are accepted and framed into one of those shapes; landscape display is not yet offered. Both upload areas accept a single dropped image as well as Choose photo, including replacement of an existing image. The target highlights while dragging over it; dropping files elsewhere does not navigate away. File-picker and drop paths share the same validation. Each photo supports pointer/touch dragging, arrow-key adjustment, zoom with a live percentage for matching the two photos, and Reset. Both photos share the chosen ratio; the approved crop stays the same across desktop, phone, history, and shared links. Source files are retained, with normalized crop metadata in D1.

The photo step asks for a real original of the creator and no nudity or sexual content. The final preview asks whether only the intended feature changed and whether framing/pose/lighting are comparable; Check my photos returns to framing without discarding the draft. These reminders do not run an AI detector or moderation service.

The creator provides a public first name/nickname, one change, and an editable question. A blank-change ChatGPT prompt and idea chips help with externally generated edits. Desktop/phone previews precede explicit photo/public-sharing confirmation. New comparisons start at zero votes and use immutable UUID URLs. Owners see their results directly and cannot vote on their own comparison, in normal voting. Local Repeat voting also works on an owned comparison, previews one response without saving it, and clears on leaving or refreshing.

`/your-comparisons` separates the account's current and past comparisons, with refresh, sharing and clear feed/link-only/closed status, all five result counts/percentages, and links for active comparisons. Replacing a live comparison requires explicit acknowledgement; the old comparison and its final counts stay in private history. Its public page and image routes stop serving. Retirement and insertion use one D1 batch, so failed publication leaves the previous live comparison intact. Retried publication with the same ID returns the saved comparison instead of using another allowance.

**Close voting** is available on live cards and full owner results. Confirmation stops feed/shared-link voting, keeps photos/results private and frees the live slot. It does not refund posting usage or spent extension credit, and there is no reopening control. Only the owner can close that exact ID; repeats are safe and cannot close a newer replacement. Public pages and image endpoints stop serving the look. Closed/missing shared URLs explain unavailability and offer Give another opinion. A vote racing with closure either saves first or receives an unavailable response.

Lance selected two Free publications per UTC calendar month, with one live look at a time. Closing, replacing or reaching 100 votes does not refund publication allowance; failed requests and retries do not consume it. The existing three-publications-per-rolling-24-hours guard remains across month boundaries. Premium allowances remain undecided. Limits and self-vote/retired-vote exclusions are enforced in D1 as well as the request handler.

Your results and all creator steps show remaining monthly posts and reset times. When either existing cap applies, the server returns the next permitted posting time; the UI displays it locally and refreshes availability when due. UTC calendar months and rolling 24-hour boundaries remain the rules. If both block posting, the later time wins. Prepared photos stay available, but the final post action is disabled while capped. Replacement is explained before selecting photos and confirmed before posting.

The local R2 binding remains emulated. Independent hosted staging and production D1/R2 resources are configured in RELEASE.md. Hosted uploads require an explicit pilot email allowlist, currently empty; local uploads require the local flag and loopback hostname. Server checks cover authentication, origin, total request/file size, MIME/signatures, and crop bounds. Image decoding/dimensions are checked in the browser; production media sanitization, metadata stripping, and moderation remain launch work. No paid generation or billing control is presented as functioning.

The creator/results HTTP suites explicitly prepare their own already-unlocked creator accounts; the participation suite tests earning access. `node tests/creator-http.mjs` exercises the local end-to-end API with separate test accounts and retires only its own test comparisons afterward. It preserves the existing fixture votes. Tests include racing replacements, idempotent retry, owner privacy, image access after retirement, and daily/monthly limits.

The app uses React/TypeScript, Vite, a Cloudflare Worker, D1 (SQLite), and Better Auth. This takes the Workers/D1 and passwordless patterns from Wanderlust without its Next/OpenNext layer, live resources, or travel data. Local fonts are Jakarta, licensed under OFL in `public/fonts/OFL.txt`.

## Results, sharing, and account email

From **Your results → See results**, open `/your-comparisons/<id>` for a dedicated owner-only view, including retired looks. It shows saved totals, every response, a descriptive result summary, and private Gender/Age/Country breakdowns. Each field waits until every populated group has at least 10 responses; otherwise the whole field is withheld to prevent subtraction from exposing a small group. No individual votes/profiles or cross-filters are returned. Public `/c/<id>?view=results` shows overall totals with a route back to voting; `/c/<id>` keeps the usual vote-first presentation.

**Send this change to a friend** or **Share results** opens opinion-request and result-snapshot cards. The request card has no totals. The result card includes all five responses, the vote count, and a capture time; its link opens current results. Uploaded photos retain their saved framing. PNGs are rendered in the browser with bundled fonts (1200 × 1500 portrait; 1200 × 1330 square). Sharing fetches saved counts, so Repeat voting previews never enter the card. Copy, download, and native URL/file sharing are available according to browser support. Localhost links remain local. Hosted HTML includes crawler metadata and an edited-photo preview; a generated paired social preview remains unimplemented.

Share One Change in the footer opens a general-site invitation with a 1200 × 1200 PNG using the fictional Jules pair, a root URL into voting and native sharing where supported. It stays separate from exact-look/result sharing. Links use the current origin; onechange.me now serves production. No referral tracking or invitation email is implemented.

**Your Account** opens `/account`, with profile editing and save confirmation, inline email changes, a link to Your results, and sign-out. A Premium section below the account controls shows AI image creation, more live changes, and audience selection as grey cards with coloured disabled Upgrade buttons. The coloured Upgraded presentation is ready for future entitlement wiring; payments and paid capabilities remain unconnected. This account-page change is deployed to staging and production.

**Your account → Change your email** checks the current mailbox and then the new mailbox with six-digit codes. Both stages use the private inbox locally and Cloudflare email on the hosted environments. The new address is normalized and verified before changing the existing account; an occupied address is rejected without merging. The same account ID retains profile, votes, comparison ownership, and allowances. Migration `0003_email_change.sql` guards the update and atomically invalidates older pending credentials and writes the old-address notice. `0004_notice_copy.sql` updates only the wording of future notices; existing messages, guards, and cleanup rules are preserved. Resending a new-address code requires the still-valid, recently verified change, respects a 60-second cooldown, rotates the code, and does not extend the original 10-minute window. Better Auth verifies the code with the existing five-attempt limit. Account recovery without access to the old mailbox remains unimplemented.

All app modals now use the voting page's soft colours and tactile controls. Native dialog keyboard containment, Escape/close, focus return, and reduced-motion support remain intact. Newly selected modal purposes receive heading focus. The browser owns its native reload/leave warnings.

`npm test` includes the results/privacy and email-change database checks. Prefer `node tests/account-http.mjs` for a fully disposable account/results/email integration check. The older `node tests/night-http.mjs` uses separate accounts and comparisons in the running local app to verify creator access, demographic suppression, same-account email changes, resends, invalidated credentials, private retired results, and cross-client continuity. It retires only its own test comparisons and compares all pre-existing live vote counts before and after. It intentionally does not send external email or exercise live sharing services. Repeated integration runs can hit the real authentication rate limit; let its one-minute window expire rather than weakening it.

## Repeating votes locally

**Repeat voting** starts off in a fresh localhost/loopback browser and preserves an explicitly saved on/off setting. Start voting in the unlock flow switches it off so progress uses saved votes. It earns no unlock or extension credit. The five responses remain available after each click. Each response replays the motion and previews one replacement vote in the results; none is sent to the vote-saving endpoint. Refresh, navigation, or switching it off clears the preview. Turning it off returns to normal persistent voting and the account's actual saved vote. Sign-in and profile requirements still apply. The switch is not rendered on public hostnames.

## Optional sound

**Sound** starts off and remembers its setting in this browser. Turning it on previews a quiet two-note cue; votes play a brief variation and Next/Skip a softer tap. Audio is synthesized locally through Web Audio, with no external assets or requests. Switching it off stops the audio. Browser audio restrictions never prevent voting.

## Fixture and transport notes

On 25 November, Lance explicitly authorized adding selected local comparisons to OneChange.me. Production now includes Tina plus Maya, Marcus, Priya, Owen and Elena. All six started at zero; subsequent votes are live activity. Tina’s source images and saved portrait framing were copied, and her look belongs to Lance’s existing production account. Its existing local creator access was retained without copying qualifying votes or credits. The five fictional pairs use the already-deployed image assets. Local data and staging were not changed; hosted upload gates remain closed. The six-look inventory alone is insufficient for a new account to complete the ten-distinct-vote unlock. See RELEASE.md for the verified import.

The local UI deliberately has no design/sample/temporary labels or caveats, at Lance's explicit request. Nina, Theo, Maya, Jules, Marcus, Priya, Owen, Elena, Sam, Ruth and Alex are fictional AI-generated adults. Each PNG/WebP contains an original/edit diptych, displayed with matching CSS crops. Generation prompts are preserved in `asset-provenance/`. Nina starts with counts `[5,10,25,40,20]`, Theo with `[9,18,31,28,14]`, and Maya with zero. The eight newer pairs start at zero; their prompts are in `asset-provenance/participation-samples.json`. These are fixtures, not real users or participation; actual locally saved votes are added to those baselines.

Email verification uses Better Auth with actual expiring credentials and sessions. In local development, delivery goes to local D1. Hosted delivery is enabled through this app’s verified hello@onechange.me sender; a real staging code reached Gmail with SPF/DKIM/DMARC passing. See RELEASE.md for remaining hosted acceptance checks. The Open email link appears only locally and opens the development message. Clicking the magic link signs in and returns directly to the comparison, with no intermediary confirmation screen. Previously issued links also redirect directly. Codes can be entered in the original window. A real production code login, saved profile, reload/deployment continuity and sign-out passed on 24 November. Invalid/expired magic-link callbacks show a fresh-link/code recovery prompt and keep the intended page. `/api/mail` requires both the private local flag and a loopback host. Cloudflare hosting is configured independently. Paid generation and payments remain unconnected.

Premium plans, built-in generation, the 100-vote guarantee workflow and moderation operations remain unbuilt. Reporting stores a review request and does not automatically ban or remove content. Hosted HTML now includes exact-look social metadata; the edited photo is the uploaded look’s preview, and its link shows both photos. Generated PNG cards and Copy link remain available. Social-platform previews, production magic-link and account-email-change completion, physical-phone sharing, pointer/touch drag-and-drop, and clipboard transfer into another app still need hands-on validation. Browser file selection, keyboard crop/zoom, preview, draft preservation and publication now pass on disposable data. Production code sign-in and staging inbox delivery are verified. Disposable integration/browser QA covers saved voting, ten-vote unlock, earned extensions, results, sharing cards and closure; see design-qa.md for the exact coverage and limits.

Canonical path: `/Users/lancejones/projects/one-change-comparison-app`. The attached ChatGPT/Codex folder is an entry point, not a second source tree.

## Product wording

**Humans Helping Humans** sits beneath the current wordmark across the site, with the same tagline on branded share cards and in default metadata. The current logo is retained pending a separate design pass.

The product noun is **change**. Navigation uses **Give an opinion**, **Get opinions**, and **Your results**; the next action is **Next change**. Pages, dialogs, notices, account copy, accessibility labels, share cards and metadata use the same vocabulary. The voting question retains “how does the change look?” Photo labels are **Original** and **Proposed change**, with the purple styling preserved and the sparkle removed. Uploads accept a real or AI-edited second photo; the optional ChatGPT prompt remains available. Internal comparison/look identifiers, stored user content and historical emails are unchanged. This wording update is deployed to staging and production.
