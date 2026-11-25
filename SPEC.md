# One Change — product brief and build tracker

Version 3.0 · Two-look Free allowance agreed on 24 November 2026

Canonical project: `/Users/lancejones/projects/one-change-comparison-app`. The product is One Change; Lance registered `onechange.me`.

## How to use this brief

This is the current product brief and status tracker, not a running transcript. Lance's latest decisions take precedence. For an implemented feature, the verified application is the baseline; old proposals and mockups do not override it. A known defect or unfinished requirement should be recorded as outstanding work, not silently adopted as intended behaviour.

**Completed** means implemented, with the environment, evidence and limits stated in the row and section 6. Local completion does not imply hosted verification; deployed infrastructure does not imply public-launch readiness. **In progress** means implementation has actually started. **Planned — not started** identifies retained requirements awaiting implementation. **Open decisions** identifies choices that still need an answer. **Deferred** identifies ideas outside the present scope. Do not use both “done” and “completed” as separate statuses.

Keep each tracked item in one status category. Move its row when work starts or finishes, update the relevant behaviour below, and record verification. Split a partly implemented feature into its completed and outstanding portions. Add new requests to the appropriate category; do not append another competing description of the product.

The hosting work records Lance’s explicit authorization for independent Cloudflare staging/production, real authentication email, GitHub and connecting onechange.me. Both hosted Workers and clean D1/R2 resources now exist; the source is in a private GitHub repository. Local photos, accounts and seeded counts have not been transferred. Cloudflare is active, onechange.me serves the production app over HTTPS, www redirects to it, and a real staging sign-in code reached Lance’s Gmail inbox from hello@onechange.me with SPF, DKIM and DMARC passing. A real production email-code session, saved profile, reload/deployment continuity and sign-out are now verified. Production navigation and invalid-link recovery fixes passed staging and live browser checks. See RELEASE.md for exact current state. The existing product baseline remains intact. Premium, targeting, guarantee operations, referrals and paid generation are still unbuilt.

## 1. Product and settled direction

A person shows a real photo of themselves beside an AI edit with one appearance change. Other people rate the **edit relative to the original**. A shared URL opens that exact comparison, then invites people to vote on more, share, or try a change themselves.

- This is a responsive website for desktop and phones. No app download is required.
- Humans provide the opinions. AI can make the alternative image or support operations; it never supplies votes or decides the result.
- The experience should be useful, fun, and easy to share. Participation, repeat visits, and sharing guide decisions, but retention and virality have not been established.
- Use one real original, one labelled AI edit, and one declared change. The creator need not promise to make the change in real life.
- Keep the photos equally prominent. The original is a reference, not a second voting target. Do not score a person's attractiveness.
- Browsing, skipping, and sharing are open. Voting requires an email-verified account and three profile answers. Creating uses that same account. Ten valid votes on different looks unlock the first upload once per account, with saved progress across devices; those first ten votes also earn the first look’s one-time feed extension to 110.
- Keep all five opinions equally valid. Neutral ratings count; skips and reports do not. Negative ratings are not moderation penalties. One person’s opinion has one vote’s weight: no five-vote “super voting,” paid multipliers, or referral-based vote weighting.
- Free users have one live comparison and two new publications per UTC calendar month. Every published look uses one allowance; closing, replacing or reaching 100 votes does not refund it. More submissions must remain bounded, including paid submissions. Replacement must be explicit and preserve previous results.
- The three intended Premium capabilities are **built-in ChatGPT/OpenAI-based image generation**, **more simultaneous live looks**, and **audience targeting by gender and/or age group**. Pricing and packaging remain open; these need not be three separate subscriptions.
- The initial guarantee is **100 valid human votes within 48 hours**, for accepted **full-audience looks only**. Any selected audience is excluded, with that exception explained before upgrade/payment and publication.
- A look leaves the regular feed at **100 total valid votes** by default. Its shared link stays available for eligible people to vote, with **no hard lifetime vote cap**. Giving **10 valid votes on other looks raises one look’s feed limit by 10**, up to **200**; those extensions have no additional timed guarantee.
- Feed sequencing should prioritize looks needing votes and balance that need with variety, fair exposure, and continued participation. The unlock, extensions and initial sequencing are implemented locally; Premium and guarantee operations remain planned.
- Planned referrals reward ten new people who verify their email and cast a first valid vote with a bounded generation credit and a visible account achievement. Invitations can link to the site or a specific look; optional progress digests bring creators back when results change.
- Planned premium generation accepts the original photo plus one optional private reference image, with instructions identifying the single feature to borrow. The creator previews and approves the edit before posting.
- Wanderlight is the selected style, with Airwave's voting-page text arrangement: Jakarta type, white surfaces, navy text, blue actions, restrained violet/coral accents, and softly coloured response controls. Use the actual app and [DESIGN.md](DESIGN.md), not generated-image mistakes, as the design baseline.
- Copy is concise, conversational, clear, and lightly playful. Avoid “perspective” and clever labels that hide an action. Buttons name the next step. Omit decorative eyebrows, redundant small notes and arrow icons on sign-in actions. Keep necessary instructions and consequences readable. Keep technical notes and sample/prototype/temporary labels out of the product UI.

### Product copy

Use **look** for a posted original/AI-edit pair, **change** for the specific difference people rate, and **results** for the saved votes. Keep the photo labels **Original** and **AI edit**. Voting is still a vote; the five selected response labels and their meanings stay unchanged.

Use the selected navigation names wherever a control names those destinations: **Rate a Look**, **Try a Look**, **Your Results**. Related actions include **Next look**, **Share this look**, **Preview your look**, **Post my look**, and **View this look**. **Send this look to a friend** opens the current pair’s sharing panel; opinion and result modes explain their own destinations. Use **Voting closed** for past posts. Keep counts, replacement consequences, and reset times explicit. Internal route/type/database names may retain “comparison”; that word is not a competing label in product copy.

Check supporting pages, dialogs, empty/loading/error/success states, accessible names, and share images whenever navigation terminology changes. UI copy uses sentence case, with the selected navigation names capitalized when naming destinations. Do not add a service or guarantee through copy: reports are saved, not promised an unimplemented review workflow. Historical stored emails are preserved; new email-change notices use photos/votes/results wording.

## 2. Build tracker

### Completed

| ID | Completed work | Current result / source |
| --- | --- | --- |
| C01 | Responsive comparison and navigation | Equal photo pair, five response controls, Rate a Look/Try a Look/Your Results/Your Account navigation in title case, fast internal page changes and browser history. `src/App.tsx`, styles. |
| C02 | Saved voting and results | One saved vote per account/comparison, vote editing, all five counts/percentages, zero/small/mixed/tied/majority summaries, owner self-vote exclusion. Worker and migrations. |
| C03 | Email sign-in and profile | Real local sessions, magic link or six-digit code, direct link return and automatic original-tab session check without a manual sign-in-completed button, three saved/editable profile answers, first-vote confirmation. Local delivery uses the private development inbox; hosted delivery is C27. |
| C04 | Vote feedback and sound | Rotating acknowledgements, springy edit card, travelling border, 35% colour wash with matching corner reaction face, an 800 ms expanding results reveal, larger Next look button, optional sound and reduced-motion support. |
| C05 | Local Repeat voting | Replays interactions using one in-memory preview vote without changing saved votes. Starts off in a fresh browser; an explicit saved preference is preserved. Previews earn no progress. |
| C06 | Skip encouragement and report submission | Dismissible reminder after five consecutive skips; no hard limit. Reports are stored with a reason. Review/removal operations are outstanding in N04. |
| C07 | Photo upload and framing | File picker and drop zones, Portrait/Square, independent drag/zoom/reset, visible zoom percentages, keyboard movement, saved crop metadata. |
| C08 | Creator question, prompt, and preview | Public nickname, one change, editable question, copyable blank-change ChatGPT prompt, idea chips, desktop/phone preview, consent before posting. |
| C09 | Persistent publication and safe replacement | Local D1/R2 storage, new comparison ID and zero-start votes, enforced free limits, explicit replacement, rollback on failure, duplicate-request handling. |
| C10 | Private comparison history and results | Active/past comparisons, owner-only result pages, preserved retired results, public current-results route, refresh and sharing. |
| C11 | Private grouped results | Gender/Age/Country distributions, one field at a time; entire view withheld if any populated group has fewer than 10 votes. |
| C12 | Comparison/result sharing | Send this look to a friend beside Next; exact URLs, copy confirmation, downloadable PNG request/result cards, native share when supported; recipient can continue into voting. Hosted metadata is C25; external-platform/phone sharing checks remain N07. |
| C13 | Account email change | Verify current then new mailbox, retain account/history/votes/allowances, reject occupied addresses, invalidate old pending credentials, queue a notice to the old mailbox. Hosted delivery is C27. |
| C14 | Modals and conversational copy | Consistent playful sign-in/profile/confirmation/share/report/account/email panels. Consistent look/change/results vocabulary across pages, modals, share cards, accessible labels, and user-facing errors. “Help someone else decide” → “Rate a Look.” |
| C15 | Local Cloudflare-compatible foundation | React/TypeScript/Vite, Worker, D1, local R2, Better Auth, eight migrations and automated checks. Local state stays independent of the hosted resources under C24. |
| C16 | Ten-vote first-upload unlock (formerly N13) | Ten distinct saved eligible votes unlock creation once per account; progress survives devices/email changes. Clickable navigation, explanation dialog, countdown and server/database enforcement. Existing creators retain access. |
| C17 | Feed limits and earned extensions (formerly N12) | Default feed exit at 100; first eligible publication automatically uses its first earned ten for 110. Later tens can be claimed once, up to 200 per look, with concurrent/stale-request protection. Shared links remain open. |
| C18 | Initial feed ordering | Excludes owned/rated/retired/completed/visit-seen looks. Initial-100 needs precede extensions; shortfall and age influence order, with change/creator variety and small random tie-breaks. Deadline/audience integration and outcome tuning remain N08. |
| C19 | Additional local voting inventory | Eight fictional AI-generated pairs with distinct changes and zero baselines; existing photos and saved votes retained. Twelve live looks after QA cleanup; availability varies with account votes and thresholds. Provenance in `asset-provenance/participation-samples.json`. |
| C20 | Creator status and free posting allowances | Two Free posts per UTC month, one live at a time; closing/replacement does not refund usage. Implemented locally, on staging and in production; release status is in RELEASE.md. Current/past look sections, clear feed/link-only/closed states, refresh/share actions, remaining monthly posts and exact next-post/reset times on results and upload pages. Both existing caps block publication; prepared photos stay available. |
| C21 | Share One Change (formerly N09) | Separate site invitation dialog, 1200 × 1200 downloadable PNG, copy confirmation, native share when supported and root URL into voting. Uses fictional bundled imagery and the current host; individual-look sharing remains exact. |
| C22 | Close voting and keep results (split from N06) | Owner-only action from history or full results, explicit confirmation, preserved private photos/results, freed live slot and stopped public voting/image access. Retries are safe; usage and spent credits are retained. Old URLs explain unavailability and lead back to voting. No deletion or reopening. |
| C23 | Upload quality guidance (split from N04/N05) | Real-original and non-explicit photo rules before upload; final one-change/framing review reminder and Check my photos return action. No automatic detector or enforcement claim. |
| C24 | Isolated hosted foundation (split from N10) | Own private GitHub repository and passing CI; separate staging/production Workers, D1, private R2 and app secrets; clean hosted migrations exclude local fixtures/accounts/votes. Staging responds on workers.dev; production responds at onechange.me, with its alternate hosts redirected. Release and rollback commands are in RELEASE.md. Hosted uploads are closed pending pilot/launch readiness; this is not a public product launch. |
| C25 | Server-rendered sharing metadata (split from N07) | Exact-look title, description, canonical URL and OG image served before JavaScript. Uploaded looks preview the edited photo; the destination shows both. Closed/missing looks return 404 without their personal metadata. Generic homepage metadata is verified live; populated-look/retirement and escaping checks use disposable data. Social-platform and physical-phone rendering remain N07. |
| C26 | Domain and release connection (formerly N10/D01) | GoDaddy delegation saved; Cloudflare zone active. After Lance’s explicit confirmation, only the two parking A records and www CNAME were removed. onechange.me and www custom domains attach to production; HTTPS and path/query-preserving redirects verified. DMARC and _domainconnect preserved. Resources, deployment/rollback and verification are in RELEASE.md. |
| C27 | Hosted authentication email (split from N07) | hello@onechange.me verified, sender-restricted bindings enabled in staging and production. A real staging code arrived in Gmail with SPF/DKIM/DMARC passing. Link/code/account continuity and notice retries pass disposable tests; no hosted OTPs in the local inbox. A real production email-code session, profile persistence and sign-out passed. Live magic-link/account-change and physical-device checks remain N07. |
| C28 | Photo-led empty voting feed | New visitors see “Small change. Big opinions.” and a decorative, equal-size hairstyle pair from existing fictional brand imagery. Clear no-new-looks status, refresh and invitation actions; returning participants get saved-progress copy and creator/results actions when eligible. Zero-progress empty feeds omit the unlock banner. Desktop/390/320 px and reduced-motion checked; deployed to staging and production. No accounts, looks or votes were added. |
| C29 | Empty-feed navigation and sign-in recovery | Rate a Look and recovery actions now reach the empty voting page from results/create/unavailable links; Back/Forward remains correct. Query strings no longer break create/results routes. Invalid/expired sign-in links reopen sign-in with clear recovery copy and remove the error query. An account link to the current page closes its modal. Staging and production browser checks passed; see design-qa.md. |
| C30 | Clearer onboarding, creation and sharing | Removed decorative eyebrows, redundant small notes and arrows from sign-in controls. Pending ratings stay visible through sign-in/profile; code fallback preserves the email. Creator copy is shorter, photo selectors are keyboard-accessible buttons, and sharing puts copy/send actions above the preview. Meaningful rules, confirmation and privacy messages remain readable. Local and staging checks passed; released to production after Lance’s explicit approval. See section 6 and RELEASE.md. |

### In progress

| ID | Work | Current implementation work |
| --- | --- | --- |
| N07 | Hosted sign-in and sharing acceptance checks | C27 completes sender setup and live staging inbox delivery; C25 completes metadata. Production email-code login, saved profile, reload/deployment continuity and sign-out now pass. Remaining: complete real hosted magic-link and account-email-change flows, verify another physical device, and check native sharing/social-platform previews with an approved hosted look. Browser file selection, keyboard framing/zoom, draft preservation, preview and publication now pass on disposable data. Pointer/touch drag-and-drop and physical-device acceptance remain. Disposable tests cover account changes, upload/storage/framing and cross-client continuity. |

### Planned — not started

These are retained requirements or unfinished parts of existing flows. Their presence here does not authorize connecting services, charging money, or deploying.

| ID | Work | What remains / completion condition |
| --- | --- | --- |
| N01 | Built-in premium image generation | ChatGPT/OpenAI-based generation: original plus one optional private reference image, the feature to borrow, one-change request, disclosed cost, progress/failure/retry, saved preview, framing and approval before posting. Test reference fidelity; choose integration/model under D06. No generation on votes, views, shares, or crop adjustments. Section 4 records the proposed option/refinement flow and dated cost assumptions; N01 remains not started. |
| N02 | Premium and complete allowance experience | Bounded monthly usage, more simultaneous live looks, upgrade/renewal/cancellation/expiry, Premium usage/expiry states and a safe replacement/Premium choice. Free allowance presentation is completed under C20. Pricing, packaging of the three paid capabilities, and final caps need D02. |
| N03 | 100 votes in 48 hours — full audience only | Recruit and measure voter capacity; admission limits, valid-vote handling, deadlines, routing, simple operations view, progress and missed-deadline remedy. Exclude every selected audience and disclose that before upgrade/payment and publication. No guarantee workflow is implemented. See D03 and section 4. |
| N04 | Moderation and authenticity workflow | Report review, temporary restrictions, restoration/removal/account consequences and associated warnings; handling misleading originals and multi-change edits. Upload rules are C23. Reporting alone saves a record. Review method and any screening tool need D04. |
| N05 | Media and comparison-quality readiness | Server-side image decoding/sanitization, metadata handling, file cleanup/retention, and evaluation of ordinary photo/AI-edit pairs for unintended differences. The extra-change review reminder is C23; basic upload validation is C07/C09. |
| N06 | Deletion, retention, and account recovery | Photo/account deletion and retention rules; recovery if the old mailbox is inaccessible. Independent closing of voting is C22. Preserve already-owed guarantees/remedies under chosen terms when N03 is built. |
| N08 | Feed tuning and participation test | C18 implements the first rules. Still needed: accepted guarantee deadlines/admission under N03, selected-audience eligibility under N11, and observed completion, skips, returns, fair exposure and fulfilment. No analytics platform or per-view AI is selected. See section 4 and D10. |
| N11 | Premium audience targeting | Let creators select who may vote by self-reported gender and/or age group. Apply eligibility to feed and shared-link votes; disclose the absence of the 100-votes/48-hours guarantee before purchase and posting. Viewing/sharing remain open. This is separate from existing private grouped results. See D05 and section 4. |
| N14 | Referral progress and generation reward | Attribute ten new participants through personal invite links/codes; each verifies email and casts a first valid vote. Show account progress and an earned achievement/credit. Each person qualifies once for one inviter. No vote multiplier. Credit value, caps and expiry need D07/D06. |
| N15 | Email invitations and sharing | Let people explicitly send site or exact-look invitations to entered email addresses, carrying the same personal referral link/code as other share routes. Bound sending, handle failures/opt-outs, and protect authentication delivery. Entering an address alone creates no referral credit. Depends on N07; see section 4 and D11. |
| N16 | Optional daily progress digest | One combined daily email per opted-in creator when their looks have new voting progress, with saved totals/results links and simple notification controls. Skip unchanged updates and stop routine mail when nothing is new. Depends on N07; scheduling and send limits need D11. |

### Open decisions

Current implemented defaults stay in effect until deliberately changed. Listing a launch decision here does not make the existing local feature unfinished.

| ID | Decision | Current position |
| --- | --- | --- |
| D02 | Pricing and Premium limits | Settled Free allowance: one live look and two new publications per UTC calendar month. The existing three-per-rolling-24-hours guard remains, including across a month boundary. Premium five vs ten new looks/month remains open; five live slots and two combined pending/unfulfilled items were proposals. Set prices and packaging for generation, additional simultaneous looks, and targeting, plus billing period, rollover, proration and expiry terms. Section 4 models five/ten generation sessions per month; neither allowance is selected. |
| D03 | Guarantee operations and remedy | Settled: 100 valid human votes within 48 hours for accepted full-audience looks only; no guarantee for selected audiences or earned extensions. Capacity, admission ceiling, operating responsibility and missed-deadline remedy remain open. Prepare enough eligible looks for the ten-vote unlock; it supplies only ten contributions per new creator, not the full 100-vote obligation. Founder/recruited voting must be genuine. |
| D04 | Content, eligibility, and authenticity | Age eligibility, allowed changes, moderation ownership/thresholds, pre-review vs another publication check, and practical handling of AI-generated originals. Human pre-review and an adult-only pilot were recommendations, not implemented rules. No detector or “verified real” claim is selected. |
| D05 | Profile, targeting, and privacy policy | Gender, age range, country/region, and the 10-per-group threshold are current behaviour. Lance wants a better third question than Country; retain Country until that separate decision. Gender/age targeting is planned; exact selection controls, additional criteria, profile-change handling and any post-publication audience changes remain open. Set retention/deletion terms. Paid access to grouped results has not been selected. |
| D06 | Generation economics and quality | OpenAI-based generation with one optional private reference is selected. Section 4 records the 24 November research: GPT-Image-2.6 Sunburst is a candidate, with three options plus one selected-image refinement recommended. These are proposals; model, quality, package size, pricing/credits, retries and limits remain open. Measure actual usage and identity/scene/reference preservation before selecting them. Set referral credit value with D07. Generation and publication remain separate services. |
| D07 | Referral reward terms | Settled: ten new people verify email and cast their first valid vote, attributed by invite link/code, to earn a generation credit and account achievement; each participant qualifies once for one inviter. Choose credit value, expiry/repeatability and caps, attribution window, and duplicate/abuse handling before launch. No reward for storing addresses, sending messages or copying links alone; no super voting. |
| D08 | Lifecycle and remaining format choices | Photo/history retention, deletion, mailbox-loss recovery, and whether landscape display earns a place alongside Portrait/Square. Decide whether a look that has left the feed still occupies a simultaneous-live slot; do not silently change the current one-live rule. Feed exit is not retirement or a hard stop to shared-link voting. |
| D09 | Remaining extension terms | Local defaults: existing creators keep access, earlier qualifying votes count, unused tens stay on the account without expiry, first eligible publication spends one ten, later claims spend one ten on the sole live look, and replacements cannot reuse spent credit. Still open: allocation across future Premium slots, expiry/excess-credit launch terms and moderation-driven invalidation. No delivery guarantee is added. |
| D10 | Feed tuning and variety | C18 uses seven categories inferred from the declared change, a three-look recent window, age/shortfall scores and soft variety penalties. These are reviewable starting weights, not validated retention or fulfilment performance. Tune with real participation and integrate N03/N11 when built. |
| D11 | Email operating details | hello@onechange.me is enabled. Cloudflare’s One Change Email Sending dashboard showed a 200/day quota on 24 November; recheck capacity before inviting a larger group. Decide invitation caps, digest time/timezone and defaults, retry/duplicate prevention and opt-out handling. Keep sign-in/account delivery ahead of optional mail. Invitations and digests remain unbuilt. |

### Deferred / outside the current scope

Native apps; comments; streaks, daily challenges, leaderboards or social graphs; AI-powered feed recommendations (initial rule-based sequencing is implemented in C18; tuning remains N08); sponsorship/ads/affiliates; separate friend-versus-stranger results; demographic cross-filters within results (audience targeting is planned in N11). Cast Me, Whose Is Whose, My Weird Thing and video challenges are separate concepts, not features of this app. AI-generated votes and five-vote/super-vote multipliers are excluded from the product.

## 3. What the app does now

### Voting, results, and continuing

Header navigation is **Rate a Look**, **Try a Look**, and **Your Results**, followed by Your Account (or Sign In). These keep the existing voting, creation, and private-history routes. The divider below the header stays; the comparison footer uses spacing without a horizontal rule. Sound and the local Repeat voting toggle sit on the left, vertically centred with Report on the right. After voting, **Send this look to a friend** is a secondary text action with its paper-plane icon beside Next look; on narrow phones it wraps below. Before voting, sharing remains available beneath the rating controls alongside Skip. It always opens sharing for the current pair. The comparison begins higher on the page, with its main question enlarged to up to 44 px on desktop and 30–34 px on phones.

The feed opens directly into a comparison with its question as the main headline, without a generic tagline. Visitors with no saved participation do not see an empty progress banner. These are the exact choices, in fixed order:

| Button | Meaning | Saved value |
| --- | --- | --- |
| Undo. Immediately. | Much worse | -2 |
| Not quite | Worse | -1 |
| Toss-up | No preference | 0 |
| I’m into it | Better | 1 |
| That’s the one! | Much better | 2 |

The prompt is “Compared with the original, how does the change look?” The five controls have equal size/prominence, text and icons as well as colour; they stack on phones. No response is preselected. Neither photo is a vote button.

A signed-out vote opens sign-in, then the three questions if needed, then confirmation of the intended response. A coloured Your pick panel shows the pending choice during sign-in and profile entry. The final confirmation names the actual question and response. Signing in or answering questions never casts it automatically. A returning voter with a complete profile can vote directly. The server stores one vote per account/comparison; changing it replaces the previous rating. Owners see their results without voting on themselves. Database rules reject self-votes and votes on retired comparisons.

Results normally appear after voting; owners and explicit public result links can see them without voting. All five counts/percentages use the same denominator, including neutral votes. The summary handles zero, fewer than ten votes, a tie, a neutral-heavy result, a majority for either version, and mixed opinions. It does not invent a winner or attractiveness score. Say “votes,” not “verified people.”

Next requests an eligible look and keeps its own URL. The feed excludes the viewer’s own looks, already-rated looks, retired looks, looks at their current threshold, and IDs seen during this visit. It retains the last 200 seen IDs and last three for variety; these are visit-local. Reloading can show skipped looks again but never adds credit for repeated votes. When nothing remains, show the caught-up state and an explicit Check for more looks action; keep earned progress intact.

Ordering first separates looks below 100 votes from earned-extension traffic. Within a tier, score is the remaining initial-100 shortfall plus age (up to 80 points over 48 hours). Subtract 35 for the immediately previous change category, 10 for each category match in the last three, and 40 for the same creator in that window; add a random 0–4 tie-break. Categories are simple text matches: hair, facial hair, glasses, clothing, accessories, makeup and other. Variety only changes order; it never filters out the sole eligible look. There is no image analysis, popularity/positive-rating score or per-view AI. N03’s guarantee admission/deadline workflow and N11’s audience controls are not implemented; the age score is not proof of guarantee fulfilment.

Skip records no vote. After five consecutive explicit skips, an unrated comparison shows “Got a take on this one? Your honest opinion could help [name] decide.” Dismissal lasts until a successful vote resets the run. Next, reporting, failed saves and cancelled sign-in do not count as votes or skips. The reminder is visit-local; a reload resets it. There is no hard skip limit.

### Participation and earned feed extensions

New creators need **ten saved votes on ten different eligible looks**, once per account. All five ratings count equally, including Toss-up. Skips, reports, failed saves, self-votes, vote edits and local Repeat voting previews earn no extra progress. Qualification uses a verified email account with a completed profile and saved votes on other looks. Votes given before the migration count; later retirement of the rated look does not erase that contribution. Moderation/bot invalidation remains future work, so this is not proof of ten unique human identities.

Try a Look stays clickable with a small lock cue. It opens “Give a few opinions. Then get yours.” and a route into voting. The unlock dialog and direct create page explain the ten-vote requirement. After saved participation begins, the upper countdown shows the remaining votes; the tenth successful save reveals the creation action immediately. Direct `/create` and publication requests enforce the same gate before accepting uploads, with a database guard as well. Existing accounts that already owned a look at rollout stay unlocked without changing their photos or results. Unlock persists across devices and verified email changes.

Every ten qualifying votes earns one **+10 increase in a look’s feed threshold**, not ten artificial votes. Unspent credit stays on the account without expiry in the local build. The first publication automatically spends one earned ten and starts at **110**; normal default/replacement threshold is **100**. Later credits are claimed with **Extend by 10** on the sole live look, up to **200**. A claim checks the current threshold and spends credit atomically; repeat clicks, retries and simultaneous claims from two devices cannot spend the same ten twice. A replacement never reuses spent credit. Multiple-live-look allocation and invalidation terms remain D09.

The upper progress bar says **“Rate 8 more looks to help yours get more votes.”** with the number updated from saved participation. At Lance’s request it has no current vote total, “Feed limit 100” text, or “extend your look” countdown. When a ten is ready, show the claim action; after claiming, resume the next-ten countdown. Your Results retains the detailed look status. The first upload’s earned ten and subsequent claims change only eligibility, never the saved result counts.

At its current threshold, a look leaves the regular feed. Its exact URL stays available for more eligible votes, including beyond 200, with no lifetime vote cap. A claim can return it to the feed if its total is below the new threshold. Feed and shared-link votes both count toward the threshold. Feed exit does not retire the look or free its live slot. Extra eligibility carries no timed delivery promise; guarantee operations remain N03.

Eight new zero-baseline fictional looks provide sufficient local inventory to try the ten-vote flow alongside the existing looks. Before public launch, maintain enough suitable eligible inventory and test completion/abandonment and rushed ratings. Ten contributions per new creator do not meet the full 100-vote obligation; capacity and admission work remains necessary.

### Feedback, sound, and local testing

After a successful vote, the edited card springs for about 580 ms and its selected-colour border travels for 650 ms, followed by a 35% translucent wash clipped to the edit image. The matching response face appears in the image’s upper-right corner at the same time as the wash, using the same 650 ms delay and 180 ms arrival. It remains visible with the selected response and scales down on phones. The original is untouched. Result bars animate, total votes are prominent, and the selected button/bar show the response without a redundant “You said” sentence. Rotating short acknowledgements require no AI call. The results panel expands open over 800 ms, with 760 ms staggered bar fills. Next look uses a larger 64 px-high button with 18 px text and a 24 px arrow, full-width on phones. Actions are not disabled while revealing; failed saves do not show success, and navigation cancels feedback for the previous comparison. Reduced motion opens the panel immediately with static feedback.

Sound defaults off and remembers its browser setting. Turning it on previews a quiet cue; votes get a short two-note sound and Next/Skip a softer tap. There is no background music or page-load/hover sound. Audio failure never blocks an action.

On loopback only, Repeat voting defaults off for a fresh browser and preserves an explicitly saved on/off preference. Starting the unlock flow with Let’s rate some looks switches it off so votes save. It keeps sign-in/profile requirements, including for owner previews, but does not call the vote-saving API. One in-memory response replaces the previewed previous response rather than accumulating votes. Navigation/reload clears it; switching it off restores normal saved voting. Exported share cards always use saved totals, never these previews.

### Accounts and three profile answers

Authentication uses real Better Auth sessions and D1 records. Local email goes to the private inbox at `/mail`. Staging and production send through the verified One Change <hello@onechange.me> Cloudflare binding; the local inbox is unavailable remotely. Magic links and six-digit codes expire after ten minutes. Resend/guess limits and invalid/expired feedback exist. A magic link returns directly to the intended same-site view without an intermediary Continue screen. A link signs in the browser where it opens; a code can be entered in the original browser. Sessions currently last 30 days with daily refresh. Invalid/expired link callbacks retain their intended route, clear the authentication error query and open a useful sign-in message. There is no manual “I’ve signed in” button. The original tab automatically checks the session when it regains focus; link completion continues in the tab where it opens. After requesting a link, Use an email code instead keeps the entered address and pending vote, returns to the code-send form and requires an explicit send. All sign-in actions omit decorative arrows.

The three current fields are self-reported and editable:

- Gender: Man, Woman, Non-binary, Another identity, Prefer not to say.
- Age range: Under 18, 18–24, 25–34, 35–44, 45–54, 55–64, 65+, Prefer not to say.
- Country or region: a selectable list, Elsewhere, or Prefer not to say.

All three require a selection; Prefer not to say is valid. No photograph/model infers the answers. Completing the profile gates voting. New creators must then give ten qualifying votes before uploading; existing creators retain their access. “Under 18” is currently an answer option, not a launch age policy or proof of age. Votes, profile, ownership and allowances follow the stable account ID across clients; there is no separate page listing every comparison the person has voted on.

Changing the destination during sign-in corrects that sign-in attempt. **Change your email** on an existing account verifies the current mailbox and then the new one, retains the same account/data, rejects occupied addresses, and writes a notice to the former inbox. Completion invalidates pending old/new sign-in and email-change credentials. Resend rotates the code without extending the pending change's ten-minute window. Mailbox-loss recovery is outstanding, not silently bypassed.

### Create: Photos → Question → Preview

After the one-time voting unlock, sign in and add the original and AI edit with Choose photo or one-file-per-frame drag-and-drop. Either may be replaced before posting. Missed file drops do not open a new image page. Accepted files are JPG/PNG/WebP, up to 8 MiB each; browser decoding rejects unreadable files, dimensions over 10,000 pixels per side or 25 megapixels. The server bounds request size, checks file signatures/types, required fields, consent, crop bounds, ownership and publication caps. Full server decoding/sanitization is outstanding.

Portrait **3:4** is the default; Square **1:1** is also implemented. Source images may have any orientation, but landscape display is not offered. Both sides share a shape, with independent drag/pan, arrow-key movement, zoom from **100% to 300%** in 1% steps, a displayed percentage, and Reset. The upload editor stacks on phones; the comparison pair remains side by side. Source files are retained and normalized crops saved so uploaded pairs keep their composition across desktop, phone, history and exports. Legacy generated diptych fixtures have their older voting-page crop behaviour; this is not the rule for participant uploads.

The creator supplies a public first name/nickname (40 characters), one change (60), and a question (160). The app suggests “Should I try [change]?” as editable text; it is not AI-written. That headline does not replace the fixed rating question or change the five response meanings. Desktop/phone previews precede consent that the original is the uploader and both images may be shared publicly. Leaving an unfinished draft prompts before discarding it; it is not a saved cross-device draft.

Make your edit in ChatGPT is an expandable helper before the photo canvases. It copies this prompt with the change left blank:

```text
Edit the photo I uploaded. Make only this one change to my appearance:

[DESCRIBE ONE CHANGE HERE]

Except for that change, preserve the same person, facial features, skin texture, expression, pose, clothing, background, lighting, camera angle, and framing. Do not smooth my skin, reshape my face or body, or add other improvements. Make the requested change look plausible in the existing photo. Return one edited image, without text, labels, or a side-by-side layout.
```

Current idea chips are Shorter hair, A curly fringe, New glasses, Darker hair, A clean shave, and A different jacket. Selecting one fills the editable change field, not the blank in the copied prompt. Earlier additional ideas—hair styling/colour, beard styles, frame shapes, one accessory, one clothing item/colour, or one makeup detail—remain possible content suggestions, not implemented controls or approved transformation policy. The user makes the edit elsewhere and brings it back; copying the prompt sends no photo.

Before photo selection, the uploader asks for a real photo of the creator, excludes AI-generated originals and other people’s photos, and asks for images free of nudity and sexual content. The final preview asks the creator to check that only the intended feature changed and that framing, pose and lighting are comparable. **Check my photos** returns to the photo step without clearing the draft. These are guidance, not automatic verification or enforcement.

Posting writes the two photos to local R2 and the comparison to D1, starts at zero votes, and opens its unique comparison page. There is currently no moderation queue, generation step, payment, or guarantee countdown in this flow.

### Free limits and replacement

The selected Free limits are **one live comparison**, **two new publications per UTC calendar month**, and **three in any rolling 24 hours**. A comparison is the full two-photo pair, not one file. Replacement consumes a publication; failure/retry does not create another entry. Retired comparisons still count toward the period's usage. Reaching the current threshold removes the look from the regular feed but does not free its live slot or close shared-link voting. Feed exit is distinct from retirement; any change to live-slot occupancy needs D08.

Your Results and every creation step show remaining monthly posts and the next monthly reset. Reaching either cap shows the exact next allowed posting time in the browser’s local timezone. Monthly counters reset at 00:00 UTC on the first; rolling-day slots reopen only once enough earlier posts are more than 24 hours old. If both limits apply, use the later available time. Counts include retired/replaced posts. The allowance refreshes when that time arrives; it never posts automatically. Creation may be prepared while capped, but posting stays disabled and the server/database remain authoritative. An early note explains when a new post will replace a still-live look, with the separate explicit final confirmation retained.

Before replacing, show the existing comparison and vote count, explain that its public link closes and its results remain private, and require explicit confirmation. Keep the current item until the new one saves. Retirement/insertion occur in a single database operation; failure leaves the old one live. Repeating the same request returns the saved comparison. The replacement gets a new ID and no transferred votes.

Retired photos/results remain accessible to the owner. Public comparison/image routes stop serving them; the old ID is not redirected to the replacement. Owners can also choose **Close voting** from a live card in Your Results or its full-results page. The confirmation names the look and explains that the shared link stops working, private photos/results are saved, and the look cannot be reopened. Closing frees the live slot without refunding a publication or spent extension credit. It is limited to the exact owned ID; repeated requests cannot close a newer replacement. A vote racing with closure either saves before closure or receives an unavailable response, never a fabricated success.

Closed and unknown public look/result URLs show **This look isn’t available** with **Rate another look**. The original URL never silently substitutes another look. Private history remains available, including closed looks with zero votes. Deletion/retention/recovery, Premium and capacity reservations remain outstanding.

### History and private grouped results

Your Results separates this account's current and past submissions, with totals, refresh, sharing and links to full results. Current looks say Being shown to voters while eligible for the feed, or Still open through your link after their threshold. Past looks say Voting closed. Private result pages use the same lifecycle meanings. Owner-only results include the image pair, all five response counts/percentages, a summary and refresh. Retired comparisons remain in that history.

“How different groups voted” shows Gender, Age or Country one at a time. A field is visible only when **every group with votes has at least ten**. Otherwise the entire breakdown, including labels/counts, is withheld so visible totals cannot reveal a smaller group by subtraction. This does not promise perfect anonymity or a representative sample. No individual voter records or demographic cross-filters are returned. Prefer not to say and missing Not shared answers remain separate; fixture baselines are unassigned. Grouping uses voters' current saved profile answers, so editing an answer can regroup an existing vote without changing the overall total.

### Links, sharing, and reports

| Route | Current purpose |
| --- | --- |
| `/` | Enter the voting feed |
| `/c/<id>` | Exact comparison; normal vote-first view |
| `/c/<id>?view=results` | Public overall results for the same live comparison |
| `/create` | Sign-in and creator flow |
| `/your-comparisons` | Signed-in creator history |
| `/your-comparisons/<id>` | Owner-only results, including retired items |
| `/mail?email=…` | Local development inbox; not a production mail service |

An ID identifies the saved pair, crop, declared change, question and vote pool. There is no edit-published-comparison UI; a different pair/question/crop must become a new comparison. The URL never grants owner access. An unavailable comparison offers a route back to voting without substituting another person's images under the old ID.

Sharing offers an opinion-request image without totals and a result-snapshot image with all five responses, counts and capture time. Result links show the latest saved totals; the image remains a snapshot. Both keep the approved pair/crop. PNGs render in the browser at 1200 × 1500 for portrait and 1200 × 1330 for square. Copy link and the supported Send to a friend action appear before the image preview. Save image remains below it. View link reveals the exact URL for inspection or manual copying and opens automatically if copying fails. Native URL/file sharing is available where supported. Creator and spectator copy differ appropriately. The results footer explicitly invites voting on more comparisons.

Local links are not reachable by outside recipients. Hosted HTML includes exact-look metadata and an edited-photo preview (C25); generated paired social previews remain unimplemented. Share One Change in the footer opens a separate invitation with a 1200 × 1200 PNG, Copy invitation link and native sharing where supported. It uses the fictional Jules fixture, with no participant photo. The link opens the root voting feed on the current host. It has no referral reward or attribution yet. Votes from friends and other visitors share one pool; no representative-crowd claim or friend/stranger split is made.

Report currently accepts More than one change, Misleading original, Explicit content, Someone else’s photo, or Other, and stores the record. It is available without sign-in. It does not hide content, trigger a model, or automatically ban anyone. Report review and upload-policy enforcement are planned in N04.

## 4. Retained requirements for future work

### Optional paid generation and Premium

The three agreed paid capabilities are:

| Capability | What the creator pays for |
| --- | --- |
| Built-in image generation | Make the one-change edit on the site using ChatGPT/OpenAI-based generation, with one optional private reference image, a saved preview and approval before posting. External-image upload remains available. |
| More simultaneous looks | Keep more than one look live at a time, within bounded publication and live-slot allowances. |
| Audience targeting | Ask only selected genders and/or age groups to vote, using voters’ self-reported profile answers. |

These are capabilities, not a decision to sell three subscriptions. Prices, bundles and exact plan limits remain D02. Premium never buys extra vote weight or favourable results. Targeting controls who can vote; it is not paid access to the private grouped results already implemented.

Generation must be an explicit paid action with its cost/credit use and retry terms visible first. Show publication eligibility before purchase. Save the result, compare/frame it, and require approval before posting. Cropping and viewing a saved image never generate another one. A failed request delivering no image should restore its charge/credit; a newly requested edit after delivery is a disclosed use of generation allowance, whether included in a chosen bundle or purchased separately. Unsatisfactory but delivered output needs an agreed policy under D06.

Generation and publication are separate entitlements; disclose any bundle and total cost. The previous allowance proposal was ten new looks per billing month, up to five live, and at most two combined pending/unfulfilled items; five monthly entries remains an alternative. These are **not enforced Premium limits today**. Finalize D02 before building billing.

Keep the same server account and usage through plan/email changes. An upgrade must not reset usage or stack allowances accidentally. Define billing periods, proration, rollover, cancellation and expiry. Proposal: on expiry, let the creator choose one Free look and retire the others only after accepted guarantees/remedies are honoured. Preserve history. Paid/free/earned publication allowances remain subject to hard publication caps and available capacity; those caps are separate from vote totals. No unlimited top-ups are agreed.

When Premium exists, attempting a second Free look should offer keeping both with Premium, explicit replacement, or cancellation. Selecting a file, declining payment or a failed replacement must not remove the existing look. Bound temporary files and generation spending as well as publication counts.

### Generation flow and cost notes — 24 November 2026

**Status: planning notes for N01/D02/D06; not started.** Lance asked to retain this research for future work. He is considering three or five options and a refinement round. The recommendation below is not a selected package or price. No API integration, paid benchmark or billing change has been authorized by saving these notes.

Proposed creator experience:

1. Choose external-edit upload or built-in generation. For generation, supply the real original, the single intended change and optionally one private reference image. Show posting eligibility, the included outputs/refinements and their cost before starting.
2. Generate **three alternatives of that same change** as the starting recommendation; five is an alternative package. Present the original beside the choices so the creator can check identity, scene and unintended changes.
3. Select a favourite. Offer **one refinement producing one additional image**, with the original and chosen edit as inputs, plus the reference if supplied. Refining one choice is different from revising every option; a fresh set of three/five uses three/five more outputs. Preserve the earlier choice if the refinement fails or is worse.
4. Choose the final edit, use the existing framing/question/preview flow, and explicitly post one original/edit pair. Generating options does not automatically publish them or consume multiple publication slots.

Recommend tracking generation usage separately from publication usage: delivered images use the generation allowance even if the creator never posts. A publication cap alone cannot bound generation spending. A failed request with no delivered output follows the credit-restoration requirement above; partial batch failures and unsatisfactory-but-delivered outputs still need D06 terms. No unlimited rerolls are proposed.

**Model candidate.** OpenAI released Images 2.6 on 4 November 2026. Start evaluation with `gpt-image-2.6-sunburst` for editing consistency; compare Flare if speed materially improves the experience. This is a candidate choice, not proof it performs best on our photos. API billing is separate from ChatGPT subscriptions. Sources: [release](https://openai.com/index/introducing-images-2-6/), [Sunburst model](https://developers.openai.com/api/docs/models/gpt-image-2.6-sunburst), [billing distinction](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform).

**Cost snapshot in USD; recheck before implementation/pricing.** Standard rates reviewed on 24 November: $8 per million image-input tokens, $5 per million text-input tokens and $30 per million image-output tokens. The official calculator estimates 1,629 output tokens ($0.04887) for a 1152 × 1536 portrait at `high` quality, matching the current 3:4 frame. Output cost excludes reading the supplied photos and instructions. Sources: [pricing](https://developers.openai.com/api/docs/pricing), [image-generation calculator](https://developers.openai.com/api/docs/guides/image-generation#calculating-costs).

The estimates below assume **5,000 image-input tokens per supplied image** and **500 text-input tokens per output request**. Those are unmeasured planning assumptions, not published fixed image-input charges. Initial options use the original; refinements use original plus selected edit. The upper cost adds one reference image to every request. Assume separate requests for each output, no cached-input or Batch discount, no extra conversational model, and no streamed partial-image outputs. The API supports multiple edited outputs, but any request-level savings must be measured rather than assumed. [Edit API and usage fields](https://developers.openai.com/api/reference/resources/images/methods/edit)

Formula: request cost = image-input tokens × $8/1M + text-input tokens × $5/1M + output tokens × $30/1M. Under these assumptions, an initial option costs $0.09137 without a reference or $0.13137 with one; refining a selected image costs $0.13137 or $0.17137. Sum all delivered outputs, not just the published choice.

| Session contents | Outputs | Modelled API cost, without–with reference | Planning allowance |
| --- | ---: | ---: | ---: |
| One option | 1 | $0.09–$0.13 | $0.20 |
| Three options | 3 | $0.27–$0.39 | $0.50 |
| Three options + refine the favourite | 4 | $0.41–$0.57 | $0.75 |
| Five options | 5 | $0.46–$0.66 | $1.00 |
| Five options + refine the favourite | 6 | $0.59–$0.83 | $1.25 |
| Five options + revise all five | 10 | $1.11–$1.51 | $2.00 |

Planning allowances add at least 25% to the unrounded with-reference estimate, then round upward for extra attempts. They are **not guaranteed maximum bills or customer prices**. Input sizes/token use, output settings and actual retry rates can move costs beyond them. Hosting/storage, payment fees, taxes, support and moderation operations are excluded.

| Generation sessions per person/month | Three options + one refinement | Five options + one refinement |
| --- | ---: | ---: |
| 1 | $0.75 | $1.25 |
| 5 | $3.75 | $6.25 |
| 10 | $7.50 | $12.50 |

At 1,000 sessions/month across the site, the same allowances give $750 or $1,250. Count sessions that generated images even if abandoned before publication. Browsing, voting, sharing and uploading an externally generated edit incur no generation charge. Session/month scenarios are separate from live-look slots and publication caps; no five/ten-session plan or selling price is selected.

Before committing a model or package, authorize a small paid benchmark using representative hairstyle, glasses and clothing edits, with/without a reference. Record actual text/image/output usage, latency, failure/retry rate and whether identity, pose, lighting and unrelated features survive. Replace the assumed input counts with measured costs per usable result; then decide quality/resolution, package size, retry/refund terms, monthly limits and retail price. Do not claim that `high` quality alone ensures a faithful one-change edit.

### Reference images for premium generation

Start with **the original photo plus one optional reference image**. Ask **“What should we use from this image?”** so the creator can specify these glasses, this hairstyle, or another single supported appearance change. Pass the image itself and that instruction to generation; do not reduce the reference to text alone.

Treat the original as the person and scene to preserve. Borrow only the named feature from the reference, without copying another person’s face, lighting, makeup or unrelated details. Keep reference images private; public pages and share cards show only the original and approved edit. Apply the existing upload/retention work to these files too. The creator still reviews, frames and explicitly approves the generated edit before publication.

Validate performance on specific glasses and hairstyles before promising exact matches. Keep the single-change rule, stated generation cost, retry terms and publication limits intact. Multiple reference attachments beyond the initial one are not part of this scope. The [OpenAI image-generation guide](https://developers.openai.com/api/docs/guides/image-generation) documents reference-image inputs; that capability is not evidence that this app’s integration or reference fidelity has been tested.

### Selected audiences

A creator can pay to limit eligible voters by gender and/or age group. Use explicitly supplied profile answers, not demographic guesses from photos. Additional targeting criteria and exact controls remain open. Country remains the third current profile question until Lance chooses its replacement; this update does not introduce country targeting.

Choose and disclose the audience before publication. Apply the same eligibility rules to regular-feed and shared-link votes: sharing must not bypass targeting. A nonmatching recipient can still view/share the look and continue to another look they can rate. Define handling of missing/declined answers, later profile edits, and any audience changes under D05; do not silently mix audiences or retroactively cancel an accepted full-audience guarantee.

**No selected audience receives the 100-votes-in-48-hours guarantee.** Explain this before an upgrade/payment involving targeting, when selecting the audience, and before posting; do not present a countdown or imply an alternative guaranteed delivery time. Buying generation or extra simultaneous slots alone does not remove the guarantee from an otherwise eligible full-audience look.

### The 100-votes-in-48-hours commitment

The initial guarantee is **100 valid ratings from 100 different people within 48 elapsed hours of approved publication**, for accepted **full-audience looks only**. Valid feed and shared-link votes count toward the same total. All five responses count equally; no demographic quota, expertise, favourable outcome or representative sample is promised. Email verification alone does not establish unique human identity.

Before accepting a guaranteed publication, establish available voting capacity after existing obligations. Show admission availability, any review/wait, the start time and exact deadline. Hold new admission when capacity is full; do not abandon accepted items or let paid newcomers displace them. Do not imply the clock starts at upload while leaving someone in an indefinite queue.

Lance and recruited voters may each contribute one genuine vote on a look they do not own. Changed votes replace old ones. Self-votes, duplicates, bots, unresolved suspicious votes, skips and reports do not count. Ten admitted full-audience looks create at least 1,000 valid-vote obligations; founder effort cannot replace the need for other distinct voters. Measure capacity with room for skips and absences.

Route undersupplied looks to eligible voters who have not voted on them, considering remaining time. A simple operations view should show counts, deadlines and shortfalls. Support pending, running, fulfilled, voluntarily withdrawn and missed states. A platform pause/outage must not silently restart the clock. Earning a higher feed limit adds **no new timed guarantee**: only the initial 100 full-audience votes carry the 48-hour commitment.

The missed-deadline remedy remains undecided. Earlier proposal: acknowledge a miss, keep prioritising the look, and restore a consumed Premium publication entitlement with enough time to use it. Free entries continue receiving priority; a separately delivered generation is not automatically refunded. Set any monetary-refund alternative before charging. Voluntary withdrawal or confirmed rule violations can end eligibility under disclosed terms; a report alone cannot. Replacement must disclose ending an unfinished guarantee and must not erase a remedy already owed.

### Remaining feed and extension work

C16–C18 implement the local unlock, threshold, credit and initial-ordering rules in section 3. Selected-audience looks must eventually use those same thresholds/extension rules while respecting audience eligibility; shared links must not bypass those rules. Connect guarantee admission/deadlines under N03, targeting under N11 and moderation-driven invalidation under N04 before claiming those behaviours are working. D08/D09 retain the lifecycle and future Premium credit-allocation decisions.

### Feed tuning and future commitments

The feed should help looks get the votes they need while remaining varied and worth continuing. C18 is the first rule-based implementation; the following remains the direction for validation and guarantee/audience integration. No model call or image generation is required for each view.

1. **Filter for eligibility.** Exclude the viewer’s own looks, looks they have already rated, unavailable/retired looks, looks at or above their feed limit, and audience mismatches. Direct links retain their separate viewing/voting rules.
2. **Prioritize unmet commitments.** Give full-audience looks with unfulfilled guarantees priority according to time remaining and vote shortfall. New and low-vote looks need fair attention; avoid letting already-popular looks consume the feed. Selected-audience looks should still make fair progress without implying a guarantee. Earned extensions must not displace accepted initial-100 obligations.
3. **Keep the sequence varied.** Avoid runs of the same change type or creator when alternatives exist—for example, several hair changes in a row. Use recent viewing history and simple change categories; choose their source and the exact window/weights under D10. Variety is a soft preference: relax it when inventory is small or a deadline needs attention, without bypassing eligibility.
4. **Use randomness within priorities.** Small tie-breaks can keep sessions fresh. Do not use a uniform shuffle, popularity alone, favourable ratings, attractiveness or controversy as the organising rule. All five opinions remain equally valid.

Test valid votes per impression, skips, continuation, returning voters/creators, exposure for new looks, and guarantee completion together. Tune for useful participation and retention without sacrificing fulfilment. Start with observed sessions and simple counts; no analytics integration or trained recommendation system is authorized by this document update.

### Content quality, authenticity, and moderation

Keep the real-original/one-change rule and the requested warning that sexually explicit content, fake originals, impersonation and deliberately misleading submissions can lead to removal or account restrictions. C23 implements the real-original/non-explicit rules and final edit-quality reminder. Warnings about removal/account consequences and their enforcement remain outstanding; no ban or automatic review is promised by the current uploader. Framing, lighting, pose, expression or extra edits should not overwhelm the intended change. A disliked or goofy edit can still be valid; negative votes are not quality penalties.

Lance wants a practical way to address AI-generated originals and inappropriate uploads. No automatic authenticity detector or paid vision-model review is implemented or mandated. A detector or report is evidence for review, not proof; avoid “verified real” badges without a defensible process. Do not require a new AI call on every image view. Human pre-review for a small pilot was a recommendation; choose the actual publication/review process and responsible operator in D04. Reports alone expose the content to someone before it can be flagged. Allow review/restoration and do not permanently ban solely because of report volume.

Before public participant uploads, finish the media, ownership, deletion and retention work in N04–N06; independent closing of voting is already C22. Use safe test cases for unclear/multi-change pairs and report states; graphic prohibited examples are unnecessary. No large moderation dashboard is required by this brief.

### Referral progress and rewards

Reward an inviter when **ten new participants each verify their email and cast their first valid vote**. All five opinions qualify equally. Use a personal invitation link/code for attribution, whether shared directly or included in a requested email. Associate attribution with the verified account so completion can survive a device change; do not rely solely on a browser cookie. Each new participant qualifies once for one inviter. Existing users, self-referrals, duplicates and invalid participation do not count.

Show account progress such as **“6 of 10 friends have joined in”**, followed by a visible earned achievement and **generation credit** at ten. The reward type and qualification are agreed; credit value, repeatability/caps, expiry, attribution window and abuse handling remain D07/D06. Do not advertise a redeemable credit until its terms and the generation service are ready. Generation credits have a real cost and remain bounded; they do not create a new guaranteed publication or bypass posting limits.

Entering or storing a friend’s email, sending an invitation, or copying a link does not itself earn credit. Do not award attribution merely because a stored address later signs up independently. The invite link/code establishes the referral; qualification is completed by the invited person’s first valid saved vote. Never expose their private profile or choice of rating to the inviter.

**No super voting.** Every person’s rating retains one vote’s weight, regardless of referral achievement, plan or generation credits. No reward requires a positive opinion, multiplies counts, or changes the meaning of the guarantee. Referrals are optional; inviting friends is not a condition of receiving the base full-audience guarantee. This replaces the earlier unselected three-referral/three-vote discount proposal.

### Email delivery, invitations, and progress updates

Use Cloudflare Email Sending with this app’s own sender identity, hello@onechange.me. Lance selected and registered onechange.me and authorized sender setup. Reuse Wanderlust’s reviewed sign-in/code/invitation delivery pattern as a reference; do not borrow its live credentials, sender identity or deployment authorization. Cloudflare supports multiple sending domains, so there is no need to replace Wanderlust’s sender. Sending quotas are shared at account level and must be checked before launch. See [domain setup](https://developers.cloudflare.com/email-service/get-started/send-emails/) and [sending limits](https://developers.cloudflare.com/email-service/platform/limits/), reviewed 24 November 2026; the One Change Email Sending dashboard subsequently showed a 200/day quota. Recheck the applicable limit before increasing pilot volume.

| Email purpose | Agreed behaviour |
| --- | --- |
| Sign-in and account messages — N07 | Deliver requested magic links/codes and account-change/security messages. Protect this essential delivery from invitation/digest volume. Existing local authentication remains the baseline. |
| Invitations and email sharing — N15 | Allow explicitly requested sends to entered friend addresses, for the main site or a particular look. State who invited the recipient and preserve the exact look destination where relevant. Include the inviter’s personal link/code; existing copy/native-share routes remain available without entering an email. |
| Optional daily progress digest — N16 | Send at most one combined daily progress email per opted-in creator when their looks have new voting progress. Show saved totals/progress with links to current results, combine multiple looks, skip unchanged updates, and stop routine mail when there is nothing new. |

Provide clear notification controls and an easy opt-out from optional messages/invitations. Respect opt-outs and permanent delivery failures; cap invitation volume and handle failed sends clearly. Confirm sending through an explicit user action; storing an address alone does not send mail or subscribe its owner to digests. Keep recipient addresses private. Choose schedule/timezone, caps and the smallest reliable retry/duplicate-prevention approach under D11, without building a general marketing automation platform.

Authentication/account delivery takes priority over referral invitations and digests when capacity is constrained. Real delivery and inbox receipt must be verified before calling hosted email working. Local development retains its private inbox; hosted sender verification and email delivery are enabled in both environments. A real staging sign-in code reached Gmail on 24 November with SPF, DKIM and DMARC passing. A production email-code session, profile persistence and sign-out also passed. Hosted magic-link/account-email-change and physical-device acceptance remain under N07. Account-change notices have a five-minute retry trigger. No invitations or digests are connected.

### Participation and retention checks

Distinguish creators returning for results from non-creators returning to vote. Observe ten-vote unlock completion and abandonment, recipient opens, first votes, continued voting, referral activation, new submissions and later returns with clear denominators. A share click is intent, not proof someone opened the link; link entry does not establish a personal relationship. Check whether the unlock encourages useful opinions rather than rushed clicks. Start with observed sessions/simple counts; no analytics integration is authorized here.

## 5. Technical baseline and scope

React/TypeScript and Vite serve the interface; a Cloudflare Worker handles API routes. D1 is SQLite and stores accounts, sessions, profiles, comparisons, votes, reports and local mail. R2 stores uploaded source images; framing is saved with the comparison. Better Auth handles passwordless identity. These choices are built, not unresolved architecture proposals. [README.md](README.md) owns run commands and operational details.

The local app runs at `http://127.0.0.1:3436`; `.wrangler/state` preserves local data across restarts. Do not reset it while editing documentation or testing unrelated changes. Keep photos, credentials, local data and logs out of source-control commits. Bundled Nina/Theo/Maya and eight additional portraits are fictional fixtures documented in README; only the older Nina/Theo pairs have seeded nonzero baselines. These are not evidence of real participation; participant submissions start at zero.

The project now has its own private GitHub repository, https://github.com/ljonespwc/one-change, and independently provisioned/deployed Cloudflare staging/production Workers, D1 and R2. Hosted schema matches the local schema without the fictional seed data. Deployment and rollback procedures, exact identifiers, DNS snapshots and live verification status are in RELEASE.md. Both hosted feeds start empty and uploads are gated; the remaining media/moderation/guarantee work is not implied complete by deployment. Wanderlust was consulted read-only as a pattern reference; none of its data or credentials was used.

## 6. Verification and maintenance

**24 November two-look Free allowance:** Lance accepted two publications per UTC calendar month, with one live look and no refund for closing/replacing a post. Worker allowances, server rejection copy and migration 0008 implement that rule; the UI reads its count from the server. All 24 unit/schema checks and all three disposable HTTP suites passed, including rejection of a third post after closure and restored allowance in a new month. Browser review confirmed two remaining looks in both creation and results. Local, staging and approved production migrations are applied. Production quota-trigger inspection and health passed; see RELEASE.md for versions.

**24 November UX cleanup:** All 22 unit/schema tests, TypeScript/Vite builds and the disposable participation, account/email and hosted suites passed. Browser walkthroughs verified pending-choice sign-in, link-to-code fallback, profile and explicit first-vote confirmation; both photo choosers, matched 101% zoom, keyboard crops, editable question, phone preview, return-to-photos draft preservation and posting; exact-look/result sharing, copy confirmation and readable actions at 390/320 px. No horizontal overflow at either width. Pointer/touch dragging, clipboard transfer into another app, native sharing and physical-device checks were not repeated. No hosted content was seeded; tests used disposable in-memory D1/R2. See design-qa.md for evidence and RELEASE.md for deployment status.

**24 November production QA and cleanup:** Fixed three reproduced problems: empty-feed navigation staying on results/create, authentication error query strings rendering the wrong page, and the account menu staying open when selecting the current results page. Added helpful no-session sign-in feedback and accurate unavailable-look copy. The production email-code login completed with Lance’s supplied code; profile answers persisted through reload and deployment, then sign-out succeeded. Invalid-link recovery, query-bearing routes, empty-feed Back/Forward and unavailable public-results recovery passed on the released app. The recovery modal fits 390/320 px emulated widths without horizontal overflow. No captured production console errors.

Builds, 22 unit/schema checks and all three disposable HTTP suites passed. A separate in-memory Worker/D1/R2 browser run covered magic-link return, profile/explicit vote confirmation, all five choices, vote editing without duplicate credit, ten-vote unlock, results/share-card rendering and closing a look while retaining private results. Normal multipart API upload verified storage/framing and first-publication extension to 110; browser file selection could not be automated in that earlier run; the later C30 walkthrough above completed it. Copy-link confirmation was observed, but the automation clipboard read was empty, so actual clipboard transfer and native sharing are not claimed verified. Live content/social previews, physical-device checks and hosted magic-link/account-change acceptance remain N07.

The production-only QA account was signed out and removed using its exact ID/email after confirming no owned looks/votes/reports. Production still has zero looks/votes. The disposable server/data and temporary tabs were removed; the original local app and persistent data were untouched. Hosted upload gates and no-index settings remain unchanged. This was developer QA, not a study with real users. See design-qa.md for step coverage and RELEASE.md for versions.

**24 November empty-state refresh:** TypeScript/Vite staging and production builds passed. Browser checks covered the empty guest feed, recheck busy/return state, invitation modal and focus return, desktop/390/320 px layouts, loaded images and no horizontal overflow at phone sizes. Emulated reduced motion disables the three entrance animations. Production UI verified after deployment. Eligible creator/result branches were source-reviewed; no accounts, photos or votes were mutated for this presentation change. See design-qa.md and RELEASE.md.

**24 November hosting work:** 22 unit/schema checks pass, plus disposable Worker/D1/R2 suites for participation, account/email continuity and hosted metadata/privacy. The private GitHub repository’s initial CI passed; RELEASE.md links the latest checks. Both remote schemas were verified clean before email testing. onechange.me and staging health/HTML return HTTPS 200; www preserves path/query in its 308 canonical redirect. Browser review confirms the production interface and empty feed. GoDaddy delegates to brenna.ns.cloudflare.com and darl.ns.cloudflare.com; Cloudflare is active. hello@onechange.me delivered a staging code to Gmail with SPF/DKIM/DMARC passing. That hosting pass had not yet completed a real session; the later production QA above verifies email-code login. Physical-phone/native/social sharing remains unverified. No participant data or paid service was transferred/connected; hosted upload gates remain closed. RELEASE.md is the operational checkpoint.

Earlier checks below are historical evidence; the hosting/email checkpoint above supersedes their former unconfigured-service status.

The version 2.6 generation notes are a documentation-only addition based on the dated research above. No paid generations were run, no pricing/package decision was finalized and no application code or data changed. The arithmetic was checked; actual generation usage and quality remain unmeasured.

The participation implementation added two local migrations without resetting data. Seventeen automated tests pass, including unlock/counting/backfill, credit atomicity/replacement/cap, direct-link voting and feed eligibility/variety. The build passes. A disposable Worker/D1/R2 integration test checks real sign-in/profile/votes, upload gating, first publication at 110, second-device state, concurrent extension claims, direct-link voting, the 200 cap and replacement without reused credit. Creator and account/results regression coverage is recorded in [design-qa.md](design-qa.md).

Browser checks cover guest unlock entry, sign-in/profile/confirmation, saved-vote countdown, an edited vote not adding credit, reload persistence, the tenth-vote transition, unlocked uploader, exhausted feed, and a claimed extension appearing as 120 in Your Results. Desktop and 390/320 px layouts were checked, including the latest simpler progress copy. Browser QA used a disposable local account; its temporary votes and fixture records are removed afterward. Existing participant photos and saved votes are preserved. See [design-qa.md](design-qa.md) for evidence and limits.

The creator/sharing follow-up passes the build and 19 automated tests, including UTC month rollover, combined caps and second-precision rolling-day boundaries. Participation and creator integration suites passed again after the allowance API changed. Browser checks covered current/past/feed-complete states, daily/monthly limit messages at 390/320 px, root-link copy and entry into voting, and the downloaded 1200 × 1200 invitation image. Temporary QA looks were removed and the QA session signed out. No external/native share was sent in that local slice; domain/DNS/email were not configured at that point.

The closing/guidance slice passes the final TypeScript/Vite build and all 19 automated checks. The expanded disposable Worker/D1/R2 flow covers guest/nonowner/origin rejection, safe retries, concurrent vote/close, preserved votes/photos/allowances/credits, owner-only retired images and results, new publication after closing, and stale retries that cannot close a newer look. Browser checks cover both close-action entry points, cancellation/focus return, confirmed closure, saved history and unchanged allowance, public vote/result URL recovery, and the route back to voting. Desktop and 390/320 px width checks passed. The upload guidance was checked in the browser; the final review return was source-reviewed because the browser tool’s file chooser timed out. This is not a completed physical-phone or browser upload test. The browser test look is closed in the QA account; all 12 pre-existing live looks and vote counts remain unchanged. No external service was connected.

Earlier implementation evidence follows; these entries are historical checks, not a claim every flow was rerun for each copy edit.

Reconciled against `src/`, `worker/`, migrations, configuration, README, DESIGN and existing QA evidence on 24 November. The brief reconciliation was documentation-only. Lance subsequently requested the slower results reveal, larger Next button, matching photo reaction face, and title-case header navigation recorded in C01/C04; those are local presentation changes, with no data change or deployment.

- The subsequent navigation/footer/headline build passed. Browser checks covered the three renamed destinations and 1280/820/320 px layouts, footer settings placement, larger headline, removal of the sharing divider, and retention of the header divider.
- The latest voting-presentation build passed. Browser checks at 1280 px and 320 px verified the reveal, matching photo face/overlay timing, larger Next button, navigation reset, title-case header, and reduced-motion behaviour; see the latest entry in [design-qa.md](design-qa.md).
- The preceding copy pass's TypeScript/Vite build and all ten existing automated tests passed. The result/creator/vote/email-change tests cover meaningful counting, privacy, replacement and identity rules.
- Existing creator and overnight API runs are recorded in [design-qa.md](design-qa.md): ownership, framing persistence, quotas, replacement races/rollback/retries, retired access, demographic suppression, account email continuity and credential invalidation. They used isolated local data.
- Browser review covered main desktop and 390/320px layouts, local sign-in, voting feedback, creator/history/results/sharing and modals. That local review did not verify external email, outside-recipient access, social previews, physical-phone touch/native sharing or public load/abuse operation. See the later hosting checkpoint above for current email evidence.
- The latest copy audit reviewed later creator/OTP/error states in source rather than rerunning every flow. Its file-chooser automation did not open; that is a test-coverage limit, not evidence that the previously tested uploader is broken.
- A completed local feature can still be refined after Lance's review. New discrepancies belong in this tracker with a concrete next action. Do not claim new test passes from old QA entries or rerun data-changing tests merely because this document changed.

Version 2.0 replaces the overlapping prototype proposals and version-by-version narrative with the implemented baseline and the tracker above. The superseded brief is preserved only as [archived history](docs/archive/SPEC-v1.5-2026-11-24.md); it is not implementation guidance. Existing visual explorations and historical QA remain evidence, not competing specifications.
