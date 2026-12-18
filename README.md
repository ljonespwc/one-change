# OneChange

## OneChange on your Home Screen or Dock — live, 18 December 2026

Open [OneChange](https://onechange.me/) in a browser and choose Keep OneChange Handy beside the logo on desktop or Add to Home Screen in the phone or tablet menu. On Mac Safari, follow the Add to Dock instructions. The butterfly opens voting. Inside Facebook, the guide offers a clean link to open in Safari or Chrome. Save guest opinions before switching browsers. The installed app offers email codes first so you can finish signing in there. Voting and uploads need an internet connection. See [release checks](RELEASE.md).

## Relay voting reactions — live, 17 December 2026

When you vote, the face jumps and sends two lights around your chosen photo. No preference sends gold lights between the two photos. Sound is optional. Reduced motion keeps the faces still. The results stay on screen until you choose Next change. See [release notes](RELEASE.md).

## Faster comparison lists — live, 17 December 2026

The feed, comparison list and creator history load vote totals with each list query. Shared results keep the same faces without preloading reaction clips. Voting still preloads the clips and next pair. See [release verification](RELEASE.md) and [local timings](design-qa.md).

## Laptop voting, manual Next and creator decision times — live, 17 December 2026

The voting page reserves space for sharing and Next on laptops. The thank-you appears in the filling button while the next pair loads. Click Next change when ready. The private results for one change show timing after 20 measured opinions, with a median for each preference that has at least 10. Expand Overall median time to see coverage and time ranges. Existing votes retain their counts. See [release verification](RELEASE.md) and the [disposable preview](design-qa.md).

## Contained preference arrows — live, 9 December 2026

Bold curved arrows now sit fully inside the two photo-preference pills on the change page, connecting each choice to its photo. No preference has no arrow. Responsive layouts preserve the button heights, reactions and thank-yous. Released as `82633de` through staging and production after full CI, browser checks and asset/data/settings verification. Other pages, Meta Ads and unrelated billing work are unchanged. See RELEASE.md.

## Pressable voting controls and thank-yous — live, 9 December 2026

The change page now has coloured, raised preference buttons and 25 shuffled emoji thank-yous that briefly appear over the photos. The Help me decide label is removed; the compact photo-to-button spacing is retained. Existing reactions, zoom, locking and reduced-motion support remain. Released as `51bed66` through staging and production after full CI, responsive browser checks and asset/data/settings verification. Homepage, Meta Ads and unrelated billing work are unchanged. See RELEASE.md. The local repeat-voting review remains at http://localhost:3498/c/review-copper.

## Centered sharing and voting navigation — live, 9 December 2026

Skip and its reminder are removed. “Send this change to a friend” stays centered at every size. Before voting, the invitation follows sharing without an empty navigation row. After a choice, Next change appears centered; owners and local Repeat voting retain access to Next. Released as `8bc5f7e` through staging and production after full CI, responsive checks and asset/data/settings verification. Meta Ads and unrelated billing work are excluded. See RELEASE.md.

## Preference voting — live, 9 December 2026

On `codex/preference-voting-preview`, run `npm run build`, then `node --experimental-strip-types scripts/preview-preferences.mjs`. Open http://localhost:3492/__review for the homepage, voting, private/public results, account, uploader, phone layouts, completion emails and ten queued ad replacements.

This is the real application and Worker with disposable local D1/R2, local email and mock verification. It applies migration 0028 only to its in-memory database. No payment, image-generation or external-email provider is connected, and hosted analytics remain disabled on loopback. Sign in as `creator@example.test` using the local inbox to see a creator with ten opinions and one live change. Any other email starts a new voter. Restarting the harness resets its records. The regular canonical local app and its data are untouched.

Photos open zoom; only the three preference pills in one row below the photos cast a vote, with No preference in the middle. The first choice locks; the local Repeat voting switch replays without saving votes. Percentages live in the pills; creators retain totals and targets. Homepage examples use the same interaction with illustrative results, resetting only when switching examples. Legacy five-response votes and guest choices convert to Original / No preference / Proposed; no archive table or extra service is added. The old standalone prototype entry and five-button/result-bar UI are removed. See SPEC N32, design-qa.md and [the email/ad review](docs/PREFERENCE-REVIEW-2026-12-09.md).

Released through staging to production as `0b0cfad` after clean-install checks, 136 core tests, four human-verification checks, all 13 HTTP suites, exact-source CI, responsive browser checks and verified migration 0028. Vote totals, account progress, purchases and image records are preserved. See RELEASE.md. Meta drafts and external creative galleries remain unchanged; further animation refinements are deferred. The local review harness remains available. Earlier release notes below describe the previous five-response behavior.

## Shorter voting prompt — live, 8 December 2026

The voting prompt is “How does the change look?” The gray encouragement copy is removed and spacing below sharing is tighter, bringing voting controls up by about 89px at 390px phone width. Upload previews use the same wording. Button sizes, labels, order, rating values and actions are unchanged. Local review remains at http://127.0.0.1:3487/__test/mobile-photos. Released as b3dec9e after full CI, staging/production responsive checks, exact asset matching and data/settings verification. See SPEC C76/C78, design-qa.md and RELEASE.md.

## Invitation promise banner — live, 8 December 2026

The approved invitation is live on staging and production. A compact button sits below the copy, with “Free to post your change”, “No hurtful ratings” and “No comments from voters” beside it on desktop and stacked on phones. The peach “100 opinions within 72 hours. That’s our promise.” strip finishes the banner. Source a16e53d passed full CI, responsive browser checks and asset/data preservation checks. See SPEC C90, design-qa.md and RELEASE.md. Local review remains available at http://127.0.0.1:3487/c/voted-a through the existing read-only preview server; the full app on port 3436 uses the same component.

## Footer cleanup — live, 8 December 2026

The Privacy & ad measurement footer control is removed. Invite them and Contact us remain. Source d686b04 passed full CI and staging/production regression checks; see RELEASE.md.

## Shorter voting labels — live, 8 December 2026

The five responses are **Don't do it! · Not quite · Maybe · Looks good · Go for it!** across the voting controls, results, account breakdowns, homepage previews and newly generated result cards. Only the three middle strings changed; order, values, stored votes and reaction behaviour are unchanged. Source aa3903c passed full CI and staging/production checks. See SPEC C78 and RELEASE.md.

## Acquisition tracking — live, 8 December 2026

Ad visits now retain campaign attribution through voting, verified signup, publishing and sharing. Meta measurement runs in the background for U.S. visits. The footer measurement disclosure has been removed at Lance’s request; previously saved opt-outs remain honored. There is no automatic popup, banner or consent card. Non-U.S./unknown locations and browser privacy signals suppress Meta. The separate PostHog product funnel and four new launch reports are connected.

Source b5bec07 is released on staging and production with encrypted server credentials. Full CI, both builds, deployed assets and hosted PostHog ingestion are verified; real U.S. browser Meta traffic remains to observe. See ANALYTICS.md, SPEC C92 and RELEASE.md.

## Twelve adventurous changes — live, 7 December 2026

All twelve approved pairs, names, questions and eight comments are live on staging and production. The private `bold-changes-12` collection identifies them for future sharing/ad work without adding public labels or changing member-first feed priority. They start at zero votes; the earlier 110 seeds and their counts are unchanged. [The marketing handoff](docs/marketing/bold-changes-12.md) maps photos 151–162 to live change links, source files, prompts, crops and credits, with a matching JSON inventory for another agent. This was a D1/R2 data release; no Worker, frontend, schema, billing or generation changes were deployed. See SPEC C91 and RELEASE.md for checks and receipts.

## Faster voting reactions — live, 7 December 2026

The photo gives one soft 200 ms outward glow as its overlay and reaction face appear together. Results start after 200 ms and open over 300 ms; the face finishes its expression without delaying them. The travelling outline and photo bounce are removed. Reduced motion remains static.

Open http://127.0.0.1:3487/c/reaction-a with the existing `PHOTO_PREVIEW_PORT=3487 node tests/photo-transition-preview.mjs` review server running. Repeat voting starts on; click any response repeatedly to replay the real component behavior without saving votes. Refresh resets the example. No database, mail, payment or generation service is connected. Released as 93e1526 through staging and production; SPEC C04, design-qa.md and RELEASE.md record verification.

## Invitation after voting — live, 7 December 2026

The approved lavender invitation sits below results and the Sound/Report row, before the unchanged footer. It uses the approved heading, subheading, three checkmarks and “Get opinions on my change” action. It appears for voters without a live change; its button uses the existing ten-opinion unlock or full uploader. Existing creators keep the automatic five-for-five tracker at the top.

Read-only full-page review: run `PHOTO_PREVIEW_PORT=3487 node tests/photo-transition-preview.mjs`, then open http://127.0.0.1:3487/c/voted-a for the invitation or http://127.0.0.1:3487/c/creator-a for the creator tracker. These use the actual app with illustrative account/count responses, without a database or provider connection. The full local app remains at http://127.0.0.1:3436. Released as 93e1526 through staging and production; SPEC C90, design-qa.md and RELEASE.md record verification.

## Automatic five-for-five rewards — live, 7 December 2026

Every five qualifying opinions now automatically raises the live change’s opinion target by five, up to 200. The banner shows five angled progress markers, opinions received and the current target, with a brief acknowledgement when the target increases. The ten-opinion upload unlock remains. Migration 0027 preserves earned/spent progress and applies unclaimed groups; it is applied locally and on staging/production. Source 93e1526 passed 117 unit/configuration checks, all 12 disposable HTTP suites, both builds, exact-source CI and hosted regression checks. See RELEASE.md for recovery points.

Run `npm run dev` for the full app at http://127.0.0.1:3436. The isolated, interactive banner review is http://127.0.0.1:3436/tests/participation-preview.html; its controls use illustrative counts and never cast votes or change an account. The review entry is excluded from the hosted build. See SPEC C17 and design-qa.md for behavior and checks.

## Remember voting verification — live, 30 November 2026

C88 remembers a successful voting verification for a fixed 60 minutes within the authenticated browser session. Reloads and same-session tabs share it; another session or a new login does not. The server stores and checks the expiry, and later votes do not extend it. Both vote-saving routes retain per-opinion account/network limits and eligibility checks. Sign-in still requires its own proof; Cloudflare agent blocking is unchanged. No migration is needed. Source ce36237 is released on staging and production: 108 unit/configuration checks, all 12 HTTP suites, both builds, exact-source CI and local/browser release checks pass. All 64 assets per host match, with runtime bindings and durable data preserved. See RELEASE.md. The disposable preview's Test records page can expire its local grants to exercise recovery without waiting an hour.

## Compact voting choices — live, 29 November 2026

Tablets show all five response buttons in one row. Phones show three choices above two centered, equally sized choices. The approved wording, colors and reaction animations stay intact; desktop is unchanged. At 393px the choice group is about 272px tall, compared with 538px previously. Released as 100f2dd on top of the later-onboarding release; email remains after five opinions and profile after eight. SPEC C87 and RELEASE.md record checks and recovery points.

## Later onboarding prompts — live, 29 November 2026

C86 lets visitors give five provisional opinions before **Next change** asks for email. Verification saves all eligible choices once, including when the link opens on another device. Profile questions follow the eighth saved opinion, before a ninth; the ten-opinion upload unlock and celebration are unchanged. Existing votes, profiles and earned credits are preserved. Older one-choice sign-in links remain supported.

Migration `0026_later_profile_prompt.sql` replaces the fourth-vote database guard with a ninth-vote guard. It passed disposable database tests and is applied to staging and production. Application source 32975b9 is deployed to both, with matching assets and unchanged saved votes, profiles, participation and billing records. See RELEASE.md for versions and recovery points.

Verification: 104 core checks, three human-verification checks, TypeScript/Vite build and all 12 disposable HTTP suites pass. Browser testing covers five guest opinions, refresh, magic-link claim, profile after eight, and the tenth-opinion celebration leading to the unlocked uploader. After `npm run build`, run `HUMAN_PREVIEW_PORT=3507 node scripts/preview-human-check.mjs` and open http://localhost:3507/c/maya-fringe. This preview uses disposable D1/R2, local-only email and a mock verification widget; it sends no external mail and calls no payment or image provider. See design-qa.md for details.

## Blue and green enamel butterfly — live, 29 November 2026

The approved blue-left/green-right polished-enamel butterfly is live on staging and production. C85 covers the shared desktop/phone header, complete logo, seven email variants and email-preferences page, all three generated share cards, default Open Graph/Twitter image, retained logo-only social image, favicons, Apple home-screen icon and the Contact-page postage stamp. The wordmark paths and tagline are unchanged. Asset URLs use `v=enamel-20261129` for cache refresh. Final application source 9ad0dcc passed exact-source CI, 105 unit/configuration checks, all 12 HTTP suites and both environment builds; all 64 deployed assets per host and preserved runtime settings/data were verified. See RELEASE.md for versions and recovery points.

Local review: http://127.0.0.1:3490/__brand and http://127.0.0.1:3490/welcome. The isolated preview uses the actual app, share-card functions and email renderers with read-only fixture data. No email, vote, generation or payment calls are connected. To restart: `node --experimental-strip-types design-explorations/2026-11-29/enamel-brand/build-review.mjs`, then `PHOTO_PREVIEW_PORT=3490 node design-explorations/2026-11-29/enamel-brand/preview-server.mjs`. Build and 26 hosted-email/contact/completion-email checks pass; browser checks cover desktop, approximately 390/320px phone headers, Contact, change page, share cards and email previews, with no console errors or broken review images. See BRAND.md for artwork details.

## Voting verification and results heading — live, 29 November 2026

Interactive voting verification now appears immediately below the photos, above sharing and the response buttons, with “One quick check before you vote.” A waiting vote brings the complete check into view. Silent checks still occupy no space, and saved results do not show a voting check. The first-vote claim after sign-in keeps a usable prompt while loading. Results now say “Check out the results so far” with a downward arrow; the rotating acknowledgement and Change my vote link are removed.

Released as 179c1c7 on staging and production. Both hosted builds, 105 unit checks, all 12 HTTP suites, exact-source CI and responsive browser/recovery checks pass. Real production Turnstile completed silently at 320px and 768px; all 64 deployed assets and existing runtime bindings/data were verified. SPEC C84, design-qa.md and RELEASE.md record scope and evidence. The existing disposable `scripts/preview-human-check.mjs` harness now also offers a delayed-checkbox mode and remembers the selected mode through its local sign-in return.

## Visitor photo enlargement — live, 29 November 2026

On the public change/voting page, phone and compact tablet layouts (up to 1000px) let visitors tap either photo to open that side on its own. A small expand icon indicates the action. The shared image viewer preserves published framing and provides Close, tap-outside/Escape dismissal, Fit and zoom/swipe controls. Desktop photos retain their existing behavior. The upload viewer still shows its full source photo.

Run `PHOTO_PREVIEW_PORT=3487 node tests/photo-transition-preview.mjs` and open http://127.0.0.1:3487/__test/mobile-photos for the actual page inside a phone-sized frame. This read-only harness uses existing marketing photos and deterministic responses, with no database, email, generation or payment connection. `/c/cropped-a` checks saved framing, `/c/voted-a` checks an existing response, and `/tests/image-viewer-preview.html` exercises the upload viewer's existing source-image mode. C82 and C83 are released as 9088a07 on staging and production; RELEASE.md records verification.

## Admin analytics and shared access — live, 29 November 2026

`/admin` now starts with new accounts, unique votes, change uploads and live purchases. Choose 7, 30 or 90 Vancouver calendar days; each card includes the previous-period comparison, all-time total and daily trend. Expand Daily breakdown for exact counts or What these numbers mean for definitions. These counts read saved D1 records, independently of browser/PostHog tracking. Sandbox purchases, illustrative starter votes and seeded uploads are excluded. No migration or external reporting connection is needed.

The admin activity refresh fix (C89, released as f21d068 on 4 December) fetches on page load and whenever you return to an already-open tab or restore the page. Requests bypass browser caching; a dated update timestamp appears above the cards. `tests/admin-refresh.test.mjs` covers return events, hidden tabs, overlapping requests, failures and cleanup. The admin HTTP suite verifies a new signup and saved vote appear immediately for both administrators. Staging and production assets, configuration and saved data are verified; browser access was unavailable for this release. See RELEASE.md.

Verified `armonarani@gmail.com` now has the same Admin link and server permissions as verified `lancecj@gmail.com`, including reports and completion-email history. Source 9088a07 is released on staging and production, based on the completed upload/account release at 1b6a0a6. Hosted verification is recorded in RELEASE.md.

After `npm run build`, run `ADMIN_PREVIEW_PORT=3486 node tests/admin-http.mjs` for a disposable browser preview at http://localhost:3486/admin. Sign in as either administrator with the local inbox code. All activity shown by this preview is fictional; it uses in-memory D1/R2, sends no email and never calls Stripe. `npm test` includes the metric/date-boundary checks; `node tests/admin-http.mjs` tests both admins and unauthorized access through the full Worker/auth flow.

## Upload and account release — live — 29 November 2026

The reviewed uploader now runs at `/create` inside the existing navigation/header/footer in the release checkout. The loopback-only `/create-preview` shell and testing controls are excluded from hosted builds. Purchases appear as closed receipt rows in Your account; checkout starts from the photo flow. One live change per account replaces paid posting and monthly quotas, while the existing rolling-day abuse safeguard remains.

Lance authorized staging and production as one complete release, public upload access after ten opinions, and a US$25/day production image budget. The full release is live as source 1848c6c. Real production payment, package delivery, both images, publication, closing and the receipt passed. The authorized purchase totalled US$4.47 including tax; test content was cleared from the account. See BILLING.md for environment requirements and RELEASE.md for actual verification status; historical release entries below retain their original scope.

## Human voting protection — live, 28 November 2026

Source 076e323 is released and verified on staging and production. All 71 unit/configuration checks, ten disposable HTTP suites, both environment builds and exact-source CI passed. Existing content, votes, accounts, schema and runtime bindings are preserved. See RELEASE.md for versions and recovery points.

Cloudflare's detected Agent and supported Personal Agent policies are set to Block. Search and Training policies are unchanged. Managed Turnstile and shared server-side burst limits protect sign-in email requests, regular votes, vote edits and the first-opinion claim after email verification. The widget uses `appearance: interaction-only`: it takes no space until Cloudflare asks for interaction. Sign-in uses the compact size so the prompt fits narrow dialogs; voting uses the flexible size. Tokens must match the host and action, be fresh and pass Siteverify; an atomic local claim also prevents concurrent replay.

Hosted configuration uses `HUMAN_CHECK_ENABLED=true`, the environment's public `TURNSTILE_SITE_KEY` in `wrangler.jsonc`, and the corresponding encrypted `TURNSTILE_SECRET_KEY` Worker secret. Keep the two environments' keys separate. Enabled protection fails closed if configuration or verification is unavailable. The user keeps their choice and can retry. Previously open pages without the new client are told to refresh. Local development remains disabled unless explicitly enabled.

Vote-saving attempts are limited to 30/minute per account and 300/minute per network, shared across both saving routes; sign-in requests have a 30/minute network ceiling in addition to existing authentication limits. Reads, skips and results do not consume these allowances. Network keys are salted hashes, not stored raw addresses. Existing rate/verification tables and the five-minute scheduled job handle expiry; no migration is needed. This reduces automation and abuse, but does not prove unique human identity or guarantee that every agent is detected.

After `npm run build`, run `node --experimental-strip-types --test tests/human-check.test.mjs` and `node tests/human-check-http.mjs`. `node scripts/preview-human-check.mjs` serves the built application with disposable D1/R2, local-only email and a deterministic mock widget at `http://localhost:3482`. Its toolbar exercises silent, checkbox, failure, expiry and delayed responses. The harness and its mock are never part of a hosted build. See SPEC C80 and RELEASE.md for release status and recorded checks.

## Response labels and starter counts — live, 28 November 2026

The five responses are now **Don't do it! · Hmm, not quite · Maybe, maybe not · Sure, looks good · Go for it!** everywhere, including homepage result previews and sharing cards. Application source 062239b is verified on staging and production.

After that release was confirmed, Lance explicitly authorized illustrative starter counts for the 110 launch seeds and said he will inform initial testers. Each now has 10–20 baseline votes, totalling 1,642, with varied distributions. These are not real participation: actual vote rows remain separate. Tina, real votes, member-first priority, accounts, participation credits and completion-email records are unchanged. No public seed/simulated notices were added. Premium AI/Stripe work remains local and excluded. See SPEC C78–C79 and RELEASE.md for verification, private inventory and removal instructions.

## Homepage results previews — live, 28 November 2026

See results beneath each homepage hero pair opens a compact preview of the five-reaction chart, with the selected question and tiny original/proposed thumbnails. Each example has a different illustrative distribution totalling 100. These values are homepage presentation data only; no stored votes were added. Source 5198666 passed staging, production, mobile checks and exact-source CI. Premium AI/Stripe work remains local and excluded. See SPEC C77 and RELEASE.md.

## Homepage ideas and sincere voting reminder — live, 28 November 2026

The 30 colourful change ideas (12 initially on phones), desktop tag movement, community invitation and “Help someone decide” action are live. Alex’s beard-removal and Lou’s fuller-lips pairs now use consistent portrait crops in both the cards and hero. The change page includes the approved muted reminder beneath its voting question, disappearing with the voting controls when results appear.

Application source d41c706 passed staging, production, desktop/phone checks and exact-source CI. Premium AI/Stripe work remains local and excluded. No migration or content cleanup was part of this release. See SPEC C73–C76 and RELEASE.md for verification and rollback.

## Marketing photos and legacy cleanup — live, 28 November 2026

The approved homepage, seven photo pairs, square invitation card, wide Open Graph/Twitter card, default metadata and both empty-feed copy versions are live on staging and production from source 3c9b25f. Homepage: Maya (default), Alex, Lou, Mike and Dalia; empty feed: Nat; sharing: Lena. The approved reactions, “Got someone in mind?” heading, spacing and card-coloured thumbnail letterboxing are included.

Production contains **Tina plus the 110 approved changes**. The five older fully AI-generated examples and their five votes are deleted; all 22 obsolete public photo assets are removed. Tina and the approved inventory retain identical data and image hashes. Original unowned local fixtures were also removed, preserving all other local uploads. AI generation/Stripe remains outside this release. See [RELEASE.md](RELEASE.md) and SPEC C70 for verification and recovery limits.

Review [the live homepage](https://onechange.me/welcome) and [default social image](https://onechange.me/brand/homepage-social-20261128.jpg). The isolated local visual review remains on port 3468; its read-only harness is `private/marketing-preview/server.mjs` in the release checkout. Both empty states and the larger card previews remain available there for layout review.

The canonical app, product brief, and design references live here. The brand is OneChange (one word). The spelling audit covers UI, titles, sharing, accessibility and email templates; migration 0009 updates future account-change notices. The account refinements, 30-minute email-change rule and personal-style migration are released to staging and production on 25 November 2026; see RELEASE.md. SPEC.md tracks Completed, In progress, Planned — not started, Acceptance checks, Open decisions, and Deferred work. Its implemented baseline follows the verified app; its future requirements do not imply implementation or deployment approval.

- Live production: https://onechange.me · [Staging](https://one-change-staging.lancecj-github.workers.dev) · [Private GitHub](https://github.com/ljonespwc/one-change)
- Hosting and release commands: [RELEASE.md](RELEASE.md)
- Product brief and build tracker: [SPEC.md](SPEC.md)
- Selected direction: [DESIGN.md](DESIGN.md)
- Working rules: [AGENTS.md](AGENTS.md)
- Visual verification: [design-qa.md](design-qa.md)

## Launch seed release

All 110 approved pairs are live in production and staging with Lance's final export #11 copy, 59 contexts, exact approved framing/media and internal seed/provenance fields. Public IDs are ordinary random UUIDs; seed identity is not exposed in URLs, public APIs or metadata. The approved Original photo label, prominent creator commentary, member-first feed and expanded category matching are released as application source b733a8d. Production contains 116 changes: these 110 plus Tina and the five existing examples, with the five pre-existing votes preserved. Seeds started with zero votes. Billing, AI generation, premium services, removal of older examples and homepage replacement are excluded. Review: https://onechange.me/c/f9ecdaf8-e09d-4595-8260-59204e81ffb2.

The scoped operator utility requires an explicit environment: `node scripts/import-launch-seeds.mjs check --env staging` (or `production`). `ONECHANGE_SEED_MANIFEST_DIR` can point to the private environment-specific manifest directory. Modes are check, schema (only 0023), upload (hash-verified, refuses conflicting objects), import (insert-only, skips exact matches) and verify (public copy/framing plus all 220 served images). Use `--expect-zero-votes` only for an initial import verification; later real votes must be preserved. Production execution requires explicit release authorization. Receipts and photos stay outside Git.

## Run locally

Node 22.16+ and npm are used for this build.

```sh
npm install
npm run db:migrate
npm run dev
```

Open http://127.0.0.1:3436. The dev server binds to loopback. Votes, profiles, authentication sessions, reports, uploaded source photos, framing, and comparison history persist in `.wrangler/state`. D1 stores the records; local R2 stores the photos. Restarting the server preserves them. `npm test` checks vote eligibility, counting, publication limits, and replacement rollback; `npm run build` checks TypeScript and produces the Cloudflare build.

`.dev.vars` is ignored and contains a fresh app-specific `AUTH_SECRET` plus `LOCAL_EMAIL=true`. Never commit it. On a new checkout, create those values before starting. The D1 binding uses a local placeholder ID; no Cloudflare account or remote database is needed.

## Local milestone previews

Run `npm run preview:milestones` for the ten-opinion unlock, completed-vote-target celebration and follow-up results card. [Review links and scope](design-references/milestones/README.md). These visual previews use fictional data in a separate loopback server. The actual application now has automatic, database-backed milestone delivery; release status is recorded in RELEASE.md.

## Contact page and shared footer

Open [the live contact page](https://onechange.me/contact) or [the local postcard](http://127.0.0.1:3436/contact). It uses the existing header, a peach postcard form, green character, butterfly stamp, and left-side “Hi, I’m Lance” introduction beside a narrower postcard. The character peeks from the right on desktop and faces forward above the card on phones. Every application page uses the approved P.S. footer with a faint dotted divider, matching introductory text and purple Invite them / Contact us links. Both rows align across desktop; phones stack the two groups. Released through staging to production on 27 November 2026; source 38d507e and verification are recorded in RELEASE.md.

`POST /api/contact` sends through the existing Cloudflare Email Service. The recipient is fixed server-side to `lancecj@gmail.com`, the sender is `OneChange <hello@onechange.me>`, and Reply-To is the visitor’s name/email. Messages have escaped HTML and plain-text versions. Contact text is not stored in D1. Existing rate-limit records cap attempts at three per visitor per 15 minutes and 60 total per day; origin, size, field and honeypot checks apply before delivery.

For local real delivery, the root `CONTACT_EMAIL` binding in `wrangler.jsonc` uses `remote: true` and is restricted to Lance’s Gmail. Wrangler must be authenticated to the existing account. D1/R2 and account/login email retain their local behavior. Hosted contact delivery is wired to the existing enabled `EMAIL` binding; no new provider, resources, or migrations are required. Missing email configuration and provider failures show an error and retain the draft instead of displaying success.

Verified on 27 November 2026: two local browser submissions and a later production browser submission arrived in Lance’s Gmail Inbox. The earlier received headers confirmed sender, recipient and Reply-To, with SPF, DKIM and DMARC passing. The isolated release passed 41 unit/schema/contact checks, including eight focused contact tests, all seven disposable HTTP suites, TypeScript/Vite build and clean-install GitHub CI. Responsive/form and hosted evidence is in [design-qa.md](design-qa.md) and [RELEASE.md](RELEASE.md).

Research: Cloudflare’s [local real-email delivery](https://developers.cloudflare.com/email-service/observability/local-development/sending/), [Workers send API and Reply-To](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/), and [recipient-restricted bindings](https://developers.cloudflare.com/email-service/configuration/send-bindings/).


## Local AI upload preview

Open http://127.0.0.1:3436/create-preview with `npm run dev`. This separate uploader now runs the complete local journey: sign in, upload your own original and optional reference, buy through Stripe sandbox Checkout, create one real AI image, make one optional edit from the original photo or the generated version, choose the final pair, frame it and publish locally. The AI package costs US$3.99 plus applicable tax. Posting is free, with one live change and no monthly quota; paid posting is retired. Both generated versions stay available. Drafts, photos, purchases and jobs survive reloads and checkout redirects. The empty Proposed change panel offers Create my change with AI or Upload an edited photo, with a concise realistic-preview benefit and the copyable ChatGPT prompt directly beneath the upload choice. The purchase journey uses provider-neutral copy and describes the package as Your first image + one more included. Other options returns from the AI form without clearing the draft. Photo frames show Preparing photo and Saving photo feedback while work is in progress. Before generation starts, Remove photo clears either frame and saves that removal across reloads; the proposed frame returns to its two creation choices.

Image generation uses the real OpenAI API; Stripe purchases use test cards. Ignored server configuration enables generation and caps the initial test budget at US$10. See [BILLING.md](BILLING.md) for configuration, migrations and the webhook listener. Local testing controls and test-card guidance stay below the product UI. Private originals, references and results use local R2; draft/job state uses local D1 and a local Durable Object alarm runs each request once.

The working `/create` route remains available and shares the simplified local publishing rules; production remains unchanged. The loopback + `import.meta.env.DEV` entry excludes this UI from release bundles; server generation also requires explicit local-only configuration. Adopting it needs a deliberate creator-route change and hosted setup. No hosted migration, deployment or live billing activation is part of this work.

## Implemented

The interface now leads with the creator’s question, without decorative eyebrows or sign-in arrows. Guest opinions get the full reaction and results reveal before the email invitation on Next. C86 moves that invitation to five guest choices and the profile questions to eight saved opinions on staging and production. Creator steps use concise instructions and keyboard-accessible photo selectors; sharing puts Copy link and Send to a friend above the preview. Replacement confirmation, posting-limit recovery and private-result explanations remain readable. See design-qa.md for the verified journeys.

Responsive Wanderlight interface with a prominent comparison headline, framed photos, and playful pastel response controls; the approved launch inventory plus real member uploads; exactly five ratings; five guest opinions before email link/code sign-in, automatic credit and continuation, and a three-question profile after eight credited votes (C86, released); persistent one-vote-per-account/comparison; five-category results with animated colour bars and reaction faces; travelling-border and translucent-colour feedback; playful response labels and a prominent total-votes badge; Next/Skip; stable comparison URLs; Copy link/native sharing; report submission; profile editing and sign-out. C84 removed the normal vote-editing control and rotating acknowledgement; existing saved ratings remain supported by the API.

The approved Soft sculpted Blender characters are released: larger animated voting buttons, a transparent character over the edited-photo wash, and matching faces in result distributions. Saved votes trigger the facial response; reduced motion uses static poses and immediate results. The new assets and browser checks are recorded in SPEC.md (C32) and design-qa.md. This character integration is deployed to staging and production; see the 25 November release in RELEASE.md. Sharing stays centered directly beneath the photos before and after voting. Below it, the question and five choices smoothly give way to a centered Next change button, with the chart underneath. Repeat voting keeps Next change between sharing and the five choices. The same order applies on phones, with full-width Next change; reduced motion swaps immediately.

## Butterfly identity

Concept 23 is live on staging and production: editable SVG butterfly and the refined OneChange wordmark with **For a change, ask a human.**, favicons/Apple icon, branded share cards, a site social preview, and HTML authentication/account emails with plain-text alternatives. The desktop butterfly uses the approved 20% reduction. A compact menu keeps mobile/tablet navigation on one header row. See [BRAND.md](BRAND.md) for the asset inventory and [local brand/email previews](http://127.0.0.1:3440/implementation/) when the design server is running. C43–C45 record implementation and the 26 November release. Photo frames now prevent unintended internal scrolling; the original regression was repeated successfully on production.

Approved refinement under C46: smoother, slightly heavier custom SVG lettering with **For a change, ask a human.** This identity now covers the shared header, combined logo, sharing dialogs/cards, social metadata and HTML/plain-text email. The butterfly and site footer are unchanged. C47 records the verified staging/production release; source 826b84f, passing GitHub CI and rollback versions are in RELEASE.md.

## First-visit homepage — live

**Promise seal — live:** the orange soft 3D promise seal reads **100 opinions within 72 hours**. The seal overlaps the upper-right edge of the example card, extending into the white space above it on desktop and phones. The button follows the body copy with a compact 24–26 px gap. See it on [the live homepage](https://onechange.me/welcome), or use [the local preview](http://127.0.0.1:3436/welcome). The 12 KB standalone SVG is `public/brand/promise-seal.svg`; `scripts/build-promise-seal.py` rebuilds it using FontTools and the existing licensed Jakarta font (authoring only, no new app dependency). SPEC C55 and design-qa.md record verification. Released through staging to production from source b6c0b8b on 26 November; RELEASE.md records verification and rollback.

Open [the live homepage](https://onechange.me/welcome) at any time, or use [the local preview](http://127.0.0.1:3436/welcome) during development. It introduces the upload/feedback promise with five selectable original/proposed examples (copper hair, a nose ring, a clean shave, a tattoo and fuller lips), colourful surfaces and the existing reaction characters. Ten newly generated photos use the same five fictional people in a park, café, living room, patio and parked car; each proposed change edits its matching original. Its single purple hero action, Get started, enters voting. The hero sticker uses a different reaction and its matching voting label for each example; three custom purple/orange icons support the value propositions. Between the examples and those propositions, a soft peach panel reads **An outside opinion, without the pressure** and explains the five simple reactions, overall response, no comment section and no appearance scoring. This refinement is released under SPEC C59; RELEASE.md records source 1b874bd and verification.

New guests see it at `/`; returning and signed-in visitors enter voting. Exact change/results links stay on their destination with a smaller dismissible welcome. Continuing or dismissing remembers the introduction in this browser. The logo reopens `/welcome`; Meet OneChange from a shared link preserves a route back to that same change/results page. No account, vote or upload data is written by the homepage. C51 in SPEC.md records the implementation; source 8e28eb3 is verified live on staging and production as of 26 November. RELEASE.md records versions, checks and rollback.

Approved homepage sharing under C52 includes: a 1200 × 630 JPEG combines the approved promise, copper-hair example and reaction character. Open Graph and explicit X large-image metadata are rendered on the server for `/` and `/welcome`, with canonical URLs, descriptions and image alternatives. The first-visit preference does not affect crawler output. Shared comparisons retain their own question/photo. View [the live sharing image](https://onechange.me/brand/homepage-social-20261126.jpg). Live metadata/image checks pass; Lance confirmed previews work in text messages and Twitter on 26 November. Link-preview acceptance is complete.

## Participation and feed

The lavender number beside Your account shows your total opinions given. Hover, focus or tap it to see your counts for all five responses. Changing a vote moves it between categories without increasing the total. This badge and card are live on staging and production; SPEC C57 and RELEASE.md record verification.


An empty feed keeps the photo-led visual style: existing fictional hairstyle imagery, a clear no-new-looks message, refresh and site-sharing actions. First-time visitors see “Small change. Big opinions.”; returning visitors see the caught-up headline. Eligible creators can go to Get opinions or their existing results. No decorative image is added as a votable look, and the ten-vote rule is unchanged.

Ten distinct saved eligible votes unlock a new account’s first upload; earlier votes count and existing creators retain access. The first publication spends one earned ten to start at a 110-vote feed threshold. Each later ten can be claimed once on the live look, up to 200. Unspent credit is banked without expiry locally; replacements cannot reuse it. Shared links accept votes after feed exit. The upper bar shows remaining contributions and the earned action, without technical limit/total text.

The first-upload celebration appears once per account when posting is available. Completion appears once per change when its actual 100–200 vote feed target is reached, with See your results primary and Try another change secondary when another post is available. The existing ready-to-post banner remains, and completed private results retain a next-change invitation. Migration `0014_milestone_celebrations.sql` stores delivery markers across devices; the guarded claim endpoint prevents duplicate delivery. `node tests/milestones-http.mjs` covers thresholds, concurrent claims, edits, later votes and posting limits.

`/api/feed` excludes own/rated/retired/completed/visit-seen looks. Local Repeat voting can include owned and previously rated live changes for previewing; the server permits this only on loopback with its existing development flag. Closed, capped and visit-seen changes remain excluded, and vote-write rules stay unchanged. Initial-100 needs precede extension traffic; shortfall and age set priority, with soft variety penalties for the last three change categories/creators and small random tie-breaks. Exact URLs remain independent of feed selection. Audience targeting remains planned; Lance handles guarantee fulfilment operationally, outside the build list.

Migrations `0005_participation.sql` and `0006_voting_samples.sql` preserve existing data and add the participation rules plus eight zero-baseline fictional pairs. The latest released suite contains 33 unit/schema checks, including hosted schema parity and email isolation; see the current package scripts for the exact test command. After `npm run build`, `node tests/participation-http.mjs` exercises the built Worker with disposable D1/R2, including upload, concurrent claims, cross-client state, the cap, owner-only closing, safe retries and concurrent vote/close; it never opens `.wrangler/state`.

## Paired-photo navigation

Next change and Skip preload both incoming photos, then move the question/photo pair together with a short depth transition. The stage smoothly adjusts between square and portrait framing without stretching either crop; sharing stays centered below it. Reduced motion swaps immediately. Failed or slow loads retain the current pair, and navigating elsewhere cancels pending work. Normal voting, Skip and local Repeat voting use the same path. Released to staging and production on 25 November; see C40 in SPEC.md and the photo-transition release in RELEASE.md. The Repeat voting feed exception remains local only. Idea 5’s travelling vote reaction is deferred. See C38 in SPEC.md and the 25 November paired-photo entry in design-qa.md.

## Gentle encouragement after skipping

After five consecutive explicit skips in the current app visit, the next unrated comparison shows a small, dismissible reminder above the five responses: “Got a take on this one? Your honest opinion could help [name] decide.” Skip stays available. Dismissing the reminder keeps it quiet until a vote starts a fresh cycle. A successful vote, including Toss-up, clears the counter; a failed save or abandoned sign-in does not. Local Repeat voting previews also clear it so the interaction can be tried without saving votes. Next, navigation, and reporting do not count as skips. Nothing is stored in the database; a full reload starts a fresh visit.

## Creator flow

The header has Give an opinion, Get opinions, Your results, and Your account (or Sign In). Internal navigation retains the loaded app and session, including empty-feed recovery and query-bearing create/results URLs, with browser Back/Forward support; it does not reload scripts or repeat session checks. Navigating away from an unfinished creation asks before discarding the draft. `/create` requires the one-time ten-vote unlock for new creators, then signs in before selecting photos, accepts separate JPG/PNG/WebP files up to 8 MiB each, and offers Portrait (3:4) or Square (1:1). Landscape input files are accepted and framed into one of those shapes; landscape display is not yet offered. Both upload areas accept a single dropped image as well as Choose photo, including replacement of an existing image. The target highlights while dragging over it; dropping files elsewhere does not navigate away. File-picker and drop paths share the same validation. Each photo supports pointer/touch dragging, arrow-key adjustment, zoom with a live percentage for matching the two photos, and Reset. Both photos share the chosen ratio; the approved crop stays the same across desktop, phone, history, and shared links. Source files are retained, with normalized crop metadata in D1.

The photo step asks for a real original of the creator and no nudity or sexual content. The final preview asks whether only the intended feature changed and whether framing/pose/lighting are comparable; Check my photos returns to framing without discarding the draft. These reminders do not run an AI detector or moderation service.

The creator form now asks for a public first name/nickname, a required editable question, and **Anything you’d like to add? (optional)** (up to 250 characters). The separate What changed? field is removed. Idea chips prefill the question until the creator edits it; later selections preserve manual wording. Optional context appears beneath the question in preview, voting, full results and private history. A persistent hint explains that it is public. Empty context adds no block, and disabled Preview uses the not-allowed cursor. A blank-change ChatGPT prompt still helps with externally generated edits. Desktop/phone previews use the public quoted-context treatment and Original photo label. The original-is-me/public-sharing checkbox and server requirement are removed locally on 29 November. New comparisons start at zero votes and use immutable UUID URLs. Owners see their results directly and cannot vote on their own comparison, in normal voting. Local Repeat voting also works on an owned comparison, previews one response without saving it, and clears on leaving or refreshing.

Migration `0012_comparison_context.sql` is applied locally and to staging/production with all existing records preserved. New posts use the final question for their internal change label; old labels remain intact. This refinement is **released to staging and production** from source c0fc94e; see RELEASE.md. After `npm run build`, run `node tests/creator-context-http.mjs` for disposable upload/context persistence, validation, history and privacy coverage.

`/your-comparisons` separates the account's current and past comparisons, with refresh, sharing and clear feed/link-only/closed status, all five result counts/percentages, and links for active comparisons. Replacing a live comparison requires explicit acknowledgement; the old comparison and its final counts stay in private history. Its public page and image routes stop serving. Retirement and insertion use one D1 batch, so failed publication leaves the previous live comparison intact. Retried publication with the same ID returns the saved comparison instead of using another allowance.

**Close voting** is available on live cards and full owner results. Confirmation stops feed/shared-link voting, keeps photos/results private and frees the live slot. It does not refund posting usage or spent extension credit, and there is no reopening control. Only the owner can close that exact ID; repeats are safe and cannot close a newer replacement. Public pages and image endpoints stop serving the look. Closed/missing shared URLs explain unavailability and offer Give another opinion. A vote racing with closure either saves first or receives an unavailable response.

On 29 November, Lance replaced the previous monthly/paid-posting model with free posting, **one live change per person and no monthly quota**. The existing three-publications-per-rolling-24-hours safeguard remains. The beginning of Photos warns anyone with a live change that posting the new one will close voting on the old one and preserve results. Preview names that change and requires explicit close-and-post confirmation. No posting-credit balance, capacity counter, paid-post button or replacement dropdown remains. The Worker and migration 0025 enforce replacement atomically. This revision is local only.

The allowance component shows a notice only when the rolling-day safeguard blocks publication, including the next permitted time in the browser’s timezone. It refreshes when that time arrives. Photos remain available while posting is blocked. There is no monthly reset or usage counter. Migration 0025 preserves all existing data and refuses conflicting multiple-live owners rather than closing them automatically.

The local R2 binding remains emulated. Independent hosted staging and production D1/R2 resources are configured in RELEASE.md. Hosted uploads require an explicit pilot email allowlist, currently empty; local uploads require the local flag and loopback hostname. Server checks cover authentication, origin, total request/file size, MIME/signatures, and crop bounds. Image decoding/dimensions are checked in the browser. Additional media sanitization/metadata processing is outside the current build plan. Reporting already stores flags; manual report review is implemented locally in the admin dashboard. The pilot allowlist is a launch setting, not a missing feature. Real AI generation is implemented only in the separate local preview. The explicitly configured local sandbox has working test checkout and purchased balances; see BILLING.md. Hosted Premium controls remain disabled.

The creator/results HTTP suites explicitly prepare their own already-unlocked creator accounts; the participation suite tests earning access. `node tests/creator-http.mjs` exercises the local end-to-end API with separate test accounts and retires only its own test comparisons afterward. It preserves the existing fixture votes. Tests include racing replacements, idempotent retry, owner privacy, image access after retirement, and the rolling-day limit without a monthly quota.

The app uses React/TypeScript, Vite, a Cloudflare Worker, D1 (SQLite), and Better Auth. This takes the Workers/D1 and passwordless patterns from Wanderlust without its Next/OpenNext layer, live resources, or travel data. Local fonts are Jakarta, licensed under OFL in `public/fonts/OFL.txt`.

## Results, sharing, and account email

From **Your results → See results**, open `/your-comparisons/<id>` for a dedicated owner-only view, including retired looks. It shows saved totals, every response, a descriptive result summary, and private Gender/Age breakdowns. Each field waits until every populated group has at least 10 responses; otherwise the whole field is withheld to prevent subtraction from exposing a small group. No individual votes/profiles or cross-filters are returned. Public `/c/<id>?view=results` shows overall totals with a route back to voting; `/c/<id>` keeps the usual vote-first presentation.

**Send this change to a friend** or **Share results** opens opinion-request and result-snapshot cards. The request card has no totals. The result card includes all five responses, the vote count, and a capture time; its link opens current results. Uploaded photos retain their saved framing. PNGs are rendered in the browser with bundled fonts (1200 × 1500 portrait; 1200 × 1330 square). Sharing fetches saved counts, so Repeat voting previews never enter the card. Copy and native URL/file sharing are available according to browser support. Sharing panels no longer include a Save image action. The F/P/V/S/R review refinements are released to staging and production under SPEC C49; see RELEASE.md. Localhost links remain local. Hosted HTML includes Open Graph/Twitter metadata and an accessible preview image. This link-preview feature is complete and accepted; no extra paired-image renderer is required.

Share OneChange in the footer opens a general-site invitation with a 1200 × 1200 PNG using the fictional Jules pair, a root URL into the first-visit homepage or returning voting feed, and native sharing where supported. It stays separate from exact-look/result sharing. Links use the current origin; onechange.me now serves production. Email invitations remain planned; referral rewards and tracking are outside the plan.

**Your account** opens `/account`, with profile editing and save confirmation, inline email changes and sign-out; Your results stays in the shared navigation. The released N35 revision asks gender, age range, and **Are you considering a change of your own?** with **Yes**, **Maybe**, and **I’m just here to vote**. Migration 0029 adds a separate nullable `change_intent`; existing `personal_style` and `country` answers remain stored and are never reinterpreted or overwritten by the new form. Age and gender stay prefilled. Returning accounts with at least eight distinct opinions must answer the new question before another distinct vote, while existing votes and posting access remain intact. Both the form and server validate all three fields. Intent is private to the account’s own session; creator breakdowns use Gender and Age only, retaining the ten-per-group privacy threshold. Migration 0029 and the matching code are released on staging and production, with legacy answers and saved data verified unchanged. Profile dropdowns retain native select controls, inset chevrons, and required-field validation. Current purchase/account behavior is otherwise unchanged.

**Your account → Change your email** skips the current-mailbox code when the server session was created less than 30 minutes ago; older sessions verify the current mailbox first. Both paths verify the new mailbox and notify the old address after completion. The original sign-in time, not activity or session refresh, determines eligibility. The server rechecks when the change starts, and the form adds the current-email step if its window has expired. This refinement is deployed to staging and production. Verification codes use the private inbox locally and Cloudflare email on the hosted environments. The new address is normalized and verified before changing the existing account; an occupied address is rejected without merging. The same account ID retains profile, votes, comparison ownership, and allowances. Migration `0003_email_change.sql` guards the update and atomically invalidates older pending credentials and writes the old-address notice. `0004_notice_copy.sql` updates only the wording of future notices; existing messages, guards, and cleanup rules are preserved. Resending a new-address code requires the still-valid, authorized change, respects a 60-second cooldown, rotates the code, and does not extend the original 10-minute window. Better Auth verifies the code with the existing five-attempt limit. Account recovery without access to the old mailbox is unimplemented and deferred, alongside account/photo deletion and retention, until there are more users.

All app modals now use the voting page's soft colours and tactile controls. Native dialog keyboard containment, Escape/close, focus return, and reduced-motion support remain intact. Newly selected modal purposes receive heading focus. The browser owns its native reload/leave warnings.

`npm test` includes the results/privacy and email-change database checks. Prefer `node tests/account-http.mjs` for a fully disposable account/results/email integration check. The older `node tests/night-http.mjs` uses separate accounts and comparisons in the running local app to verify creator access, demographic suppression, same-account email changes, resends, invalidated credentials, private retired results, and cross-client continuity. It retires only its own test comparisons and compares all pre-existing live vote counts before and after. It intentionally does not send external email or exercise live sharing services. Repeated integration runs can hit the real authentication rate limit; let its one-minute window expire rather than weakening it.

## Repeating votes locally

**Repeat voting** starts off in a fresh localhost/loopback browser and preserves an explicitly saved on/off setting. Start voting in the unlock flow switches it off so progress uses saved votes. It earns no unlock or extension credit. The five responses remain available after each click. Each response replays the motion and previews one replacement vote in the results; none is sent to the vote-saving endpoint. Refresh, navigation, or switching it off clears the preview. Turning it off returns to normal persistent voting and the account's actual saved vote. Sign-in and profile requirements still apply. The switch is not rendered on public hostnames.

## Optional sound

**Sound** starts off and remembers its setting in this browser. Turning it on previews a quiet two-note cue; votes play a brief variation and Next/Skip a softer tap. Audio is synthesized locally through Web Audio, with no external assets or requests. Switching it off stops the audio. Browser audio restrictions never prevent voting.

## Fixture and transport notes

On 25 November, Lance explicitly authorized adding selected local comparisons to OneChange.me. Production now includes Tina plus Maya, Marcus, Priya, Owen and Elena. All six started at zero; subsequent votes are live activity. Tina’s source images and saved portrait framing were copied, and her look belongs to Lance’s existing production account. Its existing local creator access was retained without copying qualifying votes or credits. The five fictional pairs use the already-deployed image assets. Local data and staging were not changed; hosted upload gates remain closed. The six-look inventory alone is insufficient for a new account to complete the ten-distinct-vote unlock. See RELEASE.md for the verified import.

The local UI deliberately has no design/sample/temporary labels or caveats, at Lance's explicit request. Nina, Theo, Maya, Jules, Marcus, Priya, Owen, Elena, Sam, Ruth and Alex are fictional AI-generated adults. Each PNG/WebP contains an original/edit diptych, displayed with matching CSS crops. Generation prompts are preserved in `asset-provenance/`. Nina starts with counts `[5,10,25,40,20]`, Theo with `[9,18,31,28,14]`, and Maya with zero. The eight newer pairs start at zero; their prompts are in `asset-provenance/participation-samples.json`. These are fixtures, not real users or participation; actual locally saved votes are added to those baselines.

Email verification uses Better Auth with actual expiring credentials and sessions. In local development, delivery goes to local D1. Hosted delivery is enabled through this app’s verified hello@onechange.me sender; a real staging code reached Gmail with SPF/DKIM/DMARC passing. See RELEASE.md for remaining hosted acceptance checks. The Open email link appears only locally and opens the development message. Clicking the magic link signs in and returns directly to the comparison, with no intermediary confirmation screen. Previously issued links also redirect directly. Codes can be entered in the original window. A real production code login, saved profile, reload/deployment continuity and sign-out passed on 24 November. Invalid/expired magic-link callbacks show a fresh-link/code recovery prompt and keep the intended page. `/api/mail` requires both the private local flag and a loopback host. Cloudflare hosting is configured independently. Real image generation is connected only in the separate local preview. AI payments are connected only in the local sandbox; paid posting is retired.

Hosted Premium and generation remain disabled and unreleased; the separate local preview is connected for testing. The report-handling dashboard is implemented locally; see below. Lance owns the 100-opinions-within-72-hours guarantee operationally; it is not a software build item. Additional upload-readiness work is outside scope; deletion, retention and mailbox-loss recovery are deferred. Reporting stores a review request and does not automatically ban or remove content. Hosted HTML now includes exact-look social metadata; the edited photo is the uploaded look’s preview, and its link shows both photos. Generated PNG cards and Copy link remain available. Text/Twitter link previews are accepted following Lance’s tests and the live metadata/image recheck. Production magic-link and account-email-change completion, native image-file sharing, pointer/touch drag-and-drop, and clipboard transfer into another app still need hands-on validation. Browser file selection, keyboard crop/zoom, preview, draft preservation and publication now pass on disposable data. Production code sign-in and staging inbox delivery are verified. Disposable integration/browser QA covers saved voting, ten-vote unlock, earned extensions, results, sharing cards and closure; see design-qa.md for the exact coverage and limits.

Canonical path: `/Users/lancejones/projects/one-change-comparison-app`. The attached ChatGPT/Codex folder is an entry point, not a second source tree.

## Product wording

**For a change, ask a human.** sits beneath the refined OneChange wordmark and selected Metamorphosis butterfly. This identity is released across the site, share assets, metadata and email. It supersedes the earlier Humans Helping Humans tagline; see BRAND.md.

The product noun is **change**. Navigation uses **Give an opinion**, **Get opinions**, and **Your results**; the next action is **Next change**. Pages, dialogs, notices, account copy, accessibility labels, share cards and metadata use the same vocabulary. The voting question retains “how does the change look?” Photo labels are **Original photo** and **Proposed change**, with the purple styling preserved and the sparkle removed. Uploads accept a real or AI-edited second photo; the optional ChatGPT prompt remains available. Internal comparison/look identifiers, stored user content and historical emails are unchanged. This wording update is deployed to staging and production.

## Progressive onboarding — original release history

C54 introduced the first guest turn, the **Ready for another?** sign-in invitation on Next change, portable first-opinion credit through magic links or codes, and profile questions after three distinct saved votes. Released C86 supersedes that timing with five/eight; the top section records its current behavior. Existing account/results sign-in keeps its destination. No extra vote-confirmation screen remains. Guest choices do not change public totals until verified; profile-free saved votes count toward the ten-vote upload unlock and feed-extension credit. Profile answers enrich earlier votes automatically.

Source 67a949b was released through staging to production on 26 November 2026. Migration 0013 is applied locally and on both hosted databases. It changes the credit view and adds an atomic fourth-vote profile guard without rewriting existing votes, profiles, uploads or credit. Live desktop/390/320 px guest-flow checks and all 56 served asset comparisons passed. See RELEASE.md for versions, recovery points and verification limits.

Verification: `npm test` (33 checks), `npm run build`, and the disposable `onboarding-http.mjs`, `account-http.mjs`, `participation-http.mjs`, `creator-context-http.mjs`, and `hosted-http.mjs` suites. These integration tests use in-memory Worker/D1/R2 state, not the user's local database. See SPEC C54 and design-qa.md for browser evidence.

## Admin report dashboard — live

Open https://onechange.me/admin (or http://127.0.0.1:3436/admin locally) and sign in with verified `lancecj@gmail.com` or `armonarani@gmail.com`. The server controls access; other accounts and email aliases cannot use the admin APIs. Local sign-in uses the existing Open email inbox.

The report queue groups flags by change, with Needs review/Resolved views, photos, reasons, timestamps and review history. Dismiss reports leaves visibility alone. Remove change requires confirmation and blocks public viewing/voting while keeping photos and votes; Restore change respects creator closure and normal feed limits. **Flags do not pause or hide changes.**

Migration 0015 is applied locally and to staging/production. Source 42f2aa7 is released; RELEASE.md records verification and rollback limits. Run `node tests/admin-http.mjs` after the build for disposable auth/report/moderation checks. For hands-on testing without changing existing data, `ADMIN_PREVIEW_PORT=3442 node tests/admin-http.mjs` starts an isolated server with fictional cases and local-only email. C62 and design-qa.md record verification.

## Product analytics

PostHog is live on staging and production with explicit page views and funnel events, with production/test separation, a launch dashboard and scoped MCP reporting. See [ANALYTICS.md](ANALYTICS.md) for configuration, event definitions, privacy controls and verification; [RELEASE.md](RELEASE.md) records deployment status. Missing or blocked analytics never blocks voting or uploads.

## Founder completion emails — live

The three inbox-approved founder messages are connected and verified on staging and production, released from source `050f81c` on 28 November 2026. The first accepted send introduces Lance and requests suggestions/optional testimonial permission; the second welcomes the creator back; third and later sends use the shorter results note. Sender is **Lance at OneChange <hello@onechange.me>**, with replies going to **lancecj@gmail.com**.

A qualifying vote queues one durable record per change at its actual opinion target. The existing five-minute Worker schedule sends independently of owner visits and the in-app celebration. The results button points to the exact private `/your-comparisons/{id}` page; sign-in returns there and other accounts cannot retrieve its private results. Closing/replacing an already-completed change preserves its queued email; moderation removal and opt-out suppress pending sends. Later target extensions do not send another email for the same change.

`/admin` includes **Founder emails**: filter by creator email, see per-account send totals, the message version, target, time, attempts and status. Provider acceptance receipts are stored; inbox delivery and opens are not tracked. Known pre-acceptance throttles get bounded retries. Interrupted or ambiguous sends are held for review. **Your account → Email notifications** controls future messages; the email footer opens a confirmation page so merely opening a link cannot unsubscribe someone. Sign-in/account emails are unaffected.

Migration `0022_completion_emails.sql` is applied locally and on both hosts. Historical completions are suppressed to prevent a backlog. `COMPLETION_EMAIL_ENABLED` is enabled locally and on staging/production. Set it explicitly to `false` to pause automatic sends, retaining the ledger. Keep schema and send history when rolling code back; see RELEASE.md for versions, recovery and verification limits. Concurrent billing/generation migrations 0016–0021 were not deployed.

Checks: `npm test`, `npm run build`, and `node tests/completion-emails-http.mjs`. For isolated visual review, `node tests/completion-emails-http.mjs --serve` uses port 3458, disposable in-memory data and a local inbox; it sends no real email. The integration test covers threshold votes, three versions, private links, signed-out return, cross-account denial, preferences and admin authorization. See SPEC C66 and design-qa.md.
## Sandbox billing

The US$3.99 AI package is connected to local test Checkout, purchase history, AI balance and refunds. It covers one initial generated image and one optional edit from the original or generated version. Unstarted packages do not expire and are refundable within 30 days, including corresponding tax. Posting is free, one live change, no monthly quota, with the existing three-publications-per-24-hours safeguard and explicit replacement confirmation. The old posting product/price are inactive in Stripe sandbox; new checkout is rejected, while historical receipts/refunds remain supported. Real generation is connected through the separate preview and the account links to saved AI changes. See [BILLING.md](BILLING.md) and SPEC.md. No live billing or hosted deployment is enabled.

After `npm run build`, run `node tests/credits-http.mjs`, `node tests/generation-http.mjs` and `node tests/account-http.mjs` for disposable full Worker/D1/R2 coverage. `npm test` passes 95 unit/schema checks. Premium migrations 0017–0021 and 0024 preserve saved data while adding credit spending/refunds, saved generation drafts/jobs, immutable package inputs, original-based editing and the current one-image-plus-one-optional-edit limit. Migration 0024 records the actual purchase subtotal for accurate refunds. Premium migrations have been applied locally only.
