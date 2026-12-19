# One Change — local build verification

## 19 December 2026 — Give opinions

Source `06fa253` passed 152 core tests, four human-check tests, 13 disposable HTTP suites and GitHub CI. Chrome on staging showed the same three navigation labels at desktop and phone widths without overflow. Get opinions opened the locked creator page, and Give opinions opened voting with its active link. No votes were cast.

Staging and production passed health, five entry routes, app manifest, private mail protection and 73 asset checks. All ten ad destinations passed on production, including both photos for each of five distinct comparisons and the welcome page.

## 19 December 2026 — N47 creator results

Source `e83ccfb` passed 152 core tests, four human-check tests, 13 disposable HTTP suites and the local, staging and production builds. Chrome, Firefox and WebKit verified current and past results across 13 viewport sizes from 320 to 1440 pixels wide. Tests also covered the share buttons and links, timing thresholds, group privacy and eligibility, retry, sign-out and a manual refresh with unchanged counts. The 320-pixel check caught an overflowing 100% group label. The smaller percentage type passed the rerun.

A disposable local account had one active change with 90 opinions and four closed changes. A second local test closed the active change, verified that all 90 votes and private timing survived a reload, and confirmed its public link became unavailable. Other checks exercised 90 screen switches with delayed reads, unanswered pairs, framing, draft restoration, manual Next and exhausted-feed recovery.

Staging and production used the served app with simulated owner responses at 1366, 820 and 390 pixels. A refresh moved a total from four opinions to five. A closed change showed 40 opinions, expandable timing, and a working return link. Public and signed-out endpoint checks used the deployed services. No live sign-in, participant vote, upload or purchase was part of the test.

## 19 December 2026 — navigation and unanswered pairs

Source `5f27e26` passed 152 core tests, four human-check tests, 13 disposable HTTP suites and all three builds. Chromium, Firefox and WebKit passed 240 screen checks across 12 sizes, 486 framing checks, and draft restoration in both shapes.

On a disposable signed-in account, each browser switched screens 30 times across six widths. With 600 ms added to feed, comparison and library reads, the slowest observed first visible target was 69 ms after click. These are local render observations after initial page load. Three unvoted pairs remained eligible. Two uploaded fixture photos and the Question step survived a round trip. Three distinct votes with manual Next exhausted the test feed and stayed saved on reload. Additional simulated checks covered a closed pair, late responses, a failed refresh, reappearing inventory, guest choices, purchase status and sign-out. Hosted account data was simulated. No real votes, charges or uploads were needed.

## 17 December 2026 — N42 Relay

145 core tests, four human-check tests, 13 disposable HTTP suites, TypeScript checks and the build passed. Tests cover the jump and light timing, all three choices across three frame sizes, reduced motion and the synchronized audio cues.

In the local browser, all three choices worked. Rapid repeat voting left one animation, resizing cleared it, and reduced motion showed still faces. Sound could be turned on and off. The compiled guest flow locked a saved choice, showed the thank-you during the fill and left 17 pixels below Next change at 1280 × 720. Reloading showed the saved result without replaying the reaction. Keyboard navigation advanced to the next pair only after activation.

Staging and production loaded both photos and three aligned controls without horizontal overflow at 1512 × 850, 1280 × 720, 768 × 1024, 390 × 844 and 320 × 640. At 320 × 640, and on a phone with longer context, scrolling can be needed. The saved production result had 17 pixels below Next at both laptop sizes. Both hosts passed 125% zoom and shared results showed three percentages without creator timing. No hosted votes were submitted. The production feed had enabled choices and no visible or application errors. The third-party Turnstile frame logged four console messages at error level.

Immediately after the production deployment the Admin and Create script hashes did not match. Direct requests then returned the expected JavaScript, and two consecutive full verifications matched all 64 assets. Both hosts retained their schema, runtime settings and data fingerprints.

## 17 December 2026 — N41 performance and regression checks

With disposable D1 and R2, 142 core tests, four human-check tests, 13 HTTP suites and the TypeScript build passed. The unused-locals and unused-parameters checks were clean. The new tests compare guest, voter and owner list rows with individual results, including No preference, a five-slot legacy baseline, mixed timing coverage, private fields and retired changes. All 15 direct packages have a current use.

Each local build ran three times against 123 synthetic comparisons and 2,460 votes. Each run used three warmups and 21 measured requests per endpoint. The table shows the middle run median for each endpoint, including local dispatch and response reading. Production page load times depend on the network and device.

| Anonymous request | Database calls before → after | Local median before → after |
| --- | --- | --- |
| Feed of 20 | 22 → 2 | 5.26 → 2.26 ms |
| All 123 comparisons | 125 → 2 | 18.49 → 2.63 ms |
| One comparison | 3 → 3 | 2.46 → 1.84 ms |

The shared results page rendered the same 35/10/55 split on separate cold origins. It skipped two reaction clips totalling 597,318 bytes and kept both idle and rest assets. The local voting page requested both clips. A test choice played a reaction while the thank-you appeared in the disabled button. Enter advanced to the preloaded pair once the button was ready. Creator sign-in and the completion dialog led to all three medians. Expanding the private breakdown exposed the timed count of 80 out of 100.

Staging and production served the same 64 verified assets. Both retained the previous record counts, vote totals by rating, public comparison data, triggers and runtime settings. Feed entries matched the comparison list. Private API access checks passed. Both sites loaded both photos and aligned three choices with no horizontal overflow at 1512 × 850, 1280 × 720, 768 × 1024, 390 × 844 and 320 × 640. On a previously answered production change, Next ended 17 px above the bottom on both laptops and the 390 px phone, and 76 px above it on the tablet. The 320 × 640 phone still needed vertical scrolling. Both viewers reached 125% zoom and closed. Shared results showed all three counts with timing hidden. The signed-in production library showed its empty state. No hosted votes or test accounts were created.

## 17 December 2026 — N38, N39 and N40 release verification

Staging and production served the same 64 verified assets from `a451897`. Each hosted browser check used a test analytics tag. At 1512 × 850, 1280 × 720, 768 × 1024, 390 × 844 and 320 × 640, both photos loaded, the three choices aligned, and the page had no horizontal overflow. Staging showed an unvoted change. On a previously answered production change, Next ended 17 px above the bottom at both laptop sizes and at 390 × 844, and 76 px above it on the tablet. The 320 × 640 phone required vertical scrolling. Zoom reached 125% and closed on both hosts. Shared results showed all three counts without decision times.

No hosted vote or test account was created. The signed-in production library loaded with no changes in that session. Private medians, the expanding table, vote capture, the button fill and the transition were exercised in disposable local sessions. The final design keeps only percentages, opinion counts and available medians on the cards. The timed count appears only when the table opens.

## 17 December 2026 — creator decision times, local review

N40 uses disposable D1 and R2 with the local inbox. Recreate it with `npm run build` followed by `PREFERENCE_TIMING_FIXTURES=1 PREFERENCE_PREVIEW_PORT=3556 node --experimental-strip-types scripts/preview-preferences.mjs`. Open `http://localhost:3556/your-comparisons/review-copper`, sign in as `creator@example.test`, and use the sign-in link at `http://localhost:3556/__test`. No live services or persistent data are needed. The preview loads local marketing photos and fictional votes, with one live and four closed changes. Restarting the server resets this data.

| Example under /your-comparisons/ | Expected result |
| --- | --- |
| review-copper | 35%, 10%, 55%. Medians 3.2 s, 4.1 s, 1.6 s. Overall 2.4 s from 80 of 100 opinions. Open the summary to see 8, 22, 34 and 16 opinions. |
| review-full | All 40 opinions timed. Three medians. |
| review-partial | 24 timed. Only the original has at least 10. |
| review-small | 19 timed. No timing panel yet. |
| review-legacy | 50 historical opinions. No timing panel. |

Verified all five states, shared results without timing, pointer and keyboard disclosure controls, and aligned cards from 320 to 1512 CSS pixels. In a separate disposable voting session, five guest choices saved only after verification. A preloaded pair started fresh, opening Share dropped only the time, and signed-in voting and zoom retained valid timing. Simulated visibility changes, slow or failed decoding, stale pairs, repeated choices and the five-minute limit were checked separately. Typecheck, local build, 143 core tests, four human-check tests and all 13 isolated Worker HTTP suites passed. No deployment or persistent database migration.

## 17 December 2026 — thank-you inside Next, local review

N39 now uses the existing 25 shuffled messages in the filling button. A single 28px white circle holds the emoji above the moving fill. All 25 messages fit on one line at 320 × 760, 390 × 844, 1280 × 650, 1512 × 850, 1180 × 820 and 820 × 1180. The photo overlay is removed. The button dimensions stay fixed throughout the fill. Verified repeat voting, the result announcement, the fade into Next change, a delayed photo, failed load and retry, manual advancement and reduced motion. The isolated build, TypeScript, 144 automated checks and 13 HTTP suites passed.

## 17 December 2026 — laptop layout and manual Next, local review

Run `PHOTO_PREVIEW_PORT=3537 node tests/photo-transition-preview.mjs`. Open `http://127.0.0.1:3537/c/review-maya` for the full window and `/tests/laptop-preview.html` for switchable 1512 × 850 and 1280 × 650 laptop views and iPad in both orientations. These are scaled browser viewports. Both routes use the five existing homepage pairs, illustrative counts and Repeat voting. No votes are saved.

- On the same portrait results fixture (`/c/answered-a`), Next moved from 218px below the fold to 18px above at 1512 × 850 and from 342px below to 17px above at 1280 × 720. Six scenarios across 19 desktop/tablet sizes kept Next visible and photos aligned without horizontal scrolling. The long question, context and progress fixture (`/c/long-a`) fit at 1280 × 650 and above. It needed scrolling at 600 and 610px high. The 320 × 568 phone still scrolls as before. Also compared widths 360, 390, 412 and 700.
- A pointer vote left scroll at zero. Replay restarted the fill. Cycling through all five pairs returned to Maya. Network inspection showed both incoming photos and the feed request before the click, with no repeat request on promotion. Zoom, pre-vote sharing, empty feed, orientation changes, cancellation and reduced motion checked.
- Delaying one photo for three seconds kept Next disabled past two seconds. The timeout offered retry. Two consecutive failures on `/c/retry-a` kept the existing results and allowed a successful third attempt. Restart the harness to reset failure counts.
- A disposable Worker session with Repeat voting off verified the fifth guest choice, sign-in on Next, local inbox, claiming all five choices and the profile prompt on Next after vote eight. No external mail or production service used.
- Isolated build, TypeScript, 140 core tests, four human-check tests and 13 disposable HTTP suites passed.

## 8 December 2026 — voting prompt cleanup released

Source b3dec9e passed clean installation, 137 unit/configuration checks, both environment builds and full exact-source CI, including 13 disposable HTTP suites. Both hosted environments passed 320/390/768/1280px checks with the new one-line heading, no gray copy, full labels, loaded photos and no overflow. Production's 390px before/after measurements confirm 88.5px less space before voting, with identical button dimensions and labels. Sharing and focus restoration pass; the existing account, saved result and approved invitation remain intact. No application console errors or hosted submissions. All 64 assets per host match; settings/data/migrations are preserved. RELEASE.md records the transient first staging asset response, successful complete recheck, versions and rollback references. Screenshots and detailed geometry are in the private release checkpoint. Local review evidence follows.

## 8 December 2026 — shorter voting prompt, local review

The voting heading is now “How does the change look?” and both gray encouragement sentences are removed. The two upload-preview implementations use the same prompt. Removed the unused reminder style; the share-to-voting margin is 4px instead of 10px, with a 16px heading-to-buttons gap and no default top heading margin. Button dimensions, order, values and actions are unchanged.

TypeScript/Vite build and whitespace checks pass. Actual-app browser checks at 320/390/768/1280px show the heading on one line, all five complete labels, existing three-plus-two phone/five-across tablet-desktop arrangement and no horizontal overflow or console errors. At 390px, the space from sharing to the first voting row is 88.5px shorter; the buttons retain their 129.8px height. Sharing still opens its dialog and restores focus when closed. No new tests were added for this copy/spacing-only change.

The existing read-only mobile preview is open at http://127.0.0.1:3487/__test/mobile-photos, with Repeat voting off so the initial layout is realistic. Screenshot and before/after geometry are in `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/review-screenshots/voting-prompt-mobile-20261208.jpg` and `voting-prompt-spacing-20261208.json`. Temporary viewport overrides were reset. No production change, commit, push, saved vote, payment or generation. Unrelated local billing/campaign/archive edits are preserved.

## 8 December 2026 — invitation promise released

final result: passed

Source a16e53d ships the approved bottom-promise layout and final “No hurtful ratings” / “No comments from voters” wording. Clean install, 137 unit/configuration checks, both builds and exact-source CI with all 13 disposable HTTP suites pass. Staging desktop/tablet/393/320px and production desktop/393/320px browser checks confirm exact copy, responsive layout, loaded photos and no horizontal overflow. The staging CTA/unlock dialog and restored focus pass; production retains the existing account and saved result. No application errors were captured; the production Turnstile iframe emitted existing obfuscated diagnostics. No production submission or spend. All 64 assets per host match, and settings/data/migrations remain unchanged. RELEASE.md records exact versions, evidence and rollback points. The earlier screenshots below predate the final two reassurance-string edits; `staging-desktop.jpg`, `staging-mobile.jpg`, `production-desktop.jpg` and `production-mobile.jpg` in the private release checkpoint show the shipped copy. Local working changes outside this release are preserved.

## 8 December 2026 — promise below the invitation, local revision

final result: passed

Lance requested moving the peach promise strip to the bottom and reworking the isolated, long desktop button. The prior approved implementation and new capture were opened together at the same 944px banner width. The revised visual target is Option 3 plus these explicit layout instructions. The lavender body now groups the headline, description and content-width button on the left, with a compact three-item reassurance column on the right. The promise closes the banner, with matching bottom corner radii. Mobile stacks the invitation, reassurance, button and closing promise.

Fonts, licensed Jakarta, copy, navy/lavender/peach palette, accessible orange and existing Phosphor icons remain consistent. Desktop CTA is approximately 248px wide and 50px high rather than 288px wide, with 16px text. No extra raster assets, features or copy. The section is 944 × 297px at a 1280 × 900 viewport; responsive layouts have no horizontal overflow at 768, 393 or 320px. Button opens the correct existing upload-unlock dialog and closing it restores focus; no console errors. Viewport overrides reset and the updated local view remains open.

Screenshots in `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/review-screenshots/`: `invitation-bottom-promise-banner.jpg`, `invitation-bottom-promise-desktop.jpg` and `invitation-bottom-promise-mobile.jpg`. The earlier `invitation-promise-desktop-banner.jpg` is the before image. Their complete banner views were legible for comparison, with no further crop needed. No actionable P0/P1/P2 findings remain. Build and whitespace checks pass. Local only; no commit, push, deployment or user-data changes. Unrelated working changes preserved.

## 8 December 2026 — invitation promise banner, local review

final result: passed

Selected target: `design-references/invitation-promise-20261208-option3.png`, the third displayed generated image. Actual implementation: `http://127.0.0.1:3487/c/voted-a`, using the existing actual-app read-only fixture. No new service, database change, live vote, checkout, generation, commit, push or deployment. Existing banner visibility and `tryLook` upload/unlock behavior are preserved.

Comparison evidence is in `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/review-screenshots/`: `invitation-promise-reference-normalized.png` and `invitation-promise-desktop-banner.jpg` were opened together in the same comparison input at 944px width. Source PNG is 2079 × 756; its banner crop is 1962 × 535, normalized to 944 × 258. Actual desktop capture is 1280 × 900 at one image pixel per CSS pixel; the banner is 944 × 268. Full desktop, 393px phone and 768px tablet screenshots use the `invitation-promise-` prefix. The complete banner comparison contains legible type and controls, so further focused crops were unnecessary.

Initial P2 findings and fixes: the first implementation was 299px tall with a weaker promise hierarchy and smaller CTA. Reduced padding/gaps and increased promise/button type; final recapture is 268px tall and retains the selected horizontal composition. On phones, “72” and “hours” split across lines; a nonbreaking space keeps the unit together. Both fixes were recaptured and reviewed.

- Typography: existing licensed Jakarta font; 800-weight promise/headline, 18px desktop body/button and readable 14px benefits. No truncation. The real font differs slightly from the generated approximation; natural line wrapping is accepted.
- Spacing/layout: peach strip, lavender body, full-width heading, copy left/button right and three checkmarks below match the selected structure. The approximately 10px height difference allows the actual 54px control and product line heights. Tablet/phone stack copy, benefits and action; no horizontal overflow at 1280, 768, 393 or 320px.
- Colors: flat existing lavender and blue button with peach strip. Promise accent darkened from the mock to `#ce550f` for 3.55:1 contrast against `#fce7d4`, sufficient for its large bold text. This intentional accessibility adjustment is the only material palette deviation.
- Assets: no raster decoration in the selected design. Uses the existing Phosphor CheckCircle icon in regular weight; no new icon dependencies or custom drawings. The selected PNG is design reference only, not shipped as banner content.
- Copy: all selected wording is present, including the 100-opinions/72-hours promise and three reassurances. No 200-opinion promise or fine print was added.
- Interaction: button opens the existing ten-opinion unlock dialog with the correct three remaining for the seven-opinion fixture; closing restores button focus. Existing unlocked `/create` handler and visibility conditions are unchanged. No application console errors. Viewport overrides reset and desktop review left open.

Final TypeScript/Vite build and `git diff --check` pass. Unrelated billing, campaign and earlier documentation changes remain. No actionable P0/P1/P2 findings remain; physical-device testing is not claimed.

## 8 December 2026 — shortened labels released

Source aa3903c passed clean installation, 137 unit/configuration checks, both builds, exact-source GitHub CI and all 13 disposable HTTP suites. Staging passed before production; both serve all 64 matching assets and preserve runtime bindings, migration ledgers and checked saved-data hashes. Hosted voting buttons/results use the five approved labels at desktop and 393/320px phone widths, with loaded photos, no overflow and no captured application errors. Existing production account and saved opinions remain intact. No hosted test data or votes were submitted. RELEASE.md records versions, the deployment-description-only verifier adjustment and rollback points; local review evidence follows.

## 8 December 2026 — shortened voting labels, local review

Changed only the three middle strings in the shared response list: Don't do it! / Not quite / Maybe / Looks good / Go for it! Endpoint punctuation and the existing -2 to +2 ordering are preserved. Buttons, voting results, account breakdowns, homepage previews and newly generated results cards share that list. Static social artwork and its accurate alternative text remain unchanged. No migration, commit, push or deployment.

TypeScript/Vite build, all six existing results/vote tests and whitespace checks pass. Browser verification confirms every choice selects its original index and matching results row in the read-only repeat-voting example. At 320px, all five buttons remain equal-width with readable labels and no horizontal overflow; the viewport override was reset. The normal local Tina page also displays the new labels in controls and results. Its incomplete profile prompts before repeat voting, so no profile answers or saved votes were submitted; a second tab at `http://127.0.0.1:3487/c/reaction-a` is left with Repeat voting enabled and both controls/results visible. Existing account data, photos and unrelated changes are preserved.

## 7 December 2026 — twelve adventurous changes, staging and production

Final result: passed. Twelve user-approved pairs, names and questions, plus eight comments, were imported through staging then production. This changes hosted content only. All 24 public images per environment match delivery hashes, every copy/crop value matches the frozen approval, and all twelve entries appear during complete feed pagination. Public JSON, page metadata and sharing copy exclude internal seed/marketing fields. Before/after checks preserve existing rows, votes, accounts, purchases, schema and active Workers; no test vote was cast.

Staging browser review covers the neck-tattoo pair at desktop and 393 px, its generated opinion-request sharing card, the matched 1.55x fuller-lips crop and its absent optional comment, and the beard-braid question/comment and photos. Production's shaved-side/curls pair loads both full images with the exact question/comment, fits the 393 px layout without horizontal overflow, and renders its paired sharing card. No link was externally sent. No application-origin console error was observed; the production Turnstile iframe logged obfuscated diagnostics without a visible error. Viewport overrides were reset. Source-image reconstruction notes remain in the private creative manifest; this release did not retouch or regenerate the approved files.

The operator guard tests, 126 unit tests, staging build, disposable all-migration import rehearsal and feed HTTP test pass; exact-operator CI (47995890486) covers all 12 HTTP suites. An initial verifier mismatch for `y:1.0` versus `y:1` was fixed by comparing parsed crop values, with both hosted environments passing afterward. The production idempotency check skips twelve existing records. See RELEASE.md for current counts, unchanged runtime versions and private receipts; `docs/marketing/bold-changes-12.md` is the cross-agent handoff.

## 7 December 2026 — verified staging and production release

Source 93e1526 combines the three approved changes with current main, preserving the newer voting-verification and admin-refresh releases. Clean installation, 117 unit/configuration checks, all 12 disposable HTTP suites, migration parity, both builds and exact-source GitHub CI pass. Migration 0027 was rehearsed against both hosted exports, then applied staging first. All 64 hosted assets match each build; runtime bindings, prior data and foreign keys are preserved.

Combined-source browser checks verify the phone creator tracker, invitation/unlock/focus recovery and immediate reaction styling. Staging verifies real provisional guest feedback/results and the invitation at desktop/tablet/phone widths. Production verifies voting/photos, public results, the existing account and fresh upload/AI entry, preserving the shared chrome and US$3.99 offer. One stale cross-account draft pointer was diagnosed; a fresh empty draft saved/reloaded, then only that test record was removed. No hosted opinion was saved, and no payment, generation, email or photo upload was made. Viewport overrides were reset. RELEASE.md records the exact checks, staging browser-only choice, versions, recovery limits and private receipts. The local review entries below remain historical evidence.

## 7 December 2026 — faster voting feedback, local review

final result: passed

The approved motion revision removes the travelling SVG border, its unused styles/keyframes and the photo bounce. A single 200 ms outward glow runs alongside the immediate 150 ms colour-wash fade and 160 ms face entrance. Results start after a 200 ms hold, unfold over 300 ms, and fill bars over 260 ms with a maximum 40 ms stagger. The existing 1.5-second sculpted expression continues independently. The normal controls/Next transition also finishes in 300 ms. These are configured animation timings, verified through rendered computed styles; a frame-by-frame timing recording was not available through the browser tooling.

Repeat voting now uses the same short hold and reveal on every click while retaining all five controls. The read-only `/c/reaction-a` fixture signs in an illustrative account with a complete profile and starts Repeat voting on. It uses the actual app, has no persistent database/provider connection and is excluded from hosted builds.

Verification: all five choices select the correct response, overlay and photo character; choosing the same response again restarts its image playback; repeated choices leave exactly one illustrative response in the displayed totals. Computed styles confirm no entrance delay, no photo transform, a 200 ms glow, a 300 ms results reveal and no remaining travelling-border element. Normal guest voting (Repeat voting off) hides the five controls and reveals Next change/results/invitation, with focus on Next change. Navigating to the next pair clears the old glow, face and selection. Reduced-motion emulation produces no face/wash/results animation and no glow, with results immediately available. Both desktop and 393 px phone widths remain usable with no overflow. No application console errors remained in the clean review run. Browser media/viewport overrides were reset, and the delivered example was returned to its fresh state with Repeat voting enabled.

Screenshots: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/review-screenshots/fast-reaction-mobile.jpg` and `fast-reaction-ready-desktop.jpg` capture the result/replay layout and reset example. Still images document layout, not the animation itself; the open local page is the motion review artifact.

The final local TypeScript/Vite build, 110 core tests, three human-verification tests and whitespace check pass. The wider 12-suite/staging/production-build verification for the prior invitation/reward change remains recorded below; no Worker, payment, voting persistence or reward logic changed in this motion revision. No source was pushed or deployed and no real votes were saved during browser checks.

## 7 December 2026 — invitation and automatic opinion rewards, local release checks

final result: passed

No deployment, production writes, external mail, payments or image-provider requests were made.

Source visual: `/Users/lancejones/.codex/generated_images/01a21bc4-b6d0-7e13-a627-dd319155838b/exec-164b89a8-f16b-4f77-938e-ffdd9eab6325.png` (Option 1, 1374 × 1145 presentation board). The approved subsequent copy replaces the mockup subheading and checkmarks. Existing site fonts, photos, header, results and footer remain authoritative.

Browser evidence is under `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/review-screenshots/`:
- `invitation-implemented-desktop-full.jpg`: 1280 CSS px viewport; 944 px invitation width, full page, 1 pixel per CSS px.
- `invitation-implemented-mobile-full.jpg` and `invitation-implemented-mobile-card.jpg`: 393 CSS px viewport; 357 px card width, 1 pixel per CSS px.
- `invitation-implemented-tablet-full.jpg`: 768 CSS px viewport.
- `creator-tracker-desktop-full.jpg` and `creator-tracker-mobile-full.jpg`: existing-creator state at 1280 and 393 CSS px.

The source board and implemented desktop full page/mobile card were opened together for visual comparison, accounting for the source board's presentation scaling. Full-page placement and the focused mobile card were inspected, with the desktop card also examined in the browser at readable size. An attempted separate desktop clip produced an incorrect crop and is not QA evidence.

Fidelity surfaces: Jakarta and the site's text weights are retained; desktop heading uses a deliberate two-line block, with responsive 26/24 px phone headings. The contained lavender card, rounded corners, body spacing, horizontal desktop checkmarks, right-hand desktop CTA, stacked phone checkmarks and full-width phone CTA follow the selected reference. Approved copy is exact. Existing Phosphor check icons use purple; the shared blue CTA and visible focus treatment remain. No new raster assets were needed; existing photos and brand artwork are unchanged. The longer approved bullets wrap cleanly at 320 px. No horizontal overflow at 1280, 768, 393 or 320 px.

Comparison history: the first desktop render kept the heading on one line and inherited the smaller generic button sizing (P2 hierarchy mismatch). Setting the heading width/size and scoped button sizing restored the selected hierarchy. The revised desktop full-page and mobile captures passed; no actionable P0/P1/P2 findings remain.

Interaction checks: the invitation is absent before voting and for existing creators, appears after results for eligible viewers, and waits until vote-reaction/repeat-voting states finish. A seven-opinion viewer opens the existing unlock dialog with three remaining; an unlocked viewer reaches `/create`. Enter opens the dialog; Escape closes it and returns focus to the CTA. The read-only review harness cannot complete purchases/publication; these pathways use the unchanged full application. No application console errors were captured on the invitation or creator review. The existing interactive progress preview fills all five markers and automatically changes 110 to 115, then resets to the next group. Temporary viewport overrides were cleared.

Regression checks:
- 110 core tests plus three human-verification tests pass.
- All 12 CI integration suites pass: human verification, completion emails, admin, milestones, onboarding, creator context, participation, account, hosted runtime, feed, credits and generation. Isolated D1/R2 and mocked external services; no real account changes or charges.
- The wider pass caught two stale test assumptions: admin applied later migrations before the report-review migration, and milestone tests called the removed manual extension endpoint. Admin now tests ordered upgrades; milestones exercise automatic 115 completion, no repeated celebration after later rewards, and 200 at publication from banked opinions. Both suites pass, including all eight admin integration groups.
- Local, staging and production builds pass. Production output includes the approved copy/tracker, excludes review entries and fixture identities, keeps live billing configuration and contains the exact generated mirror of migration 0027. No deployment command was run.
- `git diff --check` passes; the full local app at port 3436 remains healthy. Earlier billing-return work is preserved.

Release boundary: this verifies local behavior, hosted build outputs and disposable integration behavior. On deployment, back up hosted data, apply migration 0027 and verify staging before production; real hosted smoke checks and physical-device Safari checks have not been performed for this change.

## 30 November 2026 — remembered voting verification, released

C88 adds a fixed 60-minute server grant after successful voting verification, bound to the authenticated account/session, origin and server secret. It reuses the existing verification table and cleanup. The client checks no-store session status before each vote, removes the consumed widget after a successful save and recreates it after expiry. Sign-in, agent policy, account/network limits, five-choice costs and vote eligibility are preserved. The release is based on 59237b1, retaining the newer five/eight-opinion onboarding and compact response layout.

104 core checks and four human-verification checks pass, as do TypeScript/Vite build and all 12 disposable HTTP suites. Exact boundary assertions accept 59:59.999 and reject 60:00.000. Tests cover fixed expiry without sliding, renewal only with a fresh proof, account/session/origin/secret binding, client-claimed verification rejection, sign-in isolation, separate-browser OTP, sign-out/new login, revoked sessions, host/action/freshness and replay checks, unavailable-provider retry, both saving routes, 30/minute account and 300/minute network limits, five-choice costs, unaffected reads and existing eligibility/unlock behavior. Twenty saved vote edits inside a grant make zero additional Siteverify calls. No live data or external email/payment/image service is used.

Chrome with the disposable preview: a silent sign-in followed by one forced mock checkbox saved the first opinion; two further distinct opinions, including after reload, needed no checkbox and left the provider counter at two (one sign-in, one voting verification). Expiring the local grant from a second tab while the next change remained open caused the next vote to request verification. A simulated provider outage retained the selected response, and Try again plus the mock checkbox saved it exactly once. The counter became four (sign-in, initial vote proof, failed renewal, successful renewal). Actual CSS viewports 320×740 and 768×1024 had no horizontal overflow; the instruction/check remained fully in view below the photos. Only the mock checkbox was operated. No application console errors were captured; viewport overrides were reset. A test input initially raced the mock widget's reset; after observing the waiting state, the current checkbox completed normally. Physical devices and real-provider challenge frequency are not established by this deterministic preview.

React review checked hook dependencies, stale callback guards, cancellation, widget cleanup, async status reads and retained native/keyboard controls.

Source ce36237 passed exact-source GitHub CI and both hosted builds, and is active on staging and production. All 64 assets per host match; runtime bindings and hashes of all durable application tables are unchanged. Anonymous voting-status responses are unverified and no-store; sign-in requests without a proof remain blocked before delivery. Staging displayed the paired photos and enabled choices with no overflow or application errors. Production preserved the existing signed-in account with 82 opinions, displayed its saved result and loaded the next unvoted change. At actual CSS widths 320 and 768 there was no overflow; both photos loaded, and real Turnstile produced a silent proof while occupying zero height. No live vote, new verification grant, email, purchase or image generation was submitted during browser checks. The 60-minute grant lifecycle was verified with the real Worker/D1 code in disposable tests; no synthetic participation was introduced on hosting. Viewport overrides were reset. Release versions and rollback points are recorded in RELEASE.md.

## 29 November 2026 — compact voting buttons, released

Source 100f2dd passed clean installation, 104 core and three human-verification tests, all 12 disposable HTTP suites, both hosted builds and exact-source GitHub CI. All 64 assets match on each host; runtime settings, migration ledgers and account/vote/change/purchase totals remain unchanged. No migration or hosted test vote was made. The already-live later-onboarding flow is preserved.

Staging checks at 820/393px and production checks at 1440/820/393/320px confirm five tablet/desktop choices, three-plus-two centered phone choices, full labels, equal widths and no horizontal overflow. Both photos load; production retains the existing ten-opinion account/unlock state. No application console errors were captured; production Turnstile emitted third-party diagnostic messages. Viewport overrides were reset. Local keyboard, selection and guest-results transition checks remain valid; physical iPad/iPhone testing is left to Lance. The first staging asset verification ran during propagation and found one mismatch; a subsequent direct fetch and full 64-asset verification matched before production proceeded.

## 29 November 2026 — compact voting buttons, local review

CSS-only app change: tablets keep five horizontal choices; phones show three plus two centered choices, with the original labels and equal button widths. At 393px the button group measures about 272px high (formerly at least 538px); at 320px longer labels increase the group to about 309px without horizontal overflow. iPad portrait at 820px has five roughly 142 × 144px targets; 701px retains five roughly 118 × 144px targets. Desktop at 1440px remains five roughly 179 × 164px buttons. Existing colors, animations, reduced-motion rules and voting handlers are untouched.

Local browser checks cover 1440, 820, 701, 393 and 320px widths, keyboard traversal/activation, selection feedback, and the normal guest transition that hides the reminder/choices and shows results/Next change. Checks use the actual app with isolated read-only fixture responses; no production vote or database write. TypeScript and diff whitespace checks pass. These are browser viewport previews, not physical iOS/Safari testing.

Review tabs: http://127.0.0.1:3491/__review/desktop (1440 × 900), /__review/ipad (820 × 1180), /__review/iphone (393 × 852). The local wrapper fixes each iframe viewport independently; desktop scales visually only when needed to fit the surrounding browser. Restart with `PHOTO_PREVIEW_PORT=3491 node "/Users/lancejones/Documents/ChatGPT/One Change Comparison App/artifacts/compact-voting-20261129/preview-server.mjs"`. The script adapts the existing photo-transition preview harness. No commit, push or deployment; concurrent billing work is preserved.

## 29 November 2026 — visible verification and results heading, released

Built on released main f440381. The voting check sits immediately after the photo stage and before sharing/response controls. Interactive checks show “One quick check before you vote” and an instruction; waiting votes scroll the whole prompt into view after React has made it visible. Silent checks occupy zero space. Already-saved results hide the vote check. Widget cleanup follows the actual host element so loading-to-comparison and route changes cannot reuse a detached widget. Results use “Check out the results so far” with a downward arrow; the edit link, rotating messages and their unused local state/styles are removed. Server-side vote rules are unchanged.

Validation passed:

- `npm run build`, all 102 existing unit/configuration tests, three human-check tests and `node tests/human-check-http.mjs`. The HTTP suite covers both saving paths, sign-in, failed/expired/wrong-action/wrong-host proofs, provider failure and retained-choice retries, replay protection, shared limits, and existing ownership/visibility gates.
- Chrome with the built client and actual Worker/disposable D1/R2 in `scripts/preview-human-check.mjs`: guest result preview, silent sign-in, interactive sign-in, first-opinion claims, regular votes, delayed checkbox, provider outage with one successful retained-choice retry, cancellation on Contact navigation, Back/remount, and the progressive profile step. Only fictional local accounts and votes were used; no hosted actions or real email.
- At measured 320, 390, 768, 1024 and 1440 CSS px, the check is below the photos and above sharing, with no page overflow. The result heading/count also fit all five sizes; 320px stacks the count beneath the heading. Existing results retain the heading after reload, have no Change my vote/Keep my vote link and no visible voting check.
- Persistent 320px and 768px viewport checks verified keyboard interaction and scrolling: a newly delayed tablet check starts with no instruction, appears while saving waits, then is entirely in view; keyboard completion saves the intended response. Silent preparation measures zero height. The 320px loading/first-claim prompt originally exceeded the right edge; the corrected prompt has 10px gutters and was rechecked through a fresh magic-link claim. Compact sign-in fits a 320px viewport and completes by keyboard.
- Disposable database records confirm one row per completed local response, no row from the cancelled check and no duplicate after retry. No captured browser console warnings/errors. Viewport overrides were reset. Git diff whitespace check passes.

These local checks force Cloudflare-like states using a mock widget and Siteverify fixture. They validate application layout/lifecycle/recovery, not Cloudflare's challenge frequency or physical iPad/Safari behavior. Managed `appearance: interaction-only` remains unchanged.

Lance then authorized commit, push and deployment through production. Source 179c1c7 passed exact-source CI, including all 12 HTTP suites, and both hosted builds. Staging's guest results preview showed the fixed heading, no edit link and unchanged totals; the temporary browser-only choice/introduction state was cleared afterward. Production's signed-in change page loaded both photos and produced a real Turnstile proof silently, with a zero-height check immediately below the photos at measured 320px and 768px widths. No horizontal overflow or captured production browser warning/error; viewport overrides were reset. Every deployable client asset (64 per environment), existing runtime binding and durable table hash matched verification expectations. No hosted vote, account, upload, payment or email was created. RELEASE.md records versions and recovery points.

## 29 November 2026 — complete upload/account/AI production release, passed

The reviewed flow is live under the actual shared header/footer. Hosted staging covered normal sign-in and ten-opinion unlock, sandbox checkout and tax, real images and optional edit, both edit sources, progress, framing/zoom, preview, posting/replacement, confirmation restart and receipt. Production additionally completed one authorized US$4.47 real purchase, signed webhook delivery, first image and optional edit, posting, closure and matching receipt. Account has no provider/test/refund promotion; disabled CTA cursor is not-allowed. Desktop and 390px account checks passed with no horizontal overflow; viewport overrides were cleared. The stale remaining-posts sentence found in the close dialog was removed in source 1848c6c. Tests and cleanup/recovery evidence are recorded in RELEASE.md. Local Tina photos/draft and all pre-existing production comparisons/votes are preserved.

## 28 November 2026 — human voting protection

The isolated release passes 68 existing unit tests, three new configuration tests, TypeScript/Vite builds, nine existing HTTP suites and the new human-check HTTP suite. The latter exercises both saving routes; protected magic-link/OTP requests and alternate URL forms; missing, invalid, expired, wrong-host and wrong-action proofs; provider outage; concurrent token replay; retained choices; cross-browser authentication; edits; ten distinct votes and unlock; the shared account limit, broad shared-network limit and recovery; and unchanged guest/ownership/moderation gates. No new dependency or migration.

Chrome checks use the built app and real Worker/D1/R2 in the disposable `preview-human-check.mjs` harness. Verified guest preview, silent sign-in, OTP first-choice claim, silent saves, checkbox saves, failed edits preserving the previous rating, retry using the intended new rating without extra credit, widget failure, expired proofs, two-minute timeout, keyboard completion and cancellation when navigating away. Found and fixed a lingering prompt on other pages and misleading saving status while verification was pending. Silent checks occupy zero space. The voting checkbox fits at 390px without horizontal overflow. Compact sign-in fits the 320px test viewport (291 CSS px at current browser zoom), with no dialog overflow; keyboard completion sends only local test mail and a magic link returns to the intended account page. Temporary viewport/network test overrides were removed. No hosted synthetic vote/account/upload/email was created.

Real staging Managed Turnstile completed silently (zero widget height, nonempty hidden response, no captured console warnings/errors). A deliberately invalid email, independently confirmed rejected by the auth validator, passed real Siteverify and reached the expected 400 email validation response without sending mail. Blocking the real Turnstile script with native browser controls produced the expected load error while preserving the email; removing the block and retrying completed real verification without a refresh. Both hosted sign-in endpoints reject missing proofs. Final staging and production deployments preserve all durable table hashes and existing bindings and match all 62 served client assets. Production's signed-in voting page loaded both photos and produced a real proof with zero widget height and no console warning/error, without submitting a vote. RELEASE.md records final versions and passing exact-source CI.

Evidence limits: forced checkbox, expiry, provider outage and timeout paths use the deterministic local widget and Siteverify fixture; actual Cloudflare challenge frequency and false-positive rates require real visitor traffic. This is mitigation, not proof of unique human identities. Physical Safari/iOS devices were not tested.

## 28 November 2026 — homepage ideas and voting reminder release, passed

Application source d41c706 is deployed and verified on staging and production. All 65 isolated-release tests, both environment builds, exact-source clean-install GitHub CI and all nine disposable HTTP suites passed. All 62 client assets match both hosts, with identical manifests. Runtime settings, migration ledgers and 110 staging / 111 production public changes are preserved.

Hosted desktop and 390px checks verified the two portrait hero selections, ten loaded portrait thumbnail images, 30 desktop tags, 12/30 phone disclosure with correct aria-expanded and focus after collapse, community paragraph/CTA, and the exact 15px #626b81 reminder above the voting choices. Production desktop hover moved the tag to the opposite angle. No horizontal overflow or captured console warnings/errors. Existing local checks verify the reminder hides with results and returns during editing. No hosted test vote, account, report, email or upload was created. Analytics test markers were used; viewport overrides were restored. Premium/AI/Stripe work is excluded. RELEASE.md records versions and recovery points.

## 28 November 2026 — sincere voting reminder, local review

Added the approved “A change can mean more than it seems. Your honest opinion can help someone decide.” directly beneath the voting question and above the reactions. Uses 15px normal-weight text, muted #626b81, centered balanced wrapping, an 8px question gap and 20px before the buttons. It lives inside the existing voting-controls pane and inherits its animation, hidden/inert state and return during vote editing; no extra state or voting logic was added.

Verified on Tina’s actual local change page at desktop and 390px: exact copy and computed font/colour, one readable desktop line and two phone lines, no horizontal overflow. A browser-only guest choice exercised the real results transition: reminder and controls became hidden and aria-hidden together, and the reminder returned with Change my vote. Restored the initial guest/introduction/turn storage and reloaded the unvoted preview; no vote was written to the database. Used the localhost origin so the existing 127.0.0.1 sound/repeat-voting preferences were preserved. Restored the desktop viewport and left the change open with the reminder visible. No captured console warning/error logs. TypeScript and diff whitespace checks passed. No commit, push or deployment.

## 28 November 2026 — matching homepage portrait crops, local review

Recropped Alex’s beard-removal and Lou’s fuller-lips pairs directly from their hash-verified approved source photographs/edits. Four 768 × 1024 WebP exports replace the square marketing derivatives. Matching normalized framing uses the full source height with no extra zoom; exact source-pixel crop rectangles and output hashes are saved in marketing provenance. Both example ratios now use 3:4, and thumbnail images fill their frames.

Verified both pairs in the local browser at desktop 1534px and phone 390px: faces and intended changes remain visible, both images load, cards have no top/bottom letterboxing, and the page has no horizontal overflow. All five desktop hero photo windows share 242 × 323px dimensions; both changed pairs share the same hero-pair height. The ten thumbnail images are all 768 × 1024. No captured warning/error logs. Restored the desktop viewport and left Fuller lips selected for review. Before-file backups and crop receipts are in private/homepage-portrait-crops-20261128. TypeScript and diff whitespace checks passed; all 14 marketing asset hashes match provenance. Only the nine intended files changed; all other tracked/untracked source files, including premium/AI/Stripe work, match their starting hashes. No commit, push, deployment or database changes.

## 28 November 2026 — invitation CTA, local review

Changed the purple community invitation’s default button from “Go have some fun” to “Help someone decide”. Its existing voting callback, disabled state and Back to this change variant remain intact. Verified the exact label, visible position and untruncated fit in the local in-app browser; left the section open. TypeScript and diff checks passed. Copy/spec/QA only; no commit, push, deployment or premium/AI/Stripe changes.

## 28 November 2026 — community invitation copy, local review

Replaced the purple invitation paragraph beneath “Just here to share your opinion?” with the approved copy: “Join a community helping each other decide. Your honest take could make someone’s next change a little easier.” Existing heading, styling, characters and Go have some fun action remain intact.

Verified the exact text and wrapping in the actual local homepage at 1534px and 390px, with no horizontal overflow or clipped paragraph. Restored the desktop viewport and left the purple panel visible for review. TypeScript and diff checks passed. Only Homepage.tsx and SPEC/QA notes changed in this pass; the prior tags, hover/mobile behavior and premium/AI/Stripe work are preserved. No commit, push or deployment.

## 28 November 2026 — stronger tag hover and shorter mobile list, local review

All 30 tags now tilt to 5 degrees opposite their resting angle on desktop hover, using a 240ms CSS transition and returning on exit. Motion is limited to hover-capable fine pointers with no reduced-motion preference. Phones (up to 700px) start with 12 tags and an accessible “18 more ideas” toggle; “Show fewer ideas” restores the first 12 and keeps the section and focused control in view. All 30 remain on wider screens.

Verified every tag with real pointer movement at 1534px: all 30 reached the opposite 5-degree angle and returned correctly. Reduced-motion emulation kept the hovered tag at its resting angle with a zero-duration transition. At 390px, the initial 12 form six rows of two; the section is about 390px tall, versus about 783px for the previous all-30 layout. At 320px, some rows contain one tag. Both widths have no horizontal overflow or clipped tags. Expand/collapse passed with pointer clicks and Enter; hidden tags leave the accessibility tree, aria-expanded follows the state, and collapse retains focus in view. All 30 and no toggle return on desktop. No captured console warnings/errors; media and viewport overrides were restored and the local preview remains open.

Final TypeScript/Vite build and diff whitespace checks passed. Only Homepage.tsx, homepage.css and SPEC/QA notes changed. Existing premium/AI/Stripe files are byte-for-byte preserved. No commit, push or deployment.

## 28 November 2026 — homepage idea tags, local review

Added all 30 approved concise questions below the five photo examples and above the peach reassurance panel, headed “Or maybe…”. Six existing-style pastel colours, small fixed rotations, soft corners and centered wrapping rows give the section a loose arrangement. Tags are non-interactive list items with no hover or motion behavior.

The actual local homepage at http://127.0.0.1:3436/welcome was visually reviewed at 1534px and 390px; layout measurements also covered 768px and 320px. All 30 questions appear in order, with no clipped or overlapping tags and no page horizontal overflow. The minimum tag text contrast is 5.20:1. Correct placement, readable mobile wrapping and no captured console warnings/errors were verified. The viewport override was reset and the desktop tag section left visible in the in-app browser. TypeScript/Vite build and diff whitespace checks passed; no new behavioral tests were needed for this static addition. Only Homepage.tsx, homepage.css and these SPEC/QA notes changed. Premium/AI/Stripe work remains byte-for-byte unchanged. No commit, push or deployment.

## 28 November 2026 — homepage and photo-readiness release, passed

Application source ad9f8ba is deployed and verified in staging and production. All 65 isolated-release unit/schema checks, nine HTTP suites, both environment builds and exact-source GitHub CI pass. All 62 client files match both hosts; runtime settings, migration ledgers and 110 staging / 111 production changes are preserved.

Staging confirmed the homepage and a real-photo timeout/retry under network throttling. Retry at 500,000 bytes/second plus 500ms latency succeeded with identical prepared/displayed image nodes and both photos ready. Production verified the homepage at 1280px/390px, Tina as the first feed item, and a throttled mobile Skip into an approved seed. Both photos were ready before the preserved 190ms/520ms transition; no visible unready/mixed pair, horizontal overflow or captured console warnings/errors. Question focus was correct. Network/viewport/probe overrides were restored and the live homepage was left ready for review. No hosted vote, report, account, email or upload was created. See RELEASE.md for versions and recovery.

## 28 November 2026 — paired-photo loading fix, local verification passed

Next/Skip now prepare the actual incoming image elements in a hidden, inert scene, then promote those same keyed nodes after both decode. The existing 190ms outgoing and 520ms incoming/height animations, framing, sharing position and question focus remain intact. The old pair stays visible during slow preparation. Failed loads, the 15-second timeout and navigation cancellation retain the correct route and recover the controls.

Browser regression uses `node tests/photo-transition-preview.mjs` on loopback port 3472 with the actual app, approved public marketing photos and read-only mocked API responses. It connects no database, email, AI or payment service. `/c/original-a` and `/c/edited-a` independently delay one incoming photo by three seconds; `/c/failure-a` fails once then retries; `/c/timeout-a` delays beyond 15 seconds; `/c/cancel-a` permits navigation away; `/c/reduced-a` covers reduced motion; `/c/mobile-a` uses an isolated fixture session and local preview vote before advancing. All passed. A passive animation-frame probe found no visible unready/mixed incoming pair; the prepared and promoted image nodes were identical. The mobile next pair fetched each image once despite private/no-store responses. Reduced motion waited for both images with no animation. Cancellation did not return to the late-arriving change. Temporary viewport/media settings and the test tab were cleared.

Canonical validation: TypeScript/Vite build, all 88 unit/schema checks and disposable participation/feed HTTP suites passed. Hashes confirm the preceding homepage edits and premium/AI/Stripe files were untouched by this fix. No saved local data, external service calls or hosted changes were part of this local test. Physical-device performance is not claimed. Lance subsequently authorized releasing this fix with the homepage changes; isolated release verification is recorded separately.

## 28 November 2026 — homepage hero simplification, local review

Removed the hero floating reaction banner for all five photo examples and deleted the unused reaction assignments/import/sticker styles. The examples section moves up 26px on desktop and 20px on phones. Both requested section headings increase to 30px desktop / 28px phone. The hero body begins “Weigh in on a few changes, then share your change.” The hero CTA displays GIVE YOUR OPINION through a scoped uppercase style; loading and exact-change return states retain their prior behavior.

Browser review at `http://127.0.0.1:3436/welcome` confirmed desktop (1534px), 390px and 320px layouts, no horizontal overflow, matching computed sizes/spacing, no broken images and no captured console errors. All five example selectors update the correct question/photos with no sticker. The viewport override was reset. TypeScript/Vite build and diff checks pass. No new behavioral tests were added for this scoped visual/copy change. Only Homepage.tsx, homepage.css and these spec/QA notes changed; the pre-existing premium/AI/Stripe work is preserved. No commit, push or deployment.

## 28 November 2026 — marketing release and legacy cleanup, passed

Application 3c9b25f is live on staging and production. All 65 checks, nine HTTP suites, builds and exact-source CI passed. Both active Workers/settings are verified; all 62 served assets match both builds. The guarded cleanup removed five production legacy rows and their five votes, preserving every field of Tina and all 110 approved rows; all 222 production and 220 staging photo hashes match. No schema/account/profile/participation/email changes. Twenty-two obsolete public photo files are absent from the build and their live URLs no longer serve images. The full production feed reaches 111 changes with Tina first; former comparison APIs return 404 and the browser shows unavailable. Local cleanup removed only the eleven original unowned fixtures and their eight votes, retaining the other 26 local changes and account/access state.

Production browser: all five homepage choices show correct photos/questions/reactions; desktop and 390px have no horizontal overflow; invitation card shows Lena and approved copy; dismissal restores focus; Tina's preserved pair loads; no captured console warnings/errors. Staging homepage/dialog checks pass. Empty-feed visual evidence remains the approved local checks plus exact deployed asset identity. No hosted test account, opinion, upload, email or external sharing action. Temporary viewport reset; live homepage left open. See RELEASE.md for versions, CI and recovery evidence.


## 28 November 2026 — marketing release and legacy cleanup preparation

Lance approved all reviewed marketing/copy changes and explicitly requested removing the old fully AI-generated pairings. The isolated checkout starts at current remote main cfa4e4d. Its application delta is only the approved homepage, empty-feed, invitation canvas, social artwork and metadata. Twenty-two legacy public photo assets are removed (11 diptychs, 10 homepage derivatives, one old social JPEG). Existing upload tests now use a neutral 1536 × 1024 PNG fixture outside public assets. No generation/payment code, packages, bindings or migrations enter this release.

All 65 tests, TypeScript/Vite build and all nine existing HTTP suites pass. Live read-only snapshots confirm staging has 110 approved rows; production has those 110, Tina and the five known unowned legacy examples, each with one vote. Private recovery bookmarks and protected-photo hashes (220 staging / 222 production) are saved. The exact cleanup SQL passes a disposable preservation test and refuses the full transaction if a target becomes owned. Deployment and cleanup verification remain pending.


## 28 November 2026 — supporting copy, local review only

Applied the approved copy to the actual site invitation canvas, wide social image, generic document/Open Graph/Twitter metadata, and fresh/caught-up FeedEmpty branches. Existing owner/unlocked CTAs and exact-change metadata remain intact. The voted branch says opinions are saved; browsing alone does not. Regenerated social JPEG: 1200 × 630, 123,415 bytes. Scoped copy edits and artwork are mirrored to canonical without replacing concurrent work.

TypeScript/Vite build, existing disposable hosted-http metadata checks and diff whitespace checks pass. Reviewed the actual rendered square canvas and wide image, both desktop empty states, and the caught-up state at 390px with no horizontal overflow. Both Nat photos load; all four requested previews are left open in the in-app browser. The temporary viewport override was reset. React review: existing conditional state and renderers reused, no new effects or dependencies, invitation alt text updated. These are local fixture/component checks and disposable metadata tests, not a new production verification. No commit, push, deployment, real vote or external send.

## 28 November 2026 — seven marketing pairs, local review only

Implemented from the clean release checkout at cfa4e4d, preserving the concurrent AI-generation/Stripe source in the canonical checkout. Only the nine scoped source/test files and new approved marketing derivatives are mirrored back to canonical. No commit, push, remote data write or deployment.

Placements: homepage Maya 008 (default), Alex 054, Lou 122, Mike 105, Dalia 118; empty-feed art Nat 119; site invitation canvas and default social preview Lena 036. Fourteen WebP files use saved app crop coordinates, with square Alex/Lou framing preserved. Source licenses, original/approved hashes and export hashes remain in `asset-provenance/marketing-photos-2026-11-28.json`. No image generation or additional retouching. The versioned 1200 × 630 social JPEG is 126,482 bytes.

Verified in the in-app browser on the isolated local visual server: all five homepage buttons select the matching photos and exact approved questions; all fourteen source derivatives load; desktop and 320px homepage checks have no document overflow. Dalia's longer question initially collided with the promise seal; scoped desktop question spacing now prevents intersection, verified visually and by text/seal DOM bounds. The 390px Dalia view and Nat caught-up view preserve side-by-side photos and readable labels. Lena renders in the actual footer invitation dialog, the larger local review preview, and the wide social artwork. The review page also shows the social artwork at a smaller size. Temporary viewport overrides were reset.

Validation: `npm run build` passes (TypeScript and client/worker builds); `node tests/hosted-http.mjs` passes using a disposable Miniflare database/runtime, including image dimensions/size, default homepage/welcome metadata, canonical URLs, matching Twitter/Open Graph fields, exact-change image preservation, and retired-change privacy. `git diff --check` passes. Applied the React review checklist: static data remains outside components, no new effects/state/dependencies, image alt text and intrinsic sizes are updated, and existing reduced-motion behavior is preserved.

Local visual URLs: `/welcome` homepage, `/` caught up, `/?review=fresh` fresh empty state, `/private/marketing-preview/index.html` sharing review, all on `http://127.0.0.1:3468`. The Vite harness is ignored under `private/marketing-preview`, uses read-only fixture responses, and disables analytics. Browser checks are visual/component evidence, not production or database behavior checks. Lance's visual approval and any later authorized release remain outstanding.


## Launch release verification — 28 November 2026

Application b733a8d passed 65 isolated-release unit/schema checks, nine HTTP suites and exact-source GitHub CI. Both live hosts match all 69 built client assets and preserve runtime settings. Desktop/390px staging and desktop/320px production checks show correct labels, prominent commentary, loaded photos and no horizontal overflow; production sharing creates its preview and closes with focus restored. No browser console warnings/errors were captured. Empty-context rendering was checked on staging photo 023.

Production now contains 116 comparisons, five existing votes, one account/profile and zero completion emails. Every approved row and all 220 served seed-image hashes match final copy/framing. A live read-only feed walk reaches all 116 once, with the six eligible untagged existing rows before the 110 flagged seeds. Disposable tests establish member priority even with saved seed votes and member extensions, and 100-vote seed exit without email or data loss. After the public-ID correction, all seed fields except ID are unchanged, both feeds pass again, all 220 production images are reverified and public data contains no seed wording. Browser verification covers opaque canonical/social/image URLs and both opinion/results share links.

Earlier local/staging-only entries below are historical. RELEASE.md owns current deployment and recovery status.


final result: passed

## Founder completion emails — staging/production release, 28 November 2026

- Application source `050f81c` is committed, pushed and deployed through staging to production. The isolated release passed all 58 tests, eight disposable HTTP suites, build and exact-source GitHub CI. Existing released analytics/homepage/contact behavior is retained; unfinished billing/generation/upload code is excluded.
- All 69 served assets match each reviewed build; both manifests match. Migration 0022 and its trigger are present, foreign keys pass, existing data/photos/settings are preserved, and the completion-email flag is enabled. One actual five-minute scheduled invocation succeeded with no exceptions on each host. There was no eligible completion, so this release created no production completion email.
- Live browser checks confirmed staging account sign-in and production's exact private-results destination with its sign-in dialog; the route remained intact and no warnings/errors were captured. Authenticated owner-return, three-version delivery, preferences/history and 390px rendering are covered by the disposable local checks below. No new hosted login, vote, comparison or preference edit was submitted. Details and rollback are in RELEASE.md.



## Founder completion email integration — locally verified, 28 November 2026

- Approved HTML/plain-text content is implemented in `worker/completionEmailTemplate.ts`, with a dynamic question, actual target, exact private results link and notification opt-out footer. Delivery uses the existing email binding and five-minute scheduled handler. No new real emails were sent during integration testing.
- Migration 0022 adds transactional vote-triggered queuing, unique per-change delivery records and stable-account preferences. It suppresses historical completions. All 77 unit/schema tests pass, including overlapping schedules, first/second/later selection, 100/120/200 targets, edits/extensions, closing after completion, moderation removal, account-email changes, opt-out, bounded retries, provider uncertainty and a database receipt failure after acceptance. The last case remains held and is never automatically resent.
- TypeScript/build and eight disposable HTTP suites pass: completion-emails, admin, milestones, onboarding, creator-context, participation, account and hosted. The new integration suite uses the real compiled Worker, a qualifying vote, scheduled dispatch and local inbox. It verifies all three private destinations, owner access, guest/other-account denial, magic-link return to the exact change, admin authorization, preference CSRF checks and inert GET/confirmed POST opt-out.
- Browser QA on the disposable 127.0.0.1:3458 fixture: opening `/your-comparisons/founder-first` while signed out, requesting a local code and signing in showed the exact question and 100-vote private results. Account notification toggling persisted through reload and was restored on. Admin history showed three versions, accurate targets/times/account totals; email filtering returned matching and empty states. The 390px account and admin layouts had no horizontal overflow. Desktop and mobile screenshots are in `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/founder-emails-2026-11-28/integration/`. Temporary viewport override was reset.
- Local additive migration applied; no hosted migration, deployment or activation. The staging/production flags are enabled in the approved release candidate; hosted verification follows. The UI explicitly distinguishes provider acceptance from inbox delivery/opens; later delivery events and opens are not tracked. Existing concurrent billing/upload/contact/homepage changes were preserved.



## Homepage copy, use cases and paragraph width — released, 28 November 2026

- Verified approved hero: “A new look. / A big decision.”, followed by “You can love the idea of a change and still wonder if it’s right for you.” and “Weigh in on a few changes, then share yours. Find out what people beyond your friends and family think before you decide.” The smaller paragraph now uses the same desktop column as the supporting headline: both measured 564px at a 1280px viewport. Its existing mobile width rule remains.
- The existing three-icon row now introduces For you, For a friend and For your partner using the purple/orange mirror, high-five and paired hearts SVGs. The friend text is “A fresh perspective might help.” The peach-panel top margin is 16px on desktop and 12px on phones. Original example heading, example behavior and CTA remain.
- Staging and production desktop checks, plus production 390/320px checks, passed for copy, loaded icons, no horizontal overflow, example selection and Get started navigation. No live vote was submitted. Final desktop checks confirmed the width refinement on both hosts. Screenshots: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/homepage-release-2026-11-27/production-final-hero.jpg` and `production-final-page.jpg`; mobile evidence is `production-390.jpg` and `production-320.jpg` in the same folder.
- Exact-source CI for `37588d9` passed all 45 tests, seven disposable HTTP suites, migration parity and build. Both final hosts match all 69 built assets. Active versions, settings, existing data and photo hashes are verified in RELEASE.md. Only approved homepage source/assets and their release records were committed; concurrent local work was preserved.

## 26 November — voting context readability

- Lance requested more noticeable optional background text on the voting page. Its existing paragraph now uses #35415f and 17px (previously muted #626b81 and 16px); regular weight, line spacing and placement remain intact. The override is scoped to voting-page context.
- The TypeScript/Vite build passed. In the disposable in-memory localhost preview, the actual voting page shows the longer sample context beneath the question; computed styles are 17px and rgb(53, 65, 95). At the existing 1534px desktop viewport, document width matches the viewport and the paragraph wraps within its 650px maximum. Photos and all five response controls render correctly. No votes or saved participant records were changed.
- The updated preview is retained in the in-app browser for Lance; a screenshot is saved in the chat workspace, outside application source. Mobile/physical-device checks were not repeated for this small CSS adjustment. The approved change is now verified on staging and production; all 30 tests, four disposable HTTP suites, GitHub CI, served-asset comparisons and hosted health/privacy checks passed. RELEASE.md records the exact versions and preserved hosted data.

## 26 November — creator context release verification

Source c0fc94e passed clean-install checks, 30 unit/schema tests, all four disposable integration suites and GitHub CI, then deployed through staging to production with migration 0012. Both active versions are at 100% traffic; all 56 served assets match the reviewed build on each host. Remote records, votes, saved crops, account/profile counts and seven production photo hashes are unchanged. Runtime bindings and access flags match the pre-release snapshots. Live browser checks covered staging’s creator entry and production’s Tina comparison plus upload-unlock modal: loaded photos, retained legacy image description, no empty context block, no desktop overflow and no captured console warnings/errors. The complete new creator flow was exercised on disposable local data in the entry below, not through live submissions. See RELEASE.md for exact versions, recovery bookmarks, rollback and hosted-test limits. Temporary release-check tabs were closed; no screenshot gallery files changed.

## 26 November — creator questions and optional context (local only)

- Replaced the separate What changed? field with Anything you’d like to add? (optional), maximum 250 characters, including persistent public-visibility help and separate accessible label/description. Required fields are public name and question. Blank optional text leaves no display block.
- Actual in-app browser flow used the current built app on a disposable localhost server with in-memory D1/R2 and a local-email test account. The ordinary 127.0.0.1:3436 app and its account/session were left alone. Two posts were created only in the disposable runtime, using the bundled fictional photo fixture.
- File chooser uploads, Portrait/Square, keyboard crop adjustment and matched 101% zoom worked. Shorter hair then Fuller lips changed the untouched suggestion. After manual wording was entered, selecting A tattoo preserved that wording and its final-question image description. Back/Edit retained images, crops, name, question and context.
- Verified empty field placeholders, required name/question, whitespace-question blocking, optional-empty preview, a 250-character typing limit, and the disabled Preview button’s computed not-allowed cursor. No busy state is applied to this validation-disabled button.
- Context appeared beneath the question in Desktop/Phone preview, the posted comparison, reload, owner results and private history. A second upload with no selected chip and empty context posted successfully through explicit replacement; the previous post and its context remained in private history. API checks independently verified public/feed retrieval and retired-link privacy.
- Desktop and 390px form appearance were inspected. At 320px, long unbroken context wrapped inside the preview and document width stayed 320px; at 390px, document width stayed 390px. The IAB screenshot helper distorted an emulated capture, so the accepted 390px visual used CDP capture at the actual viewport; DOM geometry also confirmed the correct layout. Temporary viewport override was reset. No gallery screenshots were regenerated or saved.
- Final accessibility check confirmed the optional textbox name excludes its help text, which is separately associated through aria-describedby. HTML-looking context remained literal text with no child markup. No captured browser warnings/errors in the successful app flow.
- Build and all 30 unit/schema checks passed. The new `tests/creator-context-http.mjs` plus participation, account and hosted HTTP suites passed on disposable data. The first new-harness run revealed a multipart-encoding issue in the harness; matching the existing Request/arrayBuffer test pattern fixed it. The temporary browser harness likewise needed static asset routing and the legacy profile column; these did not change application code.
- Local database backup: `backups/2026-11-26-before-comparison-context.sqlite` (ignored). Applied only migration 0012 locally; all original rows/columns in 11 tables fingerprint identically, with 35 existing comparisons receiving empty context. Hosted migration file generated for schema parity, not executed remotely.
- Limits: no production/staging deployment, real email delivery, physical-device or touch/drag-and-drop retest. Browser test tab and disposable runtime were removed after verification; the ordinary local app remains running.

## Initial build — visual target and evidence

Source truth: `/Users/lancejones/projects/one-change-comparison-app/DESIGN.md`, with the selected images:

- `design-explorations/2026-11-23/fresh-directions/03-wanderlight.png`
- `design-explorations/2026-11-23/fresh-directions/02-airwave.png`

Both source boards are 1536 × 1024 and contain desktop and phone compositions. The user explicitly requested a combined direction, corrections to image-generation flaws, and a clean UI without design/sample/temporary labels. This review therefore compares the page regions and hierarchy rather than matching board frames or presentation annotations.

Rendered evidence is in the project verification folder:

- `verification/desktop.jpg`: 1100 × 900 pixels, 1100 × 900 CSS viewport, signed out, Nina comparison.
- `verification/mobile.jpg`: 390 × 962 pixels, full page at a 390 × 844 CSS viewport, signed out, Nina comparison; visible focus on sharing after Escape dismisses its dialog.
- `verification/mobile-results.jpg`: 390 × 926 pixels, full page at a 390 × 844 CSS viewport, saved vote and five-category results.
- `verification/sharing.jpg`: comparison-specific sharing dialog after a successful copy.

Final Chrome captures use 100% zoom and device scale 1. Source boards and rendered captures were opened together in the same comparison input. The original board frames and labels were excluded from fidelity judgment. Full-resolution captures make the controls and typography readable; separate crops were unnecessary. In-app browser resizing and Chrome's initial 110% default zoom produced unreliable early captures; those were discarded. Temporary viewport overrides and the Chrome zoom change were restored after review.

## Findings and corrections

No actionable P0/P1/P2 findings remain in the authorized local voting slice.

1. Initial mobile secondary actions had undersized touch areas. Updated navigation, share, Skip, Report, and dialog-close targets to at least 44 px. Final DOM measurements confirm all five ratings are 354 × 47 px at 390 px width, with equal 171 × 228 px portraits and no horizontal overflow. Secondary photo labels are now 12 px.
2. A clipboard failure message remained after a successful retry. Clear the prior error before retrying. Verified the successful foreground copy returns the exact comparison URL and removes the error. A background-window clipboard denial retains the selectable link and a useful error.
3. Dialog focus was not restored reliably under React Strict Mode. Close the native dialog in effect cleanup before restoring the triggering element. Verified Escape returns focus to Send to a friend.

The initial visual pass identified the mobile target issue; the final source/render comparison confirmed the correction without changing photo size or the light visual treatment. Sharing and keyboard corrections were then verified in the actual UI.

## Fidelity surfaces

- **Typography:** local Jakarta regular/semibold/extrabold, compact centred headline, readable wrapping, navy text and blue emphasis. The implementation intentionally scales down the generated board's oversized type.
- **Layout:** Airwave-style centred headline/subtitle, labels above the pair, question beneath it. Equal image regions at every inspected size. Desktop photos are 461 × 407.95 px; mobile photos retain the full 3:4 crop. Five controls form one desktop row and five phone rows.
- **Colours:** white canvas, navy `#17203E`, blue `#3655FF`, violet edit label, restrained coral wordmark accent, pale results panel. All unselected ratings have equal emphasis.
- **Images and icons:** dedicated generated adult portrait pairs retain the requested hair/glasses feature. Each comparison uses one diptych with matching CSS crops. Phosphor supplies interface icons and the small brand mark; no screenshot is used as the interface. The mark is an implementation choice rather than a reproduction of the generated logo.
- **Copy:** exactly five rating responses, explicit Original/AI edit labels, clear question about the change, human feedback and light acknowledgements. No sample/design/temporary badges or implementation caveats appear in the comparison UI. Creator and premium navigation is omitted from this focused slice.

## Functional verification

- Local build and TypeScript check passed. Three SQLite constraint tests passed. Dependency audit reported zero vulnerabilities after the Vite patch update.
- HTTP integration checks passed: code and magic-link sign-in, wrong code, single-use link, profile gate, no automatic vote, exact return URL, second-session profile/vote continuity, concurrent vote replacement, neutral counting, report isolation, unavailable comparison and cross-origin mutation rejection.
- Browser checks passed: both sign-in methods, retained intended vote and explicit confirmation, saved results, changing a rating without increasing totals, Next/Skip, browser Back, stable comparison links, copying the actual link, reporting, profile gate, sign-out, modal dismissal and focus restoration.
- Browser error/warning logs checked: no application errors or warnings observed. Chrome's installed Popup Blocker Pro blocked its new-tab local email link; the same message route was opened directly to complete Chrome sign-in. The in-app browser opened that link normally. No extension settings were changed.
- The local server remains at `http://127.0.0.1:3436`. The in-app browser is left signed out on Nina's comparison, ready for Lance.

Physical phone Safari, public sharing previews, external email delivery, and production deployment are outside this local build verification. Fixture and transport details are recorded in the project README, not in the product interface.


## 23 November 2026 — comparison styling and direct sign-in refinement

The latest user feedback supersedes the initial typography and neutral-button decisions above. The comparison description is now the main headline (36 px desktop, 27 px at the inspected phone width), with the generic tagline subordinate. Redundant photo subtitles are removed. Original and AI edit labels remain, with equal framed image regions. The desktop crop retains the full hairline and fringe.

All five rating choices have equal size and prominence, with distinct reaction icons and soft rose, peach, yellow, pale green, and mint surfaces. Text remains explicit; colour is not the sole signal. Buttons have a short raised edge, hover/press feedback, and reduced-motion support. At a 390 px content width all five controls measure 354 × 59 px. The phone layout was inspected in a same-origin 390 px iframe; its temporary review HTML was removed after checking. No vote was cast from Lance's signed-in account during this visual review.

New screenshot evidence:

- `verification/playful-desktop.jpg`: actual in-app browser desktop view, Maya comparison, including the larger headline, framed portraits and complete voting row.
- `verification/playful-mobile-top.jpg`: 390 px responsive content within the browser capture, heading and paired portraits.
- `verification/playful-mobile-controls.jpg`: the same responsive content scrolled to all five response controls and sharing actions.

The description is currently stored in `comparisons.description`; the fixture contains the Maya question. The proposed creator flow uses an editable template and saves approved wording. No runtime AI call is needed to display the question, and a creator form has not been added in this refinement.

Magic-link emails now point directly to Better Auth verification and return to the requested comparison. Already-issued intermediary URLs redirect automatically. The integration check passed for the direct URL, compatibility redirect, session continuity, and single-use token. The explicit first-vote confirmation after onboarding remains separate from sign-in. Browser warning/error logs were empty during final visual inspection.

The app remains available at `http://127.0.0.1:3436`, with Lance's existing signed-in session preserved.


## 23 November 2026 — vote motion, repeat voting, and optional sound

Implemented the selected spring on the edited photo, a 650 ms travelling border stroke in the response colour, and staggered rounded percentage bars with reaction faces, counts, and a You marker. All five response colours and repeated selections were exercised in the browser. Live computed styles confirmed the spring transform, changing SVG dash offset, and progressive bar scale during playback. Zero responses have zero fill. A 390 px phone frame showed all five result rows without horizontal overflow. Reduced-motion emulation produced no transform/animation, hid the travelling stroke, and retained the final bars; the emulation was then cleared.

Repeat voting defaults on for loopback hosts. Each selection replaces one temporary preview response, with all choices remaining available. Maya remained at 3 displayed votes through all five temporary responses (2 stored votes plus one preview); Nina kept 102 displayed votes while replacing this account's existing response. Turning the toggle off restored Nina's real Better response and original counts. Reload cleared the preview and retained the toggle. Final API totals/counts matched the baseline: Nina 102 [5,10,25,42,20], Theo 101 [9,18,31,28,15], Maya 2 [0,0,2,0,0]. No persistent vote was added or replaced during these interaction checks.

Sound defaults off, remembers its setting, previews on enable, and plays a short quiet two-note cue for votes plus a softer Next/Skip tap. Browser Web Audio events confirmed a running context and oscillator/gain creation after opt-in and a vote. Reload retained the enabled preference but created no audio nodes; muting and voting likewise created none. Sound was returned to off. Cues are generated locally, require no network/audio assets, and do not block voting. The subjective sound balance should be judged on the user's own speakers/headphones; these checks establish triggering, persistence, and mute behavior, not listening-device volume.

New evidence: verification/animated-results-desktop.jpg, verification/animated-results-mobile.jpg, and verification/sound-controls-mobile.jpg. Phone evidence uses a 390 px iframe inside the capture. The temporary review page and tabs were removed. Browser error/warning logs were empty. The app is left on Maya with Repeat voting enabled, Sound off, and the user's signed-in account preserved. TypeScript and application build passed.


## 23 November 2026 — selected response copy, colour wash, and total votes

Applied the selected five labels consistently to controls, results, and vote confirmation: Undo. Immediately. / Not quite / Toss-up / I’m into it / That’s the one! Numeric rating values and stored counts are unchanged. Desktop controls measure approximately 179.2 × 98 px each; their labels remain one line at 16 px. At 390 px, 320 px, and 800 px content widths the equal stacked controls measure 354 × 59, 284 × 59, and 736 × 59 px respectively, with single-line text and no control overflow. Widths below 1000 px use rows before the longest desktop label becomes cramped.

The AI-edit wash starts at zero opacity during the 650 ms border animation, then fades to 20% opacity in the selected tone. The settled desktop overlay measures 455 × 433.05 px, filling the visible photo area inside its 3 px frame. It remains clipped by the photo window. Reduced-motion emulation confirmed a static 20% wash with no animation; the override was cleared.

Removed the redundant You said line and its unused styling. A larger numeric votes badge now sits beside the acknowledgement. The phone review showed the 102-vote badge, all five new result labels, and the You marker without overflow. Desktop and phone screenshot evidence: verification/response-copy-desktop.jpg and verification/response-copy-mobile.jpg.

TypeScript and build passed. Browser warning/error logs were empty. Final read-only API totals and distributions remained Nina 102 [5,10,25,42,20], Theo 101 [9,18,31,28,15], and Maya 2 [0,0,2,0,0]. The temporary review tab and HTML were removed from source and generated output. Repeat voting remains on and Sound off in the existing signed-in browser.


## Creator, history, and navigation verification — 23 November 2026

- Built the upload/framing → question → preview → saved comparison → account-history slice in the selected design, with Vote/Create/Your comparisons navigation.
- `npm run build` passes; six SQLite tests pass. `node tests/creator-http.mjs` passes ownership/auth/profile gates, upload validation, stable crop metadata, zero-start results, genuine neutral voting, racing replacements, rollback, request-id retry, retired-page/image access, private history, and daily/monthly limits.
- Browser-tested using `creator-ui-20261123@example.com` on localhost, separate from Lance's 127.0.0.1 session. Existing fixture totals remain Nina 102, Theo 101, Maya 2. The test account's two comparisons had zero saved votes and were retired after testing, leaving them out of the public feed.
- Uploaded the existing fictional Nina diptych twice, framed its two halves independently, and published a portrait pair. Repeated with square framing at 1.34× zoom and mouse dragging; published through the explicit replacement confirmation. Stored source files/crops survive reload, with the old comparison retained in private history.
- Desktop portrait frames measured 461 × 614.65625; square editor frames measured 460 × 460. Preview and saved view use the same normalized crop. Phone layouts at widths 390 and 320 have no horizontal overflow. Editor canvases stack on phones; comparison photos stay side by side. Actual physical-device touch interaction has not been tested.
- Replaced full-page navigation with History API navigation after Lance reported latency. CDP observed no Document requests or repeated `/api/session` calls while switching Create → Vote → Your comparisons. Back/Forward worked. History fetches fresh results when opened. Draft navigation has a discard confirmation; hard navigation uses beforeunload.
- Local Repeat voting works for an owned comparison. Browser showed a preview tally of one while CDP recorded zero vote API requests; D1 confirmed zero saved votes. Returning through browser history restored zero. Ordinary self-vote POSTs still fail.
- Browser console reported no errors. Temporary responsive review page removed. Screenshots: creator-history-desktop.jpg and creator-phone-layouts.jpg in the chat outputs/local-build folder.
- Tina's optimized Desktop WebP files were inspected and are suitable for this uploader; they were not inserted into the database. Lance intends to upload them himself. Portrait 3:4 and Square 1:1 are the working display choices; source files of any orientation are accepted. Landscape display remains a recommendation for later consideration.
- React checklist: separate editor/image/creation/history components; typed shared crop data; object URLs cleaned on replacement/unmount; pointer capture and keyboard controls; required inputs and labelled controls; no new runtime dependencies; independent server queries/writes batched; account-only routes authenticate and expose explicit fields. Paid generation, payments, public launch, and moderation/media sanitization are outside this slice.


## Dropped uploads and numeric zoom — 23 November 2026

- Added drop handling to both Original and AI edit frames, including replacing a loaded photo. Drag-over highlights the target; file drops outside a target are canceled so the browser does not navigate away. One file per frame; existing type/size/decode validation is reused. Choose photo still works.
- Each zoom slider now shows a live percentage in 1% increments from 100% to 300%; Reset returns to 100%. Browser verified both at 135%, then independent Reset to 100%/135%, then restored 135%/135%.
- Tested in the isolated localhost test account with Tina's two optimized 1086 × 1448 WebP files. A temporary same-origin browser harness used file-picker-selected File objects in browser DataTransfer/DragEvent events. Both previews decoded, target highlighting appeared, replacement drops worked, missed drops canceled default navigation, and multi-file/invalid drops preserved both loaded photos. This verifies browser handlers; it was not an actual Finder-to-browser drag. The raw browser API does not expose that operation.
- Browser console had no errors. No comparison was published and no database data changed in these checks. The temporary harness was removed. Screenshot: drop-and-zoom.jpg in chat outputs/local-build.


## Gentle skip reminder — 24 November 2026

- Added an inline, dismissible encouragement card above the responses after five consecutive explicit skips. Copy: “Got a take on this one? Your honest opinion could help [name] decide.” No hard skip limit or forced response. All five choices, Skip, and Report remain available.
- State stays in memory for the current visit; successful votes reset the count and dismissal. Local Repeat voting also resets it for interaction testing. Next, navigation, and reporting do not increment it. Dismissal persists through further skips until a vote starts a new cycle. Failed saves do not reach the reset.
- Browser verified no reminder after skips 1–4, reminder after skip 5, dismiss + further skip remains quiet, and Toss-up resets the cycle: four further skips quiet, fifth reminder returns. Opening/closing Report did not count. Used isolated localhost account and Repeat voting; no saved votes or reports were added.
- Checked 390 px and 320 px phone frames: no horizontal overflow, card visible, 44 × 44 dismissal target. Reduced-motion CSS removes entry animation. Browser console had no errors. `npm run build` passed.
- Temporary responsive review page removed. Screenshots: skip-nudge-desktop.jpg and skip-nudge-phones.jpg in chat outputs/local-build.


## Overnight results, sharing, account email, and modals — 24 November 2026

- Authorized scope: the three proposed local features (creator results, share cards, account email changes) plus simple, fun, attractive modal styling. Spec v1.5 and README describe the implementation; no new runtime dependency, paid integration, deployment, or production resource.
- Dedicated private results route and public `?view=results` route implemented. Browser checked private retired history (19 votes), suppression of a 9-response gender group, a visible 19-response country group, the public 102-vote positive case, Tina's zero-vote view, and unavailable public results with recovery to the feed. All five counts and neutral responses remain present. Query-preserving SPA navigation and Back/Forward tested.
- Opinion request and result-snapshot PNGs downloaded through the real UI. Inspected the generated files and preview layouts. Portrait upload export retains Tina's saved crop; square fixture export matches the results pair. Both show Original/AI edit. A 160-character unbroken caption and a long natural-language caption fit within three lines without overlapping photos. Result cards include all five responses, counts, and capture time; opinion cards hide results. Local Repeat preview showed 103 votes while the freshly fetched result card correctly showed the saved 102.
- Copy link feedback and correct URLs tested in the 320px share dialog. Result links carry `?view=results`; opinion links omit it. Result→comparison navigation preserves the exact Tina ID and opens voting. PNG download verified; external social previews, a physical phone's share sheet, and sending to a real recipient were not exercised.
- Email change completed through the browser on an isolated example.com account: current-address code, invalid-code recovery, new-address code, successful switch, and history preserved. The API integration also checks current-mailbox verification, occupied-address rejection, cross-origin rejection, resend cooldown/rotation, old-code rejection, stable account/profile/vote/allowance, old-address notice, invalidated old/new pending magic links, replay rejection, a fresh sign-in from a second client, and retired-result access. All test comparisons are retired afterward. No real external email is sent.
- `tests/night-http.mjs` passed end to end. It caught and prompted correction of verification date serialization to Better Auth's ISO format. The test now handles empty redirect responses correctly. A rapid rerun hit the real authentication limit; testing resumed after its normal window without disabling or changing the protection.
- Browser inspected account, profile, email, confirmation, sharing, and report modals. Report selection enables its action; test closed without submitting a report. Negative vote confirmation uses the negative colour. Heading focus follows a modal-purpose change; Tab enters the form, Escape closes it, and focus returns to the opener. No new vote or report was saved in browser interaction checks.
- Responsive app frames checked at widths 390 and 320, height 844. Results bodies had matching client/scroll widths (390/390 and 320/320); narrow dialogs also had matching widths (280/280). Share modal scrolls to its bottom controls; profile fits. Reduced-motion rules remove the new entrance transition. Physical touch and OS-level native sharing remain untested.
- Main app and export-check tabs had no console errors. The iframe harness caused a MutationObserver exception in the browser inspection script: CDP traced it to an empty-URL bundled script with a CommonJS wrapper, not the app's Vite module. The source was inspected; responsive UI checks still passed. Temporary harness files removed and test tabs closed; viewport override reset.
- Existing live comparisons and counts preserved throughout API tests: Nina [5,10,25,42,20], Theo [9,18,31,28,15], Maya [0,0,2,0,0], Tina [0,0,0,0,0]. Tests created only isolated account content. A final public-count comparison is recorded below.
- Evidence in chat outputs/local-build: night-results-desktop.jpg, night-share-modal.jpg, night-profile-modal.jpg, night-confirm-modal.jpg, night-email-success.jpg, night-phone-share.jpg; downloaded one-change-nina-results.png and one-change-tina-opinion.png. The phone screenshot predates the final shorter spectator tab label (“Ask a friend”); final label was subsequently checked in the browser.
- React review: components separated by results, sharing/export, and email flow; no runtime dependencies added; effects cancel stale responses and clean object URLs; private routes authenticate on the server; database queries run independently in parallel; aggregate responses contain no individual records; native dialog and labelled controls retained; unnecessary old share code/CSS removed.

- Final verification after cleanup: TypeScript/Vite build passed; all 10 automated tests passed; live API comparison confirmed the exact four original comparison IDs and all saved counts unchanged, with no test comparisons in the feed. Temporary test pages are absent from both source public/ and the built client. Exported PNG dimensions verified: square 1200 × 1330, portrait 1200 × 1500.


## 24 November 2026 — results reveal, reaction face, header labels

Requested refinements: results expand over 800 ms with 760 ms staggered bar fills; Next comparison is at least 64 px tall, with 18 px text and a 24 px arrow, full-width on phones. The matching existing response face appears in the edited photo’s upper-right corner alongside the 35% colour wash (both start after the 650 ms border pass and arrive over 180 ms). It uses a 60 px badge on desktop and 40 px on phones. Header navigation uses Vote, Create, Your Comparisons, Your Account / Sign In. The five response labels and stored vote meanings are unchanged.

Verification on the local running app:
- `npm run build` passed (TypeScript and Vite). Only existing dependency annotation warnings appeared.
- Browser-tested at 1280 px and 320 px. The desktop Next button measured 290 × 64 px; at 320 px it filled the result panel at 246 × 64 px, without horizontal page overflow.
- Observed an intermediate expanding results height, then the fully expanded panel. Computed animation duration was 0.8 s; face and wash both used 0.65 s delay and 0.18 s duration.
- Negative, neutral, and strongest-positive responses selected matching face/colour states. Repeat voting replayed the feedback. The checks used the existing local Repeat voting mode and did not save votes.
- Emulated reduced motion: reveal and face animations were disabled; face opacity was 1 and wash opacity 0.35 immediately. Restored normal media settings afterward.
- Next comparison loaded Theo after Nina, clearing the prior face and result panel. Header title case was verified on desktop and phone; signed-out Sign In was checked in source.
- Screenshots saved under the chat outputs `voting-polish/`: desktop-reaction.jpg, phone-320-reaction.jpg, phone-320-results.jpg. Viewport override was reset after testing.

No backend, database, account, upload, billing, generation, or deployment changes were made for this pass.


## 24 November 2026 — navigation names and cleaner comparison layout

- Header navigation now reads Rate a Look / Try a Look / Your Results. The account menu’s link to the same results history uses Your Results too. Routes and data are unchanged.
- Removed only the line above Send to a friend; the header divider remains. Sound and local Repeat voting now sit below the footer actions, with their existing state and handlers.
- Raised the comparison by removing the upper toolbar and reducing top padding. Main headline grows from a 36 px desktop maximum to 44 px; phones use 30–34 px. Reduced phone navigation padding lets all three labels fit comfortably.
- Final `npm run build` passed. Browser verified all three navigation destinations and layouts at 1280, 820, and 320 px with no horizontal overflow. Computed headline sizes were 44 px at 1280 and 30 px at 320. Footer border measured 0 px; header divider remained 1 px. Footer settings appeared after sharing/report controls and retained their existing enabled values.
- Screenshots: chat outputs `voting-polish/updated-navigation-and-layout.jpg` and `voting-polish/phone-header-update.jpg`. Temporary viewport override was reset. No votes or participant records were changed.


## 24 November 2026 — sharing beside Next and aligned footer

- Send this look to a friend keeps the paper-plane icon and text-action styling. After voting it sits beside Next comparison; it wraps below the full-width Next button on phones. Before voting, the same action remains below the rating controls beside Skip. Exactly one share action is rendered in either state.
- Sound and local Repeat voting align left in a single footer row, with Report right. Both share and Next have the same vertical centre on desktop; settings and Report have the same vertical centre at 1280 and 320 px. The narrow phone layout has no horizontal overflow.
- Browser opened the sharing panel from the new placement and verified Nina’s pair, opinion-request text, and exact `/c/nina-shorter-hair` link. Next then loaded Theo and preserved the pre-vote share action. No external share was sent.
- Final TypeScript/Vite build passed. Existing Repeat voting mode was used for the visual check; no saved votes or participant data were changed. Browser viewport was reset and the test tab closed.
- Screenshots: chat outputs `voting-polish/share-beside-next-desktop.jpg` and `voting-polish/share-beside-next-phone.jpg`.


## 24 November 2026 — consistent product language across pages and dialogs

Audited the voting/feed states; signed-in/out creator, upload/framing, question, preview, publication/replacement and allowance text; Your Results/history; private/public results; sharing controls, images and native-share text; account/profile/sign-in/code/email-change dialogs; report/form/success states; accessibility labels; and app-owned server error messages.

Applied 79 copy edits across 11 source files. Look names the posted pair; change names the difference being rated; results names the saved votes. Supporting actions now include Next look, Share this look, Preview your look, Post my look, View this look, and Rate this look. Your Results appears in page headings/back links and replacement instructions. Report success acknowledges storage without promising an unimplemented review operation. Share descriptions now follow the selected opinion/results purpose. Singular vote wording is correct in accessible result rows and generated share images. The five response labels and saved values are unchanged.

Checks:
- TypeScript/Vite build and all ten existing automated tests passed after the source copy edits.
- A later copy-only migration, `0004_notice_copy.sql`, replaces only the text in future email-change notices. Its cleanup trigger was checked against the prior trigger: only that sentence differs. Both existing email guard/cleanup tests passed with the new migration, then the local migration applied successfully. No production resources were accessed. Existing accounts, submissions, votes and stored emails were not rewritten.
- Browser inspected the voting controls; Share this look in both opinion and results modes and both exact link destinations; report form; account/profile and email-change entry; creator Photos step; Your Results/history; private zero-vote and public populated results; signed-out results/sign-in in link and code modes; guest creator; Next look navigation. The 320 px share dialog had no horizontal overflow. Checked desktop and phone screenshots.
- Later creator/question/preview/replacement states, OTP completion, email-change completion, rare error/success/retired/empty/end-of-feed states were reviewed directly in source. The file chooser timed out; raw CDP file input was unsupported and Codex native-app access was unavailable. No upload, publication, replacement, profile save, report submission, external share, or account email change was performed in this pass. Repeat voting was used for one visual vote check, without saving a vote. User sign-in and preferences were preserved.
- React review: existing hooks, handlers, route URLs, button semantics, dialog focus behaviour and data calculations were preserved; contextual text/ARIA labels and singular/plural rendering were reviewed. A syntax-aware scan found no remaining user-facing comparison/comparisons terminology in active TS/TSX strings; internal class, route, type and database names remain unchanged. Historical stored emails and archived documents are not rewritten.
- Screenshots: chat outputs `copy-consistency/share-look-desktop.jpg` and `copy-consistency/share-results-phone.jpg`. Temporary browser tabs were closed and the viewport override reset.

The current vocabulary and review coverage requirements are recorded in SPEC.md under Product copy; historical QA entries retain their original wording.


## 24 November 2026 — participation, earned extensions and initial feed

- Implemented the one-time ten-vote unlock, account progress, first-publication threshold 110, later single-use tens up to 200, and rule-based eligibility/age/shortfall/variety ordering. Preserved existing creators and their content. Eight fictional zero-baseline pairs added with saved provenance.
- Seventeen automated tests and the TypeScript/Vite build passed. The disposable Worker/D1/R2 HTTP test passed: actual upload gate, profile gate, ten votes, cross-client state, first-publication 110, idempotency, concurrent claims, shared-link votes, 200 cap and replacement.
- Existing creator and account/results HTTP suites passed with explicitly unlocked test creators. One back-to-back run hit the existing authentication rate limit; it passed after the cooldown without changing protection.
- Browser checked guest unlock dialog, sign-in/code/profile/confirmation, countdown, edited vote without extra progress, reload, tenth vote, uploader access, exhausted feed and extension claiming. A temporary owned look changed from 110 to 120 and Your Results reflected it. Responsive review covered desktop, 390 px and 320 px, without horizontal overflow.
- Lance removed the upper bar’s saved total and technical feed-limit text; final countdown is “Rate 8 more looks to help yours get more votes.” The number is dynamic. Repeat previews do not earn progress; a fresh browser defaults off and the unlock CTA switches previews off. Existing explicit preferences remain.
- Browser-only test account, its votes and temporary comparison records were removed after testing. Existing photos/votes were preserved; the HTTP suites retire only their own looks. Viewport overrides were reset and test tabs closed. Screenshots: `outputs/participation/simpler-progress-desktop.jpg` and `simpler-progress-phone.jpg`. Physical-phone testing, real email and public delivery remain unverified.


## 24 November 2026 — creator clarity, allowance times and Share One Change

- Your Results separates current/past looks; Being shown to voters, Still open through your link and Voting closed have distinct explanations/actions. Added refresh and sharing directly on live cards. Private results use the same status meanings.
- Allowances appear before photos and throughout creation: remaining monthly posts, monthly reset and exact next allowed time for daily/monthly caps. The later blocking window wins. An early replacement note precedes existing final consent. No cap or live-slot rules changed.
- Share One Change is a separate footer action: fictional Jules invitation, root link, copy confirmation, PNG download and optional native share. Exact-look/result URLs are unchanged. Registration of onechange.me is recorded; no DNS/provider/deployment changes were made.
- Final build and 19 automated checks passed. New cases cover UTC month/year rollover, retired-post consumption, combined caps and inclusive second-precision daily boundaries. The disposable Worker participation flow and existing creator API suite passed after the allowance API change.
- Browser checked test-account sign-in, private history, feed-complete and active states, early replacement notice, daily/monthly cap dates, root-link copying and recipient entry into voting. Checked 390/320 px layouts without horizontal overflow; dialog focus returned to its trigger.
- Downloaded and inspected the 1200 × 1200 PNG. Tested Copy link and Save image; no external/native share was sent. Source-reviewed final upload confirmation and new cap guard; this pass did not repeat browser file-picker upload. Upload/replacement HTTP checks passed.
- React review: stale request handling, server-derived allowance values, expiry timer cleanup, image object URL cleanup and native dialog semantics retained. No dependencies or tables added for this follow-up.
- Removed the three temporary creator-sharing QA looks, signed out the separate localhost QA account, reset viewport and closed temporary tabs. Original user session/photos/votes preserved. Evidence: outputs/creator-and-sharing/site-share-desktop.jpg, site-share-phone.jpg, results-desktop.jpg, daily-limit-phone.jpg, monthly-limit-phone.jpg and one-change-invitation.png.


## 24 November 2026 — close voting and upload guidance

- Owners can close voting from a live history card or full results, with an explicit consequence-aware confirmation and cancel action. The existing retired status preserves private photos/results and releases the live slot; posting usage and spent credits are unchanged. No schema, migration, service or dependency was added.
- Closed/unknown exact voting and public-result URLs give a clear unavailable message and a route back into voting. The URL does not silently show someone else's look. Zero-vote closed results no longer imply future votes will arrive.
- The uploader now states the real-original/non-explicit rules. Final preview asks for one intended change with comparable framing/pose/lighting, and Check my photos returns to the photo step with draft state preserved. Automatic authenticity detection and moderation enforcement remain planned.
- Final TypeScript/Vite build and 19 automated tests passed. Expanded disposable Worker/D1/R2 integration passed: guest/nonowner/foreign-origin rejection, closure and repeated requests, owner-only retained photos/results, no new votes/extensions after closure, unchanged quotas/credits, posting after closure, stale close retries leaving the newer look live, and concurrent vote/close (200 or 404 for the vote; never a generic 500).
- Browser checked local test-account sign-in, both close entry points, cancel and focus return, successful closure and focused acknowledgement, private photos/zero-vote result history, unchanged monthly allowance, exact voting/results URL recovery as signed-in and guest, and the return-to-voting CTA. Width checks at 390 and 320 px found no horizontal overflow. Physical-phone behavior was not tested.
- The upload Photos guidance was browser-checked at desktop/390 px. File-chooser automation timed out before selecting files; final Preview reminder and Check my photos state preservation were reviewed in source. Normal multipart upload was exercised by HTTP before the browser close check; this pass does not claim full browser picker/drop/preview coverage.
- React review covered request cancellation in result loading, server-derived closure/participation state, busy and error states, modal keyboard containment/cancel focus, success focus after the old action disappears, and filtering retired cached looks. No new abstractions or libraries were introduced.
- Only the newly posted QA look `65f11634-dc1c-4f3c-b708-e7720247ea90` was closed through the UI; it remains in that test account's private history. The original 12 live IDs and totals matched the pre-check baseline afterward. The separate localhost QA session was signed out, viewport reset and temporary tabs closed. The user's 127.0.0.1 session and photos/votes were preserved.
- Evidence in chat outputs: `close-voting/confirmation-desktop.jpg`, `saved-results.jpg`, and `closed-link.jpg`. No external email/share, paid generation, DNS, provisioning or deployment was performed.

## 24 November 2026 — photo-led empty feed

- Replaced the centered icon/empty-space screen with the existing fictional Jules hairstyle pair, equal photo sizes, large Jakarta heading, lavender/peach composition and a brief entrance animation. No new photo generation, dependencies, database records or API behaviour.
- New visitors no longer see “all caught up” or a zero-progress unlock banner in the empty feed. Returning visitors retain progress. Eligibility determines the creator/results action; refresh and sharing reuse existing flows.
- Staging/production TypeScript and Vite builds passed. Staging browser checks covered refresh (Checking… then restored button), the Bring a friend share dialog and focus return. Desktop, 390px and 320px views passed visual checks; DOM measurements confirmed no horizontal overflow and both photos loaded. Emulated prefers-reduced-motion produced animation-name:none for all three animated elements. Physical-device testing was not repeated.
- Production UI checked after release. Creator/active-look variations were source-reviewed. Browser work used guest staging/production sessions, with no new accounts, looks or votes. Temporary viewport/media overrides were reset.
- Evidence: chat outputs/cloudflare-release/empty-state-desktop.jpg and empty-state-phone.jpg.


## 24 November 2026 — production flow QA, fixes and cleanup

Developer walkthrough of the deployed product, plus populated flows on a separate disposable Worker/D1/R2 instance. No recruited participants, retention conclusions or public launch claim.

### Reproduced defects and fixes

- **High: empty-feed navigation stalls.** Rate a Look from Your Results, direct create or unavailable recovery could leave the old route visible. The no-feed branch now updates URL and route state together and clears previous selection/modal feedback. Back/Forward uses the current feed availability.
- **High: invalid sign-in link shows the wrong screen.** Authentication callbacks append an error query; exact route matches treated that URL as an unavailable look. Route matching now uses pathname, retains unrelated query parameters, removes authentication errors from the URL and opens sign-in with a helpful message. Untrusted error-description content is not displayed. Create/history/private-result routes also tolerate query strings.
- **Medium: current-page account link does nothing.** Your Account → Your Results now closes the dialog when already on that page, returning focus to the trigger.
- “I’ve signed in” gives actionable feedback when this browser still has no session. Mode/address controls are disabled during active sends. Unavailable-look copy no longer promises a populated feed.

### Journey coverage

| Step | Health | Evidence from this run |
| --- | --- | --- |
| Public home and empty feed | Pass | Live photo-led empty page; recovery buttons reach root; no fake votable inventory. |
| Sign in and profile | Pass for production code | Real Gmail code supplied by Lance; session created, three Prefer not to say values persisted across reload/deployment, account/menu and sign-out worked. |
| Bad sign-in links | Fixed; pass | Actual invalid-token endpoint redirects into a clean results URL and focused sign-in dialog with a recovery message. |
| Navigation/history | Fixed; pass | Results → Rate a Look, Back/Forward, direct create with query → rating, results with query, missing public-results → rating; staging and production checked. |
| Voting/onboarding | Pass in disposable browser | Magic-link returns directly to exact look; three profile answers then explicit saved-vote confirmation. All five choices exercised across ten distinct looks. Editing vote one kept total/progress unchanged. |
| Unlock and earned first extension | Pass in disposable browser/API | Countdown reached unlock, uploader opened; first API publication began at 110 with zero votes and correct remaining monthly allowance. Later claims, race protection and 200 cap passed integration tests. |
| Choose/drop/frame photos | Partial | File chooser timed out through supported automation. API upload/storage/crop checks passed; full hands-on picker/drop/drag/preview acceptance remains. No claim of an observed uploader defect. |
| Private results and sharing | Pass with limits | Saved original/edit crop displayed, zero totals and demographic suppression correct; ask-for-votes and result-snapshot cards rendered and used exact ID URLs. Copy confirmation appeared, but the automation clipboard read was empty. No native/external share sent. |
| Close voting | Pass in disposable browser/API | Cancel retained voting and returned focus; confirm closed exact look, preserved private photos/results, removed share action, and made public link unavailable. HTTP tests cover private image access and concurrent close/vote. |
| Responsive recovery | Pass for emulated layout | DOM measurements at 390/320 px: page width equals viewport; dialog widths 352/282 px. No physical-device test. Browser viewport control did not affect layout, so documented CDP device emulation was used and then cleared. |
| Cleanup | Pass | Production QA identity signed out and removed after exact-ID/email and no-content checks; zero looks/votes before and after. Disposable in-memory server stopped, test tabs closed and viewport overrides cleared. Persistent localhost app/data untouched. |

### Automated and release checks

- TypeScript/Vite local, staging and production builds passed; all 22 unit/schema tests and `participation-http.mjs`, `account-http.mjs`, `hosted-http.mjs` passed. Suites use isolated data; no migrations or dependency changes in this patch.
- Staging released first and checked, then production `feb4acf6-d368-4d1d-ba34-28dd1b8fa9ee`; staging `8f92a8cb-1f44-496e-b891-d50711f27fe2`.
- Production health/feed/HTML, guest result protection, unavailable look, private mail denial, no-index and canonical redirects checked. Production browser error logs were empty. Original local app health remained good.
- React review retained native dialog semantics, existing callbacks and request-version checks. Changes are limited to route/error/modal handling and recovery copy; no new framework or abstraction.
- Remaining acceptance: production magic-link and account-email-change flows; physical-device continuity/native share; actual browser clipboard transfer; interactive file-picker/drop/framing; populated hosted/social-preview checks after approved content and readiness work. Hosted uploads remain closed.
- Evidence in chat outputs `production-qa-2026-11-24/`: `01-home.jpg`, `02-navigation-stuck.jpg` (before), `03-email-code.jpg`, `04-invalid-sign-in-before.jpg`, `05-signed-in-results.jpg`, `06-vote-feedback.jpg`, `07-exact-look-share.jpg`, `08-closed-private-results.jpg`, `09-sign-in-recovery.jpg`, `11-production-after.jpg`. Mobile screenshot was discarded because capture scaling did not match the verified layout; DOM widths are the responsive evidence for this run.


## 24 November 2026 — UX and copy cleanup

Implemented within Wanderlight; no new theme, dependencies, schema or backend policy. Initial content seeding remains Lance's separate decision.

| Step | Health | Observed result |
| --- | --- | --- |
| 1. Open and rate a look | Pass | Comparison question leads, decorative tagline and empty progress banner removed. Header Sign In has no arrow; existing five responses and photo labels retained. |
| 2. First-vote onboarding | Pass on disposable account | Selected I’m into it remains visible through auth and profile. Link-to-code fallback preserves the address and pending choice. All three Prefer not to say answers accepted; explicit confirmation saves one vote and shows nine remaining. |
| 3. Create a look | Pass for chooser/keyboard/preview | Both supported file choosers selected the bundled fictional Jules diptych. Each zoom set to 101%, keyboard crops selected opposite halves. Edited question and crops survived Phone preview and Check my photos. Ownership consent and Post my look produced a new zero-vote look. No participant image or hosted look used. |
| 4. Results and sharing | Pass with named limits | Exact look/result URL and current saved counts retained. Copy/send actions precede preview on desktop and phones. View link exposes the expected ID/query. Copy success and accessible button name verified; no external/native share sent and no independent clipboard paste verified. |
| 5. Responsive and accessibility | Pass for emulation | Sharing fits 390/320 px (dialog widths 352/282), no page overflow, primary controls full-width on phones. Choose/Swap photo are real keyboard buttons. Copy confirmation uses aria-live without erasing the button name. Native modal containment, close and focus return preserved. |

Removed page/section eyebrows, repeated preview headings, duplicated field/footer notes, photo numbering and redundant share-image labels. Necessary privacy, upload, framing, reset and replacement information remains in normal readable text. All sign-in actions omit arrows. No vote weights, unlock thresholds, guarantee claims or posting limits changed.

Validation: 22/22 unit/schema checks; TypeScript/Vite build; disposable participation, account/email and hosted HTTP suites all passed. React review checked request guards, input refs, object URL cleanup, modal semantics and accessible control names. No tests were added just to mirror copy or styling.

This run resolves the earlier file-chooser automation limitation: both choosers and the complete publication flow were exercised. Pointer/touch dragging, actual dropped files, physical-phone behavior, external clipboard transfer, native sharing and live social previews remain unverified here. Hosted magic-link/account-email-change checks still belong to N07.

Evidence in chat outputs/ux-polish-2026-11-24: 01-voting-before.jpg, 02-sign-in-before.jpg, 03-sharing-before.jpg, 04-voting-after.jpg, 05-create-photos.jpg, 06-create-question.jpg, 07-create-preview.jpg, 08-sharing-after.jpg, 09-sign-in-pending.jpg, 10-vote-confirmation.jpg and 11-sharing-phone.jpg. The phone capture uses 390×700 after taller captures exposed a screenshot-backend duplication; DOM layout checks separately cover 390/320 px.

Release: staging `89d59cca-a23b-4e73-8ff2-26b13a866ae2`, then production `8cffd510-ad04-4b70-a9f0-c62e1dbf7460` after Lance explicitly approved. Live sign-in/site-sharing/empty-feed checks passed with no captured browser errors. Health/email readiness remained good, both feeds empty, mail endpoints private. The disposable browser server was stopped, test tabs closed and viewport override cleared; the persistent local app and its saved photos/votes were preserved. Live sign-in evidence: 12-live-sign-in.jpg.


## 24 November 2026 — remove manual sign-in recheck

- Removed only the “I’ve signed in” button and its manual error handler. Automatic window-focus session checking, direct magic-link return, resend/change-email and the code fallback remain.
- TypeScript/Vite build passed. Disposable in-memory browser check requested a local-only link and verified the sent screen has no removed button; the code fallback returns to the email/code-send form, and the dialog closes normally. Staging HTML, bundle contents and health passed. No external email was sent, and no user data or posting limits changed.
- No new tests were added for this UI removal. The automatic focus handler and auth endpoints were source-reviewed and unchanged. This pass does not claim a repeated production magic-link login.
- Closed the test tab and stopped the disposable server; persistent localhost app/state retained. Screenshot: chat outputs/sign-in-cleanup/magic-link-sent.jpg. Lance subsequently approved production release; version `05e645ed-4137-4d93-96fb-baf7720cd98f` serves a client bundle identical to verified staging. Build, homepage, health/email readiness and private-mail denial passed. No external email was sent during release verification. All checks passed on source commit `2eab921` before release; no source changes followed.


## 24 November 2026 — two Free looks per month

- Implemented the selected two-publication UTC monthly allowance, one live look at a time. Closing/replacing or reaching the feed threshold does not restore posting allowance. The existing rolling-day guard is unchanged. Premium pricing/limits remain open.
- Worker/server copy and database trigger now agree on two. Migration 0008 changes only the quota trigger. Local and staging migration succeeded; staging trigger inspection and health passed.
- All 24 unit/schema checks and the build passed, plus disposable participation, account/email and hosted suites. Tests cover third-post rejection, capped replacement rollback, no refund after closing, next-month allowance, idempotent retries and unchanged one-live protection. Existing legacy creator HTTP expectations were updated, but that persistent-local suite was not rerun; disposable coverage avoids altering the normal local app's test content.
- Browser checked the unlocked creator and results pages: both show “2 looks left this month.” Used only a disposable in-memory account; no external email or hosted looks. Stopped the disposable server after the check. Screenshot: chat outputs/free-look-allowance/two-free-looks.jpg.
- Staging version: `2dce1d21-e5ee-4e96-a3f5-6494a2747dd4`. After Lance’s explicit approval, production migration 0008 and Worker `30a4d592-a284-448d-ba8d-d8d57743e5b1` were released; live trigger inspection confirms two monthly posts and health/email readiness pass. Source commit b5ba38c passed all GitHub checks before release. No hosted test accounts or looks were added.


## 25 November 2026 — Soft sculpted reaction integration

Lance authorized integrating the approved five SVG & 3D Design / Hooli Blender characters into actual voting, the edited-photo overlay and result distributions. These checks cover the local app, not a hosted release.

- `src/ReactionCharacter.tsx` serves the original transparent idle/reaction WebPs plus 384 px resting WebPs exported with cwebp at quality 88. Sources remain in `design-explorations/2026-11-25/reaction-characters/blender/`. Idle and reaction files in `public/reactions/soft-sculpted/` are byte-identical to their approved exports. No new render or visual redesign was needed.
- Desktop 1280 px: five equal 179.2 × 164 px controls, 110 px image canvases; all images loaded. At 390 px: 354 × 98 px controls and 84 px canvases. At 320 px: 284 × 98 px controls, all labels readable, no horizontal overflow. The narrow result label/You layout was changed to two columns and rechecked visually. Photos retain their original framing.
- The browser QA server used the built app with disposable in-memory Miniflare D1/R2 and local-only mail. No test votes were cast into `.wrangler/state` or hosted resources. A fresh QA identity signed in with a code, completed the three profile fields, and explicitly confirmed the pending vote. Before that confirmation, the guest selection showed zero success clips and zero photo overlays.
- All five choices were saved through the actual API, with repeated edits retaining exactly one counted vote on the comparison. The selected button reacted immediately after success; a sampled sequence showed its clip active before the photo clip appeared. The photo starts after its appearance delay. Normal controls remain for 1.7 seconds, then result rows reveal and the selected result reacts. A Repeat preview captured three independent blob URLs concurrently for button/photo/result, confirming independent playback clocks and the matching selected result.
- A simulated HTTP 503 produced the retry error, no success animation and no photo overlay, while retaining the previous selection. Retrying succeeded. A separate 4.5-second delayed save followed by Rate a Look navigation left the next comparison with no selected response, no overlay and no success clip after the old response arrived. Existing Skip disabling during an in-flight save is unchanged.
- Keyboard Enter saved a vote and focus landed on the acknowledgement after the controls disappeared. The same passed with reduced motion. Switching reduced motion on during a reaction immediately replaced all six visible faces with static assets and removed reaction classes. Switching it off resumed visible idle motion with zero old success replays. Emulation was cleared afterward.
- Local Repeat voting exercised rapid changes with only the latest button reacting. Turning it off restored the real saved choice/counts and cleared reactions. The public results route rendered five loaded faces without overflow. Owner and demographic rows share this same Distribution component and were reviewed in source; these private branches were not independently populated in this browser pass.
- React review covered stable external-store subscriptions, bounded five-file download caching, independent playback URLs, cancellation after navigation/preference changes, cleanup on unmount, offscreen idle deferral, decorative image semantics and keyboard focus. No new dependency or API/data-model change.
- `npm run build` passed, all 24 existing tests passed, and `node tests/participation-http.mjs` passed against disposable data. No captured app console errors. Final normal local preview displayed Tina’s existing photos and all five loaded animated buttons. The disposable QA account was signed out; temporary emulation and test server were cleaned up. Physical-device testing, asset delivery over a slow mobile network, and deployment remain unverified.

Ideas 5 (N18: vote-to-results travel) and 6 (N19: paired-photo transitions) remain planned, in that order. This pass does not implement either.


## 25 November 2026 — Post-vote actions and transition

Lance approved moving Next look/sharing above the chart to replace the question and response row, with a clean transition. He also requested a practical Repeat voting arrangement for testing.

- `src/App.tsx` uses a shared vote stage: action and response panes occupy the same area in normal mode. After the existing 1.7-second reaction window, the response pane fades/contracts and the action pane fades in. The chart expands separately below. The action group is no longer inside the chart. Reduced motion has zero-duration transitions and no reaction hold.
- `src/reactions.css` uses grid/opacity transitions, without a dependency or JS height-measurement loop. An initial shrink-then-grow dip was reproduced and fixed by reserving the action pane’s full height. Final sampled desktop stage heights decreased 192 → 86 → 80 → 80 px; phone heights decreased 346 → 136 → 132 → 132 px. Action opacity increased to 1 while its top position stayed anchored. The 8 px clipping inset preserves shadows/focus outlines; matching negative stage margins retain the original button widths.
- Desktop 1280 px: Next look remained 290 × 64 px; sharing remained a text action beside it. The combined group’s horizontal midpoint was 640 px, exactly the page midpoint. The question and five choices were absent from the accessible snapshot after the swap, and no Next button existed inside the chart.
- At 390 px the main action was 354 × 64 px; sharing was centered directly below with a 44 px target. At 320 px Next look was 284 px wide. Neither layout overflowed horizontally. The results acknowledgement and Change vote stayed within the chart.
- Repeat voting keeps the action group above the question/choices, including before the first preview. Desktop document Y positions stayed exactly 865.86 / 1020.36 px for actions/choices across successive previews. Narrow-phone positions stayed 681.5 / 903.5 px. Only one sharing group appeared. Switching Repeat off restored the real saved choice or the unvoted layout, with no preview counts retained.
- Keyboard Enter on a normal choice moved focus to Next look after save/transition. Reduced-motion editing and saving immediately restored the action group with a computed transition duration of 0s. Next look navigated to a fresh comparison and restored its voting controls. The moved sharing action opened the correct current person’s sharing panel; no external message was sent.
- `npm run build` passed on the final code. All 24 existing tests passed; the last subsequent edit only restored the original CSS width. Browser checks used the built app with disposable in-memory Worker/D1/R2 on localhost, separate from the normal 127.0.0.1 preview. No votes were cast into the user’s persistent local or hosted data. No captured app console errors. Emulated motion/viewport settings were cleared; the QA identity was signed out and its temporary server stopped. The normal app’s current user interaction was left intact.

This completes C33 locally. No deployment, vote-to-result travel (N18), or paired-photo transition (N19) was performed.


## 25 November 2026 — Sharing anchored beneath the photos

Lance chose a permanent centered sharing link beneath the photo pair, with Next look centered immediately below it after voting. This supersedes the earlier side-by-side action group in C33.

- Moved the existing sharing button into one persistent `.comparison-share` row immediately after `.photo-pair`, outside `.vote-stage`. Removed both earlier copies (the pre-vote row and the transition pane). Next look alone replaces the question and five choices; the established fade/height transition and result reveal remain. Skip keeps its prior right-side position below the choices. Repeat voting keeps sharing, Next look, question/choices, then results in that order.
- `npm run build` passed, including TypeScript, Worker and client builds. Changes use the existing handlers and introduce no dependency, API or saved-data change. Existing unrelated account-page work was preserved.
- A disposable in-memory Worker/D1/R2 browser session verified sharing before sign-in/voting and again after a real saved vote. Both opened Jules’s current-look sharing panel. No messages were sent. Saving/editing preserved one counted vote.
- At 1280 px, the sharing control remained at document Y 848.859375 px and horizontal center 640 px when editing, after save, and through seven transition samples. Its gap below the photo pair stayed 12 px and its opacity stayed 1. Exactly one sharing action existed throughout. Next look appeared centered below it, outside the chart; keyboard focus continued to Next look.
- At 390 px in Repeat voting, sharing / Next look / choices remained at document Y 676.203125 / 730.203125 / 900.203125 px before and after another preview. No horizontal overflow. At 320 px, sharing and Next look were both centered at 160 px; Next look was 284 px wide and sharing stayed above it with the same 12 px photo gap.
- Reduced-motion save/edit checks passed with transition duration 0s and keyboard focus on Next look. Browser console had no captured errors. Temporary emulation was cleared, the disposable QA account signed out, and the temporary server stopped. The user’s persistent local data and current preview interaction were left intact.

The normal local app updates through Vite. This refinement has not been deployed.


## 25 November 2026 — account page and Premium placeholders

- Replaced the account menu modal with `/account`; profile editing and email changes now live on the page. First-vote profile onboarding keeps its existing dialog. Results remain on their existing route.
- Added three muted Premium cards below sign-out, for AI image creation, more live looks, and audience selection. Upgrade buttons retain their blue/violet/coral colour, use native disabled semantics, and have no action. The component includes a coloured Upgraded presentation; there is no entitlement store, payment route, pricing, or paid integration.
- TypeScript/Vite build, all 24 unit/schema tests, and `node tests/account-http.mjs` passed. The latter uses disposable in-memory D1/R2 and checks same-account email changes, old/new verification, resend/cooldown/replay rejection, retained profile/history/votes/allowances and private results.
- Existing signed-in local account checked at desktop and 390/320 px: three profile fields, email summary, expanded email form and Cancel, focus restoration, no horizontal overflow, disabled Upgrade buttons, results link, Back, and direct reload. The account heading receives focus on entry.
- Separate disposable browser session checked signed-out `/account`, code sign-in returning there, saving three Prefer not to say answers, inline success without a modal or navigation, persistence after reload, and sign-out removing private fields and focusing the signed-out page heading. No captured application console errors.
- No user profile/email/vote/photo data was modified. Test tabs were closed, the disposable server stopped, and the viewport override reset. The original signed-in tab is left on the new account page. Full email-change UI, physical-device interaction and failure injection were not repeated; no hosted deployment.
- Review screenshots are in the Codex chat folder’s `account-review/account-page-desktop.jpg` and `account-review/account-page-phone.jpg`; they are not committed to the application repository.


## 25 November 2026 — Change terminology, photo labels and human tagline

Implemented locally at Lance’s request. “Change” is now the noun across navigation, creation, account, current/past results, status and allowance text, dialogs, accessible labels, Worker errors, generated share cards and metadata. Navigation is Give an opinion / Get opinions / Your results. The voting question still asks how the change looks. Original / Proposed change labels retain the purple treatment without the sparkle icon; uploader guidance accepts a real or AI-edited second photo. Optional AI prompt instructions remain explicit about editing. Stored user questions and historical emails were not rewritten. Internal routes/schema/identifiers remain unchanged.

Humans Helping Humans appears below the existing wordmark through the shared Brand component, including the separate local mail header. Opinion/result/invitation PNGs and general-site sharing/default metadata carry the same tagline. No new logo was designed.

Verification:
- Final TypeScript/Vite build and all 24 existing unit/database tests passed. Existing isolated account, participation and hosted HTTP suites passed, covering saved votes, upload/replacement/closing, allowance gates, private results, email changes and social metadata. The hosted suite passed again after the tagline metadata change. Expected same-email rejection logging and pre-existing Zod annotation warnings are not failures.
- Browser checks used the real built app and Worker with an in-memory D1/R2 harness on localhost:3437. A disposable owner and archived post were seeded only there. Normal 127.0.0.1:3436 accounts, photos, sessions and votes were untouched.
- Reviewed desktop, 900/820 px tablet widths, 390 px and 320 px phones. Verified header/tagline, purple labels without icons, sharing dialogs and all three generated PNG previews, unlock copy, current/past history, private archived results, unavailable-link recovery, report and close-voting dialogs.
- Created an unsaved two-photo draft through the real file pickers; verified both labels, framing accessible names, question/preview steps, singular posting allowance, replacement confirmation and draft-leave flow. Discarded the test draft without publishing.
- Account page: profile-save confirmation, inline email editor opening/cancellation, Premium labels/disabled controls, navigation and sign-out passed. AST comparison against the pre-edit dirty source confirmed AccountPage’s structure and logic were unchanged; only its copy changed.
- An actual disposable saved vote updated progress and results, retained sharing below the photos, and revealed Next change after the existing reaction. No behavior or animation changes were made.
- Narrow-screen fixes: compact navigation spacing below 360 px and a smaller one-line Proposed change badge keep controls within the viewport and both photos aligned. Final 320 px signed-out measurement: 305 px client width and scroll width, navigation ending at 297 px, identical photo top edges, and no badge icons. The original photo framing is unchanged.
- Final source audit found no remaining product-object “look,” “comparison,” or “what-if” labels. Natural phrases such as “how does the change look?”, “Take another look,” and the sample question “What if I went copper?” remain. Optional AI-editing guidance remains factual. React review found no changed hooks, effects, data dependencies or account semantics.

No production deployment or commit. Existing uncommitted account, reaction, layout and documentation work was preserved. Physical-device/native share delivery and external social-platform preview rendering were not newly tested.


## 25 November 2026 — Staging and production release of account, reactions and copy

Released source 21b3493 after all 24 tests, local build, isolated participation/account/hosted suites and GitHub clean-install CI passed. Neither hosted database had pending migrations. Staging version 02bdc6e0-f05d-4a27-b950-a5f677316258 passed before production f7926d8b-9484-4dcb-85ff-9b16c286f4b6 was deployed.

- All 34 client build files match between environments; live JavaScript/CSS plus all 15 reaction files match the recorded release hashes on both hosts. Correct dedicated database, bucket, canonical origin, sender and unchanged upload/no-index settings were verified before each deploy.
- Read-only checks confirm healthy database/email readiness, home/account/create/results routes, hidden private mail, missing-comparison recovery and exact comparison metadata. Staging remains empty. Production retains its six existing changes and three votes, with unchanged content/framing and byte-identical underlying photo assets (seven unique image paths).
- Staging browser: empty feed and original/proposed labels, tagline/navigation, standalone signed-out account page, correct sign-in dialog, phone layout and no captured console errors.
- Production browser: Maya’s exact comparison, all five loaded idle characters, fixed share control, generated result-share preview, public results with five character faces, and standalone signed-out account route. At 320 px both client and scroll width were 320 px; photo top edges and 27 px labels aligned. Reduced motion switched all five sources to rest.webp and disabled CSS animation. Emulation/viewport overrides were reset and temporary tabs closed. No broken images or captured console errors.
- No live vote, report, email, profile save or upload was submitted. The preceding disposable browser checks and release HTTP suites cover authenticated saves, email changes, vote-success reactions and data rules. Fresh hosted mailbox completion, physical-device/native sharing and external social previews were not repeated.

No production data, secrets, schema or access settings were changed. RELEASE.md records the previous Worker versions for code rollback. Documentation changes after the release are separate from the deployed application source.


## 25 November 2026 — paired-photo navigation (local review)

Implemented idea 6 as a browser effect, with no new Blender assets or dependencies. Idea 5 is deferred following Lance’s decision that the existing photo character and You marker make an extra travelling reaction less useful. Source is uncommitted and not deployed.

Verification used the built app at localhost:3437 with disposable in-memory D1/R2. Maya (square) and Theo (portrait) used separate original/edited image routes with saved crop metadata. No participant photos, saved votes, profiles or normal local database records were changed. The normal dev server at 127.0.0.1:3436 was independently checked for the new stage and loaded images; Lance’s existing Sound and Repeat settings were preserved.

- Build and all 24 existing unit/schema tests passed; git diff whitespace check passed.
- Desktop 1280 px: square-to-portrait sampled stage height progressed from 642.81 through 706.84, 745.91, 764.38 and 778.08 px toward its natural height. Individual photo boxes switched atomically from 461 × 461 to 461 × 615; they did not stretch with the stage. Both images always identified the same comparison.
- Mobile 390 px: portrait-to-square changed natural photo boxes from 171 × 228 to 171 × 171 while stage height contracted. Sharing remained centered at 195 px, and no horizontal overflow appeared. At 320 px, Next was 284 px wide; no horizontal overflow.
- Observed outgoing opacity/depth and incoming transform decay to the resting state. Scene clipping keeps incoming images above the sharing row during height interpolation.
- Normal disposable saved vote still showed the character reaction, then results and Next; Next opened the next unrated pair without the previous response overlay. Repeat Next and normal Skip passed. Keyboard Next focused the new question.
- Emulated reduced motion: immediate swap after photo readiness, computed scene transform none, correct new sources and heading focus.
- Forced image 503: current Alex pair stayed loaded at the same URL, error appeared, Next re-enabled. Retrying after restoring delivery succeeded.
- Delayed both next photos by 4.5 seconds: current pair remained fully opaque and intact, and double-clicking did not skip ahead. Navigating to Your Account cancelled the pending transition; the account page remained after delayed responses arrived. Browser Back restored Alex with working Next; retry then revealed both loaded Maya photos together.
- Test session signed out; temporary tabs closed; media/cache/viewport overrides reset; disposable server stopped. The normal dev server remains available for review.

Limits: desktop browser responsive emulation, not physical iOS/Android hardware. The explicit 15-second timeout and resize/background settling were reviewed in code, not separately time/fault-injected in the browser. No hosted deployment or production data changes.


## 25 November 2026 — Tina in the local Repeat voting feed

Tina's local record was already live, with baseline [0,0,0,0,0], zero saved votes and a 100-vote feed threshold. Anonymous local feed membership passed; Your results showed Being shown to voters. Close voting was the action button. Her ownership excluded her from Lance's feed, including in the former Repeat mode.

The existing local Repeat switch now sends a preview request for both initial and subsequent feed loads. Only a loopback host with LOCAL_EMAIL=true can use the override; owned and previously rated changes become eligible while live/seen/cap rules remain. Normal self-vote protection is unchanged.

- Build and 25 unit/schema tests passed.
- Isolated participation HTTP suite passed, including owner inclusion locally, previously rated inclusion, normal-feed exclusion, and the same authenticated session on a non-loopback origin ignoring the preview flag.
- Signed-in local browser: Give an opinion and Next change from Alex both reached Tina. Both source photos loaded, all response controls were available in Repeat mode, and the displayed total remained zero.
- No votes were cast or removed, no ownership/status/crop/source records changed, and nothing was deployed. Tina's local page was left available for review.


## 25 November 2026 — paired-photo release verification

Released source 7165d17 after the build, all 25 unit/schema checks, three isolated HTTP suites and clean-install GitHub CI passed. Staging 879fabc6 and production 341f6944 are recorded fully in RELEASE.md. No migrations were pending or applied.

Both hosted builds have the same 34-file client manifest. Live JavaScript, CSS and all 15 character files matched the manifest. Health/email readiness, account/create/results entry, hidden local inbox routes and missing comparisons passed on both environments. Staging remained empty and its browser account/empty-feed routes passed.

Production browser verification observed Tina's portrait stage at 796.47 px easing out with decreasing opacity and depth. The next fully loaded photo pair arrived together as the stage contracted through 712.11, 662.08 and 639.52 px toward its natural height. At 320 px with reduced motion, keyboard Skip reached another change with transform none, all images loaded, static character poses, heading focus and no horizontal overflow. Repeat voting was absent remotely. Captured browser errors were empty. Browser viewport/media overrides were reset and temporary release tabs closed.

Public before/after checks preserved all six comparisons, three saved votes, content/framing/status, and all seven source-photo hashes. No live vote/report/email/upload was submitted. The local Repeat exception's authenticated non-loopback rejection passed in the disposable HTTP suite. Fresh hosted login and physical-device acceptance were not repeated. The follow-up documentation commit changes no application source.


## 25 November 2026 — personal style replaces country locally

Lance chose personal style as the third self-reported profile answer. The shared onboarding/account form now offers Mostly understated, A mix of both, Mostly bold, and Prefer not to say. The middle option is stored and shown in results as A mix of understated and bold; its shorter select label avoids clipping. The account Premium audience copy, private results dimension, API validation and canonical brief use personal style.

Migration 0010 was applied only to the local database and generated for a later hosted release. Existing gender/age answers, votes, ownership, creator unlocks and earned credits are preserved. Style starts unanswered for older profiles, and the client and server require a valid choice before another vote is saved. Country remains unused legacy data; it is no longer collected, returned in session profiles or used to group results. Earlier votes without style appear as Not shared and remain subject to the same ten-per-populated-group privacy threshold. Paid targeting remains unbuilt.

- Build and all 27 unit/schema checks passed, including a populated-database migration that preserves ten qualifying votes and earned access.
- Disposable account HTTP suite passed: valid/invalid/missing style answers, old country-only submission rejection, returning-profile vote gating, style persistence, unknown-style grouping, ten-per-group suppression, owner privacy, and email/account continuity.
- Disposable participation HTTP suite passed: first-vote/profile gate, ten-vote unlock, second-client state, feed extensions, publication/closing and preserved history.
- In-app browser: first-vote sign-in, three questions, save, explicit confirmation, and saved vote; account editing and reload persistence; the compact middle label fits. At 320 px, account fields and Premium copy remain readable with no horizontal overflow. Viewport overrides were cleared.
- Lance's existing local account retained its gender/age answers and has an unanswered style field. Its private results offer Personal style with the correct empty state. His profile and votes were not submitted or changed during browser verification. The account page was left open.

No hosted migration or deployment. Historical migrations, archived briefs and prior QA records retain their original country references as historical evidence.


## 25 November 2026 — account and personal-style release verification

The preceding local personal-style, account, branding and recent-sign-in changes are now released under SPEC C41. Source 7233143 passed a clean dependency install, all 27 unit/schema checks, all three disposable HTTP suites and GitHub CI. Staging 4a737c9d and production 711e86cb have both migrations 0009/0010 and matching client files; exact versions and rollback references are in RELEASE.md.

Hosted health/privacy/routes and all 32 served static asset hashes passed on both environments. Production's six public changes, three saved votes and response distribution, profile/account/credit aggregates, foreign keys and seven photo hashes remained unchanged. The existing profile's style is unanswered, as intended. Staging remains empty. No personal-record export or hosted test submissions were used.

Browser checks confirmed staging account/sign-in entry and production account entry, navigation, loaded photos and reaction images, corrected OneChange invitation copy, and 320 px account layout without overflow. There were no captured browser errors. The browser was signed out; authenticated writes and email-change completion were covered by disposable suites and prior local browser checks, not live mail in this release. Viewport overrides were cleared and the live account page was left open.


## 25 November 2026 — consistent profile dropdown chevrons

The shared profile form now renders the account chevron in both the account and modal variants. Native arrows are hidden for those three selects; native option menus and form semantics remain. Browser measurements matched across all six controls: 16px icon, 16px right inset, rgb(115, 125, 150), 44px text clearance, and pointer-events none. The modal menu opened normally; no profile answer or vote was submitted. The TypeScript/Vite build and diff whitespace check passed. This is a local presentation fix; no database change or deployment.


## 25 November 2026 — profile chevron release verification

The preceding local chevron fix is now live. Source a1f9fde passed clean-install CI, all 27 unit/schema checks, the build and the three disposable HTTP suites. Staging 9cd40119 and production d94a8ef7 serve identical client files; all 32 directly served assets on each host matched build hashes. Both databases were already current, so no migrations were applied.

Hosted health, routes and private endpoint protection passed. Production's six public changes and seven photo hashes are unchanged; staging remains empty. The live account entry loaded the expected new bundles with no captured browser errors. Hosted browser verification was signed out; the exact six-control styling comparison and native modal menu interaction were covered locally before release. No live vote, profile answer, email or upload was submitted. Exact versions and rollback points are recorded in RELEASE.md.


## 25 November 2026 — butterfly identity and mobile menu (local)

Lance selected concept 23. The SVG & 3D Design workflow rebuilt the butterfly and outlined wordmark as editable paths, preserving concept 08’s purple/orange lettering direction and sentence-case caption. The desktop symbol was reduced 20% after Lance’s review. The shared header, favicon variants, Apple icon, opinion/results/site invitation cards, general-site social image and email templates use the new identity.

Mobile/tablet (1000px and below) now has one header row with a 46px menu control and full-width navigation/account rows. The desktop keeps visible links. Browser checks at 390px and 320px confirmed 80px header height, no horizontal overflow, menu opening, keyboard Tab order, Escape dismissal returning focus, and navigation to Your results closing the panel. All account form content and native selectors remain unchanged; no answers were submitted. Desktop navigation, home link, opinion/results/site invitation image generation and loaded photos passed. No captured browser errors. Viewport overrides were cleared.

The real email renderer produced dummy code/link/notice previews. The code email and logo loaded at desktop and 320px without overflow; HTML/plain-text credential and escaping checks passed. No real email was sent, and client-specific inbox rendering remains untested. Native favicon previews, light/dark symbol previews and representative independent wing recoloring passed. Asset details and provenance are in BRAND.md.

TypeScript/Vite build, all 28 unit/schema checks, disposable hosted HTTP checks and diff whitespace checks passed. No migration, user-data mutation, dependency addition, commit or deployment.


## 26 November 2026 — prevent photo frames from scrolling

Lance reported mismatched framing after the mobile-menu checks. The current Marcus original image was shifted upward by 69px while its edited counterpart had zero internal scroll. A fresh load restored both. Repeating the automated image click from the menu check reproduced an 87px original-frame scroll; the frame used overflow:hidden, so the browser could scroll its oversized image into view. React reused that frame across Next change. No image/crop/transition source changes were present in the branding diff.

Changed only photo-window overflow to clip (plus an explanatory comment). It preserves clipping and rounded corners without creating a scrollable photo viewport. The same browser action now leaves both scrollTop values at zero and both legacy images exactly 3px inside their frame border. Next change reached Tina’s saved 3:4 crop, then Maya; both loaded and remained stable. At 390px, Tina’s saved 155% zoom and individual top/left percentages were preserved; rendered offsets matched the CSS positions plus the border. No profile, vote, crop or photo was saved or modified.

TypeScript/Vite build and diff whitespace checks passed; no browser errors were captured. Temporary viewport overrides were reset. Source photos, framing metadata, responsive ratios and animation code remain unchanged. Local fix only; not committed or deployed.


## 26 November 2026 — butterfly and framing release verification

Source 90e78e7 passed clean-install tests (28), build, all three disposable HTTP suites and GitHub CI before the staging/production release. Both hosts serve all 42 static assets matching their builds; no migrations were pending or applied. Production retains six changes, three votes, identical framing/content and all seven photo hashes. Staging remains empty. Exact active versions and rollback points are in RELEASE.md.

Live browser checks repeated the automated image click that formerly scrolled Marcus’s original frame. Both frames remained at scrollTop 0, with equal 3px border offsets on desktop and at 390px. The hamburger menu opened and closed with Escape, and Skip reached Maya with loaded images and no retained offsets. Tina’s saved 155% crop zoom, top/left positions and correct portrait framing survived the same click. No captured browser errors; viewport overrides were cleared. Staging account entry and brand-image loading passed.

No live vote, profile, crop, image or email submission. HTML emails were tested with mocked payloads and local previews; production email-image bytes are verified, but individual mail clients and physical phones were not exercised. The follow-up documentation commit changes no deployed application code.


## 26 November 2026 — local wordmark weight and subtitle review

The shared local header reads For a change, ask a human. Following Lance’s small-size edge feedback, nine custom filled SVG glyphs replace the initial 1.25-unit stroke treatment. Rounder corners and more consistent bowl shapes follow the selected generated reference; slightly heavier stems are part of the contours. No blur, painted outline, embedded raster, new font or dependency. Butterfly geometry, colours and desktop/mobile dimensions are unchanged. Lance cancelled the footer addition, so the footer remains Share OneChange only. Other brand exports and metadata remain the released baseline pending review.

At the checked desktop widths (1534 and 1440px), the wordmark is 176 × 31 at integer x/y coordinates. At 390px it is 136 × 24; at 320px it is 124 × 22. Both phone sizes retain a single-line subtitle and no document overflow. Mobile menu open/close passed. Butterfly widths remain 75.2, 70 and 64px. Photo windows still have overflow:clip and zero internal scroll. No browser console errors. Viewport override was reset and the local desktop preview remains open.

SVG has nine editable closed glyph paths within its viewBox, no unresolved references, filters or raster content. Actual native export: 2,390 SVG bytes versus 2,419-byte transparent PNG at 176 × 31. Enlarged render and contrasting-background recolor passed; the counter shapes remain open. Visual fidelity review: composition/proportions 2, identity 3, palette 3, edge character 3, selective detail 2. This is a designed reconstruction, not pixel-identical generated lettering. Original and both refinement versions plus scripts are retained in the local design folder. TypeScript/Vite build and whitespace checks passed. No commit, deployment, footer edit, photo or account change.

## 26 November 2026 — approved identity across all surfaces

Approved custom wordmark and For a change, ask a human. are now applied to the combined vector logo, 1296 × 310 email PNG, 1200 × 630 social image, native sharing and accessible descriptions, fallback/server page metadata, and HTML/plain-text email. New revision queries distinguish email/social images from cached older assets. Butterfly symbol, favicons, header dimensions, site footer and saved photo framing are unchanged.

A source audit found no remaining old subtitle in application code, static metadata or email tests. Historical design/release notes remain historical. Real invitation, opinion and results share dialogs rendered loaded cards; the code email preview displayed the revised logo at 304px with dummy values. All three actual email renderers produced local HTML/text previews without sending mail. Header/menu/320/390px checks are recorded above; browser console was clear. SVG/PNG native byte checks passed (full logo 13,189 / 17,974 bytes, 648 × 155). Release checks and live evidence are tracked separately in RELEASE.md and C47.

## 26 November 2026 — refined identity release verification

Source 826b84f passed clean-install local checks and GitHub CI, then staging and production verification. All 42 directly served assets match both builds; client manifests are identical. Health, private routes, metadata and all six production comparisons passed. Three votes, seven exact photo hashes and saved framing remain unchanged. Staging stays empty. Production browser verified the new header/artwork, 320px subtitle/menu and invitation sharing dialog; Tina’s crop offsets and zero internal scroll remain intact after the prior image-click trigger. No captured browser errors. No live emails, votes or account changes were made. Both Worker versions are active at 100%; full identifiers, rollback versions and evidence location are in RELEASE.md.


## 26 November 2026 — First-visit homepage (local only)

- Reviewed the actual app at 127.0.0.1:3436 and a signed-out localhost:3436 origin. Existing signed-in account, saved votes, uploads, profile, sound and Repeat voting preferences were preserved. No form submission, email send or vote write was performed.
- First-time root shows the homepage. Header Give an opinion and homepage actions enter the feed/creator unlock. An already-unlocked account enters the photo step from Get opinions. Back restores the homepage. Signed-in root entry continues directly to a comparison; About OneChange and the logo reopen /welcome.
- Five photo selectors update the matching pair, question, selection state and colour. All referenced photos load. The decorative character sticker was moved below the photo labels after the initial review. Desktop, 390 px and 320 px layouts were reviewed; no page-level horizontal overflow at either phone width. The phone example strip scrolls independently and choosing an example brings its main pair into view.
- A new guest shared-change visit keeps /c/maya-fringe and shows the inline welcome. Meet OneChange and Back to this change return to that exact ID. Public results retain ?view=results. Dismissal removes the welcome and focuses the result heading. Reload keeps it dismissed; a subsequent root visit enters voting directly.
- Example selection works with Enter. Reduced motion reports no pair entrance animation and uses rest.webp for every reaction character. No captured browser console errors. Phone dimensions were emulated; physical devices were not part of this local pass.
- Build, type checking, all 29 existing unit/schema tests and git diff --check pass. No new dependencies, server changes, migrations, deployment or archived screenshot updates. C51 awaits Lance’s review.


### First homepage feedback — 26 November (local only)

- Hero now has one purple Start giving your opinion button; removed its secondary upload action, unlock note and yellow-character reassurance. The action was clicked through to voting and browser Back returned to the homepage.
- All five example buttons were checked: copper → into-it, glasses → the-one, shave → undo, jacket → not-quite, earrings → toss-up. Photo/question selection remains in place.
- Three editable purple/orange SVG icons replace the value-section faces. Reviewed together in the rendered page at their 56 × 56 px delivery size. Transparent 56 × 56 browser PNG rasterizations measured 1,851 / 985 / 2,214 bytes for show-change / honest-opinions / your-decision, respectively; every SVG is smaller than its PNG. Each icon has its own viewBox and no cross-file IDs, embedded raster content or external references.
- Footer contains only Share OneChange; the logo still opens the homepage. No separate ideas list was added.
- Build and diff checks pass. Desktop and 390/320 px checks show exactly one hero button, three loaded value icons and no horizontal page overflow; the phone button fits at 354/284 px. No captured console errors. This presentation refinement did not rerun the earlier 29 backend/unit tests or change any account, vote, upload or hosted state. Nothing deployed.


### Homepage copy and reaction-card polish — 26 November (local only)

Removed the example helper and its unused styles. The hero sticker now has a darker lavender border, a defined lower edge and a soft raised shadow; its placement still clears both photo captions. The bottom invitation reads “Just here to share your opinion?”, “Perfect. Your honest take could help someone decide today.”, and “Give your opinions”. Desktop and 390 px browser review confirm the copy and styling; 320 px has no horizontal overflow. Build and diff checks pass. No routing/data changes or deployment.


### Homepage response labels and value copy — 26 November (local only)

The lower button now reads “Give your opinion”. Each example’s floating face uses its actual shared voting label: copper → I’m into it, glasses → That’s the one!, shave → Undo. Immediately., jacket → Not quite, earrings → Toss-up. All five pairings were verified in the browser. Supporting value copy now reads “Compare your photo with your proposed change.”, “Find out what people really think.” and “Decide with more confidence.”

The longest response label was visually checked at 320 px: the card clears the photo captions and the document has no horizontal overflow. Viewport override was reset and the local preview remains open for review. TypeScript/Vite build and git diff --check pass. This copy/presentation pass did not rerun the earlier 29 unit/schema tests. No routing/data changes or deployment.


### Approved homepage wording — 26 November (local only)

Applied Lance’s selected examples heading, “That change you keep thinking about.”, plus “Your two looks, side by side.” and “Get an honest take.” The remaining approved value text is unchanged. Desktop and 320 px browser review confirmed the exact wording; the examples heading wraps to two lines on the phone and there is no horizontal document overflow. Viewport override was reset. TypeScript/Vite build and git diff --check pass. No new tests, functional changes or deployment.


### Get started and giving/receiving copy — 26 November (local only)

The approved hero CTA now reads “Get started”. The paragraph explains giving feedback before uploading: “Share your take on other people’s changes. Then upload your photos and get honest opinions on yours.” The first value line now says “Your two photos, side by side.” Browser review confirmed the rendered copy and the 320 px hero layout with no horizontal overflow; the viewport override was reset. TypeScript/Vite build and git diff --check pass. No routing or participation behaviour changed. Reassurance wording and a possible first-vote introduction remain proposals for discussion, not implemented features. Nothing deployed.


### Reassurance band and lighter refinement — 26 November (local only)

Added a peach band between the five examples and the three value propositions. Following Lance’s immediate review, all three statements omit trailing periods: “Feedback on your change”, “No comments” and “No attractiveness scores”. Desktop keeps decorative dot separators; phones stack the statements. Reduced desktop text from 21 px/800 weight to 15 px/500 and padding from 25 to 12 px vertically; the rendered band is 47 px tall, down from 81 px. The phone band uses 14 px text and is about 99 px tall, down from 142 px.

The initial layout passed desktop/820/320 px checks; the final lighter version was visually checked on desktop and at 320 px with no document overflow. Accessibility exposes the statements without decorative dots. Viewport override was reset and the local preview remains open. TypeScript/Vite build and git diff --check pass. Existing upload-unlock/progress behaviour, user data and hosted state were not changed. No new tests or deployment.


### Varied homepage photographs and playful CTA — 26 November (local only)

Generated five fictional originals using the previous portraits as identity references, then generated a separate single-feature edit from each original. Jules has copper hair in a park; Priya tries a silver nose ring at a café; Marcus is clean-shaven at home; Owen tries an upper-arm botanical tattoo on a patio; Elena tries fuller lips in a parked-car selfie. The lip edit was regenerated once for a clearer visible difference. All ten selected images are saved as 816 × 1088 WebP files in public/images/homepage (1,405,590 bytes combined); prompts, generated source paths and the unused first lip edit are recorded in asset-provenance/homepage-photos-2026-11-26.json. Composition, subject identity, expression and setting were visually compared within each pair. These are generated illustrations, not pixel-identical masked composites or participant submissions.

The homepage renders two independent images per comparison and thumbnail, replacing the old split-diptych styling. All five controls were exercised: each pair, question and matching reaction loads correctly. The tattoo framing includes the full upper arm; original and proposed images have identical dimensions. Desktop, 390 px nose-ring and 320 px tattoo views were checked, with no horizontal document overflow. No stored comparison, source fixture, vote, account or participant upload was modified.

Lance’s follow-up changes the lower CTA to “Go have some fun” and adds a 3 px white gap between the two images in each of the five smaller cards. Desktop review confirms all five gaps and ten loaded thumbnail images; the CTA fits at 320 px. Viewport overrides were reset and the local homepage remains open. TypeScript/Vite builds and git diff --check pass. This presentation/assets pass did not rerun earlier backend tests. Nothing committed or deployed.


## Homepage social-preview preparation — 26 November 2026 (local)

- Replaced the homepage metadata's logo-only card with a dedicated 1200 × 630 JPEG (141,374 bytes), composed from approved existing logo, typography, copper-hair pair and green reaction. Inspected the rendered card: readable headline, complete paired portraits, a clear divider, original/proposed labels and no clipped content. The reproducible source is `scripts/render-homepage-social.mjs`; the published asset is `public/brand/homepage-social-20261126.jpg`.
- Root and `/welcome` return one consistent set of initial-HTML Open Graph/X tags, with canonical root URLs, description, image alternative, actual dimensions/type and existing Apple icon. Query strings are excluded from canonical metadata; no JavaScript, cookies or account state are needed. Added `/welcome` to all three Worker-first route lists.
- Preview-specific robots groups allow Twitterbot, facebookexternalhit and LinkedInBot to retrieve public pages and assets; API/mail exclusions and the general indexing policy remain. Live-image endpoints keep their existing access checks.
- `npm run build`, all 29 existing `npm test` checks, expanded `node tests/hosted-http.mjs`, and `git diff --check` passed. Disposable hosted tests cover four user agents across root/welcome and query-bearing URLs (16 cases), HEAD, unique metadata, production-origin URLs, canonicalization, JPEG dimensions/size, robot groups, escaped shared questions, exact results links, uploaded edited-photo URLs, retired-link privacy and clean fixture state. These tests use no live accounts, mail, votes or uploads.
- Actual HTTP requests to the running local app returned 200 with the new title/card/canonical on `/`, `/welcome` and a return-bearing welcome URL, including Facebook-style Range requests. The JPEG URL returned 200, `image/jpeg`, and all 141,374 bytes.
- Primary platform references reviewed: [LinkedIn sharing requirements](https://www.linkedin.com/help/linkedin/answer/a521928), [Meta sharing metadata](https://developers.facebook.com/documentation/sharing/webmasters), [Meta crawler access](https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers), and [Apple Messages rich previews](https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages). Open Graph is returned without client scripting; X receives explicit `summary_large_image` title/description/image/alternative fields.
- Card is ready for Lance's review. No commit, push, deployment or external sharing-platform submission was performed. Actual LinkedIn/Facebook/X/Messages presentation and cache refresh remain post-release checks.


## Homepage release verification — 26 November 2026

- Lance approved commit, push and deployment. Source `8e28eb3` is live on staging (`83daf66f-05f4-4320-a6d4-a62aa0ddcc53`) and production (`0193deb7-aad6-43b5-81ca-5a411081d839`), both at 100% traffic. Clean install, 29 tests, three disposable HTTP suites, both builds and GitHub CI passed. See RELEASE.md for the CI link and rollback versions.
- Both environments serve identical 57-file client manifests; all 56 directly served assets per host match their built SHA-256 hashes. Homepage metadata passes Twitterbot, facebookexternalhit, LinkedInBot and an iPhone browser user agent on root, welcome and query-bearing welcome URLs. Production's six exact comparisons and six results URLs retain their question and comparison image; every image is accessible. Health/email readiness, account/create/history entry, missing comparisons and private-inbox denial pass.
- Staging browser: first-visit homepage, Get started into empty feed, and reload preserving the remembered introduction pass. Production browser: first-visit homepage; exact shared-results inline intro; Meet OneChange preserving returnTo; Back to this change returning to the same results query; intro disappearing after continuation; a fresh root navigation entering the available comparison feed; logo reopening /welcome; copper/tattoo selection and matching reactions pass. Both tattoo photos load at 816 × 1088; document and viewport widths both 1280px. No additional viewport override or physical-device check was made in this release pass.
- Both migration ledgers remain current through 0011; no migration was needed/applied. Staging stays empty. Production comparison records/framing, vote distribution (three votes), account/profile counts and seven public photo hashes match the predeployment checkpoint. Runtime variables and secrets were preserved. No live vote, upload, report, email or account mutation was submitted.
- These checks verify live browser behavior and crawler responses. Rendering/cache behavior inside Facebook, LinkedIn, X and Apple Messages remains a platform/device acceptance check; no external post or message was sent.


## Progressive onboarding — 26 November 2026, local only

Source and SPEC C54 implement one guest turn before sign-in on Next, exact-once portable first-vote credit, three saved opinions before the profile checkpoint, and an atomic fourth-vote guard. The existing account/results sign-in copy and intended destinations remain. The normal local app uses migration 0013; a before/after hash check confirms comparisons, votes, profiles, users and participation credit were unchanged. No hosted migration or release was performed.

Validation passed: 33/33 unit/schema tests, TypeScript/Vite build, five disposable Worker/D1/R2 HTTP suites (onboarding, account, participation, creator-context, hosted), and five Chrome browser journeys containing 45 checks. Desktop 1440×1000/1280×900 and touch-emulated mobile 390×844/320×740 cover normal/reduced motion, guest refresh/close/reopen, new-tab and separate-browser magic links, original-tab session detection, email code, third-vote/profile checkpoint, fourth vote, keyboard behavior, retry after an injected claim failure, returning-account destination and invalid-link replacement. No uncaught browser errors or horizontal overflow. Physical devices, external mailbox delivery and hosted release were not tested in this slice.

Evidence is in [the full test report](/Users/lancejones/Documents/ChatGPT/One%20Change%20Comparison%20App/outputs/onboarding-2026-11-26/TEST-REPORT.md), with individual browser checks, reproduction scripts and screenshots. Preview [the desktop modal](/Users/lancejones/Documents/ChatGPT/One%20Change%20Comparison%20App/outputs/onboarding-2026-11-26/sign-in-desktop-modal.png) and [the mobile modal](/Users/lancejones/Documents/ChatGPT/One%20Change%20Comparison%20App/outputs/onboarding-2026-11-26/sign-in-mobile.png).


## Homepage promise seal — 26 November 2026, local review

- Recreated the selected orange soft 3D seal as editable SVG surfaces, gradients, outlined Jakarta lettering and soft lighting/shadows. Copy: OUR PROMISE / 100 / opinions / within 72 hours. The 8-degree left tilt is inside the viewBox; CSS reserves its full bounds. No runtime font, raster image, animation, new dependency or backend change. Source: `scripts/build-promise-seal.py`; delivery: `public/brand/promise-seal.svg`.
- Inspected the SVG at 200 and 600 px against the approved soft-seal concept, then in the actual local homepage. Fidelity rubric (0–3): composition/proportions 3, defining features 3, palette 3, volume/edge treatment 2, selective detail 3. Rounded sans-serif brand numerals use a vector bevel rather than the reference’s sculpted serif form. All criteria meet the rubric’s 2-point minimum. Light/dark alpha previews were rendered; the dark preview was inspected. A representative face-colour edit rendered successfully without changing the delivered file.
- Uncompressed SVG: 12,257 bytes. Actual default PNG exports: 25,624 bytes at 156 px, 36,409 at the intended 200 px desktop delivery, 98,168 at 400 px, and 450,615 at 1200 px. SVG is smaller at every size. XML parses, 40 IDs are unique, all 53 references resolve, and viewBox/accessible title are valid. The image alternative reads “Our promise: 100 opinions within 72 hours”.
- Actual browser geometry checked at widths 1440, 1280, 1024, 1000, 768, 701, 700, 390 and 320 px. No document overflow, clipped button, image overlap or out-of-viewport seal. Desktop/tablet badge-to-button gap is 20–28.8 px, paragraph-to-image gap 32 px. Phones place the 180 px image above the button with 16 px separation and 28 px paragraph clearance. Transparent artwork padding adds more visible clearance. Desktop, tablet and both phone layouts were visually inspected; temporary viewport overrides were reset.
- All five example selectors still update their paired photo/question/reaction while retaining the badge. Get started has a visible 3 px keyboard focus outline and enters the local feed on Enter. The longer Back to this change label fits at 701 px (two lines, 62 px button height) and returns to the exact comparison with its results query preserved. No browser errors were recorded. No vote, account, upload or report was submitted.
- All 33 existing unit/schema tests and the TypeScript/Vite build pass. No commit, push, hosted migration or deployment was performed. Local review: http://127.0.0.1:3436/welcome. Operational guarantee work remains under SPEC N03.


## Progressive onboarding hosted release — 26 November 2026

The local slice above was released as source 67a949b through staging to production (SPEC C56). Both active versions, database migration 0013, runtime bindings and all 56 served assets were independently checked. Live production browser checks at 1440, 390 and 320 px confirmed a full guest turn before the new invitation, the Next trigger, no extra vote confirmation, close/reload/reopen continuity and dialog bounds, with no uncaught browser errors or application writes. Staging's homepage, empty feed and explicit account sign-in passed at the same widths. Production screenshots are retained in .wrangler/release-checkpoints/2026-11-26-progressive-onboarding/. Aggregate private-data checks, public comparison fields, framing and photo hashes were preserved. Fresh external-mailbox/authenticated hosted votes were not repeated; the complete authentication/profile/credit flow remains covered by the clean-build disposable suites and preceding browser evidence. See RELEASE.md for versions, CI, recovery points and limits.


### Promise-seal spacing refinement — 26 November 2026, local review

Lance’s screenshot review supersedes the initial placement above. Captured the existing 200 px seal and its 105 px paragraph-to-button gap, then reduced the desktop seal to 160 px (20% smaller), top-aligned the action row and lowered the seal by 8 px. The button is now at most 280 px wide and sits 26 px beneath the paragraph. Phones put the 150 px seal below the button, with 24 px paragraph-to-button and 12 px button-to-image spacing. OUR PROMISE moves from a 120 to 138 unit radius; the 100 decreases from 141 to 130 units. Outer letters no longer crowd the numerals.

Verified actual page geometry at 1440, 1280, 1024, 1000, 768, 701, 700, 390 and 320 px; no horizontal overflow, clipped button or badge/photo overlap. Desktop/tablet/phone screenshots inspected, viewport reset, and the local preview left open. Updated SVG is 12,245 bytes with 40 unique IDs and resolved references; actual PNG exports are 22,059 bytes at 144 px, 25,915 at 160 px and 95,697 at 400 px. TypeScript/Vite build and diff whitespace checks pass. Local only, not committed or deployed. Screenshot: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/promise-seal-review/refined-desktop.jpg`.

## 26 November — consistent empty-feed refresh

- Check again now calls the normal feed refresh without clearing the visit’s seen IDs. Viewed/skipped changes stay excluded during that visit; saved votes stay excluded by the server. The header logo continues to open the homepage as Lance confirmed.
- Built an isolated export of the latest released onboarding baseline plus this one-line fix, excluding concurrent homepage artwork changes. All 33 unit/schema tests, TypeScript/Vite build and five disposable HTTP suites passed.
- Actual browser regression at 1024 × 1366 used three fictional looks and a disposable local-email account. The first guest opinion was claimed on sign-in, one look was viewed and left through Your results/Give an opinion, and another received a saved vote. Next reached the empty state; two Check again clicks kept it empty with the identical seen list in every request.
- Added one genuinely new test-only comparison to that same in-memory database. Check again returned only its new ID while preserving the original exclusions. Skipping that new look then checking again stayed empty. A full reload began a fresh visit and returned only the two unvoted looks. Captured browser errors/warnings were empty. Physical iPad Safari was not exercised.
- Screenshots and request evidence were saved outside application source. Temporary browser tabs/server were removed and the viewport restored. No production accounts, votes or content were written; no schema change is needed. Released through staging to production after GitHub CI and hosted asset/health/privacy checks passed. RELEASE.md records active versions, rollback and preserved data.


### Final corner placement and lettering — 26 November 2026

Lance approved the upper-right placement after local review and authorized commit, push and production deployment. This supersedes the button-side placements above. The seal overlaps the example card and the white space above it: 160 px on wide desktops, 144 px through 1100 px, 88 px above the card with responsive right offsets. Desktop margin and the phone hero gap reserve clearance; narrow cards add top padding to keep all question text clear. The 100 baseline moves from 235 to 214 units; opinions and within 72 hours move together from 280/315 to 268/303, opening space below the number and above the lower rim.

Actual browser checks pass at 1440, 1280, 1100, 1024, 1000, 768, 701, 700, 390 and 320 px: no horizontal overflow, full loaded seal within the viewport, and positive header clearance. All five heading text bounds avoid the seal at 1440/1100/1024/768/320 (25 cases). Inspected desktop, tablet and phone screenshots; artwork clears the portraits. Viewports reset. Final screenshots: `outputs/promise-seal-review/corner-desktop.jpg` and `corner-mobile.jpg` in the attached Codex project folder. Updated SVG remains 12,245 bytes; PNG exports are 22,027 bytes at 144 px, 25,693 at 160 px and 95,453 at 400 px. All 33 unit/schema tests and TypeScript/Vite build pass. Release verification follows separately.


### Promise-seal release verification — 26 November 2026

Source b6c0b8b is committed/pushed and live on staging then production, following Lance’s approval and completion of the other agent’s Check again release. Clean install, all 33 tests, five disposable HTTP suites, TypeScript/Vite builds and GitHub CI pass. Both versions are active at 100%; all 57 served assets match their builds and the client manifests match each other. Runtime binding definitions/settings and all six existing public comparisons, five votes and seven photo hashes are preserved. Health, social metadata, exact comparison/results pages and private-inbox protections pass. No schema or live test-data mutation. Live browser checks cover staging plus production desktop/390/320 px, loaded corner seal, zero horizontal overflow and example/reaction switching; no recorded browser errors. See RELEASE.md for versions and rollback. Final production screenshot: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/promise-seal-review/production-desktop.jpg`.


### Opinions-given account badge — 26 November 2026, local

Replaced only the shared header avatar with a lavender 32 px count circle beside Your account. It reads the existing qualifying-vote total, updates from the saved-vote response, and exposes the exact total in its tooltip and accessible link name. Counts from 1,000 use compact text to preserve the circle. No backend, migration or new dependency.

TypeScript/Vite build passes. Seventeen focused browser cases pass: a real Worker with disposable in-memory D1 verifies 0 → 1 on save, no increase on edit or Skip, and persistence after reload; geometry/navigation checks at 1440, 1024, 1001, 1000, 768, 390 and 320 px verify no overflow, the 32 px circle and at least 44 px touch targets. Layout-only session overrides check 0, 1, 999, 1,000, 12,500, 999,499 and 1,000,000 with exact tooltip totals. A separate mobile/touch context checks the real saved count and menu/account taps. Signed-out onboarding remains unchanged. No uncaught page errors. Desktop and mobile screenshots were visually inspected. This is browser emulation, not a physical-device test.

Evidence: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/account-badge-2026-11-26/` contains `checks.json`, `desktop-header.png`, `mobile-menu-390.png`, `mobile-menu-320.png`, `mobile-touch.png`, and the reusable `browser-check.mjs`. Existing local and hosted accounts/votes were not changed. Local implementation only; no commit or deployment.


### Personal response breakdown — 26 November 2026, local

Lance expanded the approved badge release before staging. The number now opens a Your opinions card containing the existing five response labels, matching reaction characters and pastel colours, and exact counts. Hover/focus opens it on desktop; a separate 44 px number button toggles it on touch. Your account keeps its navigation function. Escape, pointer departure, outside interaction and route/menu changes dismiss the card. The native title is superseded by this card; the button's accessible name retains the exact total.

The participation query aggregates the total and all five categories from the same qualifying votes, returning only the authenticated user's data through existing session/vote responses. No migration or added request. HTTP regressions verify zeros, all five choices, edited-vote movement, first-vote claim/retry, another account's isolation, second-device totals, rejected self votes and opinions retained after a change closes.

Ten focused Chrome browser cases pass with no page errors: actual disposable Worker/database saves across all five choices and an edit, reload persistence, hover into/away from the card, keyboard focus, Escape, account navigation, seven widths from 320–1440 px, touch toggle without collapsing navigation, and signed-out privacy. Screenshots were visually inspected, including 320 px. Evidence in the prior badge output folder: breakdown-checks.json, breakdown-card.png, breakdown-desktop.png, breakdown-mobile-390.png, breakdown-mobile-320.png, breakdown-touch.png and breakdown-browser-check.mjs. Screenshots showing 27 use layout-only fixture counts; the actual save/edit checks use disposable data. No local or hosted user records changed by testing. This supplements and supersedes the earlier tooltip-only badge checks.


### Account response-card release — 26 November 2026

Source 742ca2e is committed/pushed and released through staging to production after all 33 unit/schema checks, builds, five disposable HTTP suites and GitHub CI passed. The final browser regression includes Escape dismissal of a hover-open card when focus is elsewhere. Both active versions are at 100%, all 57 served assets match, and client manifests are identical. Hosted desktop/390/320 px guest and card/navigation checks pass without overflow or page errors; the signed-in card uses a browser-only session fixture, while saved-count/authentication correctness uses real disposable Worker/D1 flows. No live account/email/opinion writes. Existing public content, photos, aggregate data, schema and runtime settings are preserved. RELEASE.md records versions and rollback; private evidence is in .wrangler/release-checkpoints/2026-11-26-account-opinions/.


## 26 November — local milestone visual previews (C58)

Lance requested local visual review of the ten-opinion unlock and the celebration after a change reaches its feed threshold. Both now have reusable UI components and a separate preview entry. The unlock dialog offers Get opinions / Keep voting. The completion dialog shows 120 fictional opinions and a thumbnail pair, with See your results / Try another change; a persistent lavender card invites another idea on the results view. The posting-limit variant shows the exact local reset time instead of an upload invitation.

Verified the actual preview server at port 3462: default 1280×720, 390×844 and 320×568 layouts; no horizontal page overflow; the shortest viewport scrolls within the dialog. Get opinions reaches the first creator photo step with two posts available. Try another change reaches that same flow with one post available and the existing replacement warning. See your results shows the persistent card; Escape dismisses the dialog. Reduced-motion emulation removes the confetti animation and uses the static reaction asset; overrides were reset. The initial browser checks had no warnings/errors. A later hot-reload warning in the review entry was fixed by unmounting its React root on module disposal; final fresh-tab verification passed with empty warning/error logs in both previews. App and preview TypeScript, all 33 existing tests, normal TypeScript/Vite build and whitespace checks pass. React skill review found no new hook, state or production-loading issues.

The server serves only fixed fictional API responses, rejects non-GET API requests and never opens D1/R2. Existing user data and production are untouched. Automatic milestone detection, account/comparison acknowledgement persistence, and wiring the card into real results pages remain unimplemented; this is a visual preview, not a release. No commit or push. Concurrent homepage edits were preserved. Preview start command and links: `design-references/milestones/README.md`. Review screenshots are in the attached chat workspace at `outputs/milestone-previews/`.

### Homepage reassurance panel — 26 November 2026, released

Replaced the three-part peach strip with **An outside opinion, without the pressure** and the approved explanation: “People choose from five simple reactions to the change you’re considering. You see the overall response, without a comment section or anyone scoring your appearance.” A subtle peach gradient, rounded border, medium-weight heading and constrained paragraph width make this one message above the existing three value propositions. The hero, example controls and calls to action are unchanged.

Local browser geometry checks pass at 1440, 1024, 768, 700, 390 and 320 px: zero page overflow, text contained by the panel, a 28–31 px gap before the value propositions and no old dot separators. Desktop and narrow-phone screenshots were visually inspected. Production desktop/390/320 px and staged desktop checks pass with no broken images or recorded browser errors. Screenshots: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/homepage-reassurance/` (`desktop.jpg`, `phone.jpg`, `production-desktop.jpg`, `production-phone.jpg`). This is browser viewport testing, not physical-device testing.

Source 1b874bd contains only the two homepage source files. Its isolated export excludes all concurrent milestone work and passes clean installation, 33 unit/schema tests, the five disposable HTTP suites, TypeScript/Vite builds and GitHub CI. Staging passed before production. Both versions are active at 100%, all 57 hosted assets match, and existing public content/photos and runtime bindings are preserved. No schema or live user-data mutation. RELEASE.md records versions, evidence and rollback.


### Link-preview acceptance and backlog correction — 26 November 2026

Lance confirmed that shared links render previews in text messages and Twitter. Read-only production checks independently fetched the homepage, /welcome, all six live change URLs and their public-results variants with browser, Twitterbot and facebookexternalhit user agents: 14 page cases × 3 agents = 42 successful metadata/image checks. Every page supplied Open Graph and Twitter titles, descriptions, the exact canonical change/root URL, summary_large_image and a publicly retrievable image of the declared image MIME type. Twitter preview-image paths are allowed in robots.txt; an unknown change returns 404. No JavaScript, sign-in, external posting or data mutation was required for those checks. This verifies server responses; actual text/Twitter rendering is Lance’s reported acceptance.

Removed N26 from the build backlog. It incorrectly treated an optional custom paired-photo crawler image as required unfinished sharing functionality. C25/C52 now record the existing metadata-based previews as complete and accepted. Uploaded-change previews may show only the proposed photo, while the page itself shows both; current artwork is accepted and no new renderer is required. Remaining native image-file sharing/device checks are separate. Evidence: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/account-badge-2026-11-26/link-preview-checks.json`. Documentation only; no application change or deployment.


## Real milestone integration — 26 November 2026

- Automatic unlock: disposable built Worker/D1/R2 and local-email account began with nine qualifying votes. Saving the tenth in the browser showed the celebration after the vote reaction. Approved button copy has no period; it opened `/create` at Photos. Returning/reloading did not replay it; the existing ready-to-post banner remained.
- Automatic completion: an earned 120-vote target stayed quiet at 119. A test-only incoming saved vote triggered the 120 celebration through visible-page polling, without refreshing. See your results retained the actual 120 total and persistent next-change card. Try another change opened Photos with one remaining post and the existing replacement warning. Refresh and a second tab did not replay the event. Request evidence confirms one claim of each milestone; captured browser warnings/errors were empty.
- Completion dialog fits 390×844 with both actions visible. Earlier C58 checks cover desktop, 320×568 internal scrolling, Escape and reduced motion; the same native Dialog and visual component are used in the real app. Physical iPad/Safari was not tested.
- All 33 unit/schema tests, TypeScript/Vite build, preview TypeScript and all six disposable HTTP suites passed. New `tests/milestones-http.mjs` verifies migration preservation, authentication/origin/ownership, ninth/tenth vote, edits/invalid saves, concurrent device claims, dynamic 100/120/200 targets, later visits/shared votes/extensions, new-change eligibility, allowance/reset results and closed-change suppression. Existing upload/framing/context, profile/account/email, participation/closing, feed and hosted privacy tests also pass. CI runs the new suite.
- React review: unconditional hooks, cleaned intervals/focus listeners, one in-flight claim, account-scoped payloads, stable notice dependency and no conditional network fetch in render. Database writes are guarded and authoritative; no new client storage, package or service.
- All browser fixture accounts/counts are disposable. No production test votes/photos, real email or account edits were used. Durable markers mean at-most-once delivery; a lost successful claim response can miss a dialog, while persistent banner/results entry points remain.

Release follow-up: Lance requested removal of the bottom Help someone else decide / Give an opinion section from detailed results. Removed the block from real results and the visual harness, along with its unused CSS. This is included in the milestone release.

Final release checks: the actual detailed results DOM has zero Help someone else decide headings and retains one Try another change action; groups, totals and sharing still render. Final-source CI, staged and production asset/health/privacy/schema/data checks passed; exact versions and test limits are recorded in RELEASE.md.


## Public-results navigation highlight — 26 November 2026

The shared AppHeader now checks `view=results` before marking Give an opinion active. Local browser checks on the actual app with fictional read-only fixture responses passed: public results have no active navigation item; voting has Give an opinion, private results have Your results, and upload has Get opinions. Query parameters before `view=results` behave correctly. At 390×844, the open mobile menu also has no selected item on public results. Desktop visual check and captured console error/warning check passed; viewport reset. All 33 unit/schema checks and TypeScript/Vite build passed. No new tests, dependency, schema or data changes were needed for this header-only fix. Staging/production release evidence is recorded in RELEASE.md.

Production verification: public results have no active main-navigation item; opening the voting view selects Give an opinion and browser Back restores public results with no selection. Captured errors/warnings were empty. Final source CI and staging/production asset, health, data and runtime-setting checks passed; versions and rollback are in RELEASE.md.

## Admin report dashboard — 26 November 2026, local (C62 / N04)

Implemented `/admin` with a Reports section, leaving the dashboard available for later sections. Only the authenticated, verified exact email lancecj@gmail.com is accepted server-side. Reports stay visible everywhere until an explicit administrator removal. Needs review/Resolved queues group reports per change; View change shows paired photos, report reasons/timestamps/reporters, creator contact and action history. Dismiss resolves reports without changing visibility; confirmed Remove hides public access; Restore respects creator closure and feed thresholds. Removed and Resolved counts overlap: they describe visibility and report-handling status respectively.

Verification on the final functional source:

- `npm test`: 33/33 unit and schema checks pass, including local/hosted schema parity.
- `npm run build`: TypeScript and both Vite builds pass. Admin JavaScript/CSS load separately from ordinary voting pages; shared header spacing applies before opening Admin.
- `node tests/admin-http.mjs`: all seven integration groups pass with disposable Worker/D1/R2. Covers migration preservation, exact verified-email enforcement, guest/ordinary/alias/spoofing denial, cross-origin mutation denial, real account-email-change revocation, report intake without any visibility change, private metadata, grouped queue, dismissal/new reports, stale-tab conflicts, manual removal across feed/list/API/page/metadata/uploaded images/votes, owner/admin image access, SQL vote/extension guards, preserved votes/credit/usage, restore/cap/creator-close semantics, pagination, review history and foreign keys.
- Existing six HTTP suites pass: milestones, onboarding, creator context, participation, account and hosted behavior. No production email, vote, report or database write was used.
- Real browser flows pass on the isolated localhost:3442 server: a guest submits the actual flag form; verified email-code admin sign-in; report arrives in queue; inspect photos; cancel/remove/restore; history and Escape; quick dismiss; Resolved archive; empty state; ordinary account denial. No page errors.
- Layouts checked at 1440, 1180, 1100, 1024, 1001, 768, 390 and 320 pixels, including compact navigation, phone report cards/dialog/actions and reduced motion; no horizontal overflow.

Browser record and screenshots: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/admin-reports-2026-11-26/` (`browser-results.json`, `admin-reports-desktop.png`, `admin-review-desktop.png`, `admin-reports-mobile.png`, `admin-review-mobile.png`, `admin-reports-empty-mobile.png`, `admin-access-denied-mobile.png`). Screenshots use fictional disposable cases, not production reports. Pagination fixtures are removed before the browser pass so they do not crowd the 20-item feed response.

Migration 0015 is applied to the existing local database without resetting content; the ordinary localhost:3436 app reports healthy and exposes `/admin`. Generated hosted migration and CI coverage are included. This feature is not committed or deployed.


### Admin dashboard release — 26 November 2026

Source 42f2aa7 is committed/pushed and released through staging to production. All 33 unit/schema checks, builds and seven HTTP suites passed again in clean-install GitHub CI. The isolated export matches 194 committed files; all 59 deployed assets match on both hosts. Migration 0015 preserves existing comparison/report/vote data and photo hashes, with valid foreign keys; runtime settings are unchanged. Both versions are active at 100%; RELEASE.md records identifiers and recovery limits.

Fresh-route admin header checks pass at 1001/1024/1100/1180 px before the Admin bundle loads. Staged and production admin-entry/sign-in/Escape/private-API checks pass at desktop, 390 and 320 px, with homepage regression checks and no page errors. Initial production HTML briefly lagged deployment; reruns passed after propagation. Hosted checks did not send email or alter accounts/reports/votes; full authenticated moderation and real email-code login were tested on disposable Worker/D1 data. This supersedes the local-only release status above.


## Contact postcard — local review, 27 November 2026

Source visual truth: `/Users/lancejones/.codex/generated_images/01a21976-114c-7f10-b763-c4b4d2cb842b/exec-30f9a67b-8aff-4a52-8fb4-e3237d2ddb23.png`. Lance chose concept 2’s postcard layout, the concept 1 personality, “Hi, I’m Lance”, and the existing header/footer without a Back link. The revised reference reflects that combination.

Implementation: http://127.0.0.1:3436/contact. Source and final implementation were opened together in one comparison input. The source is 1374×1145 pixels; `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/desktop-final.jpg` is the same 1374×1145 capture at a 1374×1145 CSS viewport. No density rescaling was required. Blank form, light theme. The implementation’s existing signed-in header includes Admin/account controls; the mock’s simplified header does not. This is an intentional preservation of the working app header, not a fidelity defect.

### Findings and iteration history

- [P2, resolved] The generic `.primary` style overrode the postcard button with blue and 14px text. `.contact-send.primary` now preserves the intended purple and 17px desktop/16px mobile text. Confirmed computed color rgb(117,69,223) and screenshot.
- [P2, resolved] The initial desktop type and postcard width were too small against the source. Increased desktop title, postcard width, letter heading and about copy. The final source/implementation comparison retains the same hierarchy, two-column postcard, generous fields and personal/about sections.
- [P2, resolved] The mobile character rotated the wrong direction. Corrected rotation to put both hands along the upper postcard edge; confirmed at 390 and 320 widths.
- [P2, resolved] At 320px, the orange emphasis strokes overlapped the previous heading line. A narrow breakpoint places them beside “hello.” Final evidence: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/mobile-320-final.jpg`.
- [P2, resolved] At 768px, the green character clipped the viewport’s left edge slightly. Reduced its tablet size and adjusted its offset. Final evidence: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/tablet-768-final.jpg`.

### Required fidelity surfaces

- Fonts/typography: existing locally served Jakarta regular/semibold/extrabold preserves the brand. Display hierarchy, concise labels, name/email input size and body line spacing remain readable. Desktop copy is slightly smaller than the raster mock to align with the working app’s typography; this is accepted, and wraps without truncation at all checked widths.
- Spacing/layout: the split postcard follows the source, with a vertical divider and right-side stamp/address fields. At 700px and below it stacks with a horizontal divider. The green character moves above the card. About sections stack, and the footer remains reachable. No horizontal overflow at 320, 390, 700, 768, 1024, 1374 or 1440px. Native input/send hit areas are at least 49px high. Textarea is resizable.
- Colors/tokens: peach card, warm ivory fields, navy typography, purple button and orange/purple marks retain the mock’s palette. The implementation uses a solid peach surface and simpler elevation instead of a paper texture. This is accepted for the working app; focus rings remain visible and helper copy readable.
- Image quality/assets: generated transparent green character, butterfly stamp, decorative Lance signature and three-ray marks retain the intended subjects and soft 3D treatment. All assets loaded, with clean transparency and no visible placeholder art or halos. The generated signature is a decorative asset, not a claim to reproduce Lance’s actual signature. The smaller About heading omits the mock’s extra emphasis rays to keep that section quieter.
- Copy/content: matches the revised reference, including “Send a little hello.”, “Dear Lance,”, “Your email is just so I can reply.”, “Hi, I’m Lance.” and the OneChange explanation. Success text acknowledges dispatch without promising a reply time. No Back link, mockup labels, implementation details or made-up response-time promise appear in the UI.

The matched full-view captures render form labels, field edges, artwork and about copy clearly enough to judge those regions directly, so no separate cropped comparison was necessary. Additional mobile viewport screenshots check the form and about sections at readable size.

### Behavior and validation

- Required-field and invalid-email browser validation focus the right field.
- A whitespace-only name exercises server validation: error is visible, name/email/message remain, and correction allows a real retry.
- Submission immediately disables the fields/button and says “Sending your note…”. Success receives keyboard focus via `role=status`. “Send another note” clears the message, retains contact details, and focuses the message field.
- Keyboard Tab order moves from message to name/email/send and skips the hidden honeypot. Visible focus ring checked.
- Header logo navigates to the homepage; the homepage footer Contact link returns to the page. Contact title resets on navigation. Direct reload works. Share OneChange opens the existing dialog and Close returns to the page.
- Two real browser submissions delivered to Gmail Inbox. First message ID `1a21e5296ebb2eb8`, final message ID `1a21e566ca030741`. Gmail metadata confirms From `OneChange <hello@onechange.me>`, To `lancecj@gmail.com`, and visitor Reply-To. The first received message also has SPF/DKIM/DMARC pass. Only relevant test messages were inspected.
- Eight focused backend tests cover fixed recipient, Reply-To, escaped HTML/plain text, method/origin/content-type validation, size caps, injection/limits, honeypot, local/hosted binding isolation, provider failure/retry, concurrent per-visitor limits and daily cap.
- `npm test`: 63 passed, zero failed. Final `npm run build` passed, including TypeScript. `git diff --check` passed. React review covered handler-owned mutations, duplicate-submit guard, named component/state, focus and native labels. No new dependencies or schema migration.
- Final browser console checked: no error/warning entries. Existing unrelated billing and uploader work was preserved. No deployment occurred.

Screenshots: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/desktop-1440-final.jpg`, `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/mobile-top.jpg`, `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/mobile-bottom.jpg`, `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/mobile-320-final.jpg`, `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/tablet-700.jpg`, `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/tablet-768-final.jpg`, `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/desktop-1024.jpg`, `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/success-mobile.jpg`. Mobile screenshots use viewport captures; the browser’s full-page capture had blank content below the visible viewport, so it was not used as evidence.

Residual test gaps: no physical-device or alternate browser-engine testing; hosted delivery/release remains a later authorized deployment step. These do not block this local review.

Implementation checklist: layout/copy complete; email delivery verified; responsive/form checks passed; records updated; local review ready.

final result: passed


### Contact introduction refinement — 27 November 2026

Lance’s subsequent direction supersedes the reference’s lower two-column section: remove “A little about OneChange” and center a constrained “Hi, I’m Lance” section with left-aligned copy. Implemented a 540px maximum-width personal introduction centered on the page, retaining its heading and signature. Mobile width remains fluid with 26px outer alignment at 390px.

Compared the prior checked desktop screenshot and the revised screenshot together in one image input. At 1374×1145 the introduction bounds are x=417 through 957, exactly centered, and text-align is left. Header, postcard, fonts, peach/purple palette and artwork remain consistent with the reference. Copy is the existing personal introduction; the product description is removed. No actionable P0/P1/P2 findings. The full captures show the paragraph and signature clearly, so separate crops were unnecessary.

Latest implementation evidence:
- `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/desktop-centered-intro.jpg` — 1374×1145 CSS/pixels, blank form, light theme.
- `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/mobile-centered-intro.jpg` — 390×844 CSS/pixels, scrolled to lower form/intro/footer. No horizontal overflow; centered intro is 338px wide with left-aligned text.

Final build including TypeScript passed after this refinement. Email and form behavior were not changed; the earlier delivery and 63-test evidence still apply. Still local only.

final result: passed


### Contact introduction beside postcard — 27 November 2026

Lance approved option 1: introduce him on the left, place a narrower/taller postcard on the right, and try the green character on the postcard’s right edge. This supersedes the preceding centered-below layout. The brief copy is split into two paragraphs, and the redundant subtitle under “Send a little hello.” is removed. On tablets and phones the DOM/visual order is introduction, then postcard. On phones the character peeks over its upper-right edge.

Source visual target: the accepted postcard artwork and prior `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/desktop-centered-intro.jpg`, modified by Lance’s explicit layout direction above. Compared that prior capture with the new rendered desktop screenshot together in the same input. Both are 1374 CSS/pixel widths; the previous capture is 1145px tall and the new one 1000px tall because the revised page is shorter. No horizontal rescaling; the difference in overall page height is intentional. Blank form, same light theme and signed-in site header.

Current screenshot evidence in `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/`:
- `side-intro-desktop.jpg`: 1374×1000; postcard is approximately 806×469px.
- `side-intro-1024.jpg`: 1024×1000; two-column introduction/card remains legible.
- `side-intro-768.jpg`: 768×1024; introduction precedes the postcard, right-edge character remains fully visible.
- `side-intro-mobile-top.jpg` and `side-intro-mobile-form.jpg`: 390×844; intro/card sequence and the full stacked form.
- `side-intro-320.jpg`: 320×568; narrow heading and personal copy remain readable.

Fidelity review: Jakarta typography, peach/ivory surfaces, purple CTA, butterfly stamp, signature, and existing header/footer remain intact. The narrower postcard keeps its message/address divider and generous textarea. The original transparent character is mirrored with CSS on desktop so its hands grip the right edge; no substitute illustration was created. There is clear separation from the introduction and no image/text overlap. The revised copy is the approved personal introduction, without an extra site-about section. These deliberate layout/content changes supersede the original mock; the visual language is preserved. Full screenshots render the form labels and illustration edges clearly, so no separate crops were needed.

Validation: no horizontal overflow at 320, 390, 768, 1024 or 1374px. Native required validation focuses the message field; Tab reaches name next. No console warnings/errors. `npm run build` including TypeScript and `git diff --check` passed. No new unit tests were needed for this layout-only refinement; submit/backend behavior and earlier real-email evidence are unchanged. No further test mail sent. The viewport was reset and the local page left open for review. No commit, push or deployment.

No actionable P0/P1/P2 findings remain. Physical-device testing remains outside this local browser pass.

final result: passed


### Contact accents and tucked mobile character — 27 November 2026

Lance requested closer orange rays beside “hello”, closer purple rays beside “Lance”, and an upright, forward-facing mobile character centered over the card. He then requested the chin tucked behind the edge while keeping both hands in place. Both accents now use tighter offsets and text-relative sizing. A dedicated transparent mobile source is selected at 700px and below; the desktop right-edge pose remains.

Built-in image_gen produced the forward-facing pose from the existing mascot, then removed the chin crescent between the hands. Final asset: `public/contact/character-mobile.png` (1254×1254); source/prompt and first-pose source are recorded in `asset-provenance/contact-2026-11-27.json`. The card edge was raised 8px and the image offset compensated by 8px, retaining the hands’ page position while aligning the flat chin edge to the card. Face remains above the edge; fingers remain in front.

Evidence in `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/`: `tighter-accents-desktop.jpg` (1374×1000), `tighter-accents-320.jpg` (320×568), and `tucked-character-mobile.jpg` (390×844, scrolled to show head/card). Compared the earlier and current mobile renders together; the explicit new pose/crop direction supersedes the earlier tilted character. No gap below the chin, no lettering overlap, no viewport overflow. Both hands and the existing face identity/material remain clear.

Checked desktop, 390px and 320px layouts; native picture source selected correctly on phones. Build including TypeScript passed after the markup/pose changes; subsequent changes only refined the PNG and its CSS edge alignment. `git diff --check` passed. Submit/backend behavior was not changed, and no further test email was sent. No deployment.

final result: passed


## Contact footer option 2 — 27 November 2026, local only

Source visual: /Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/footer-concepts-2026-11-27/option-2.png (1798 x 875). Lance selected this layout, then requested a faint divider with more whitespace above, smaller regular-weight introductions, smaller matching links and P.S., no underlines/arrow, Invite them, tighter text-to-link spacing, and Know someone with strong opinions? These instructions intentionally supersede the mockup's original type and copy.

Implementation: http://127.0.0.1:3436/contact. Evidence in /Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/footer-build-2026-11-27/: contact-desktop-final.jpg (1534 x 1609, 1 screenshot pixel per CSS pixel), footer-desktop-final.jpg, footer-comparison.jpg and contact-320-final.jpg. The focused comparison normalizes the source footer from 1710 pixels to the actual 1180 CSS-pixel content width. Full contact-page composition and the focused source/implementation comparison were inspected together. The source used homepage context; only its footer was implemented on contact as requested.

Findings and iteration history: contact-desktop.jpg shows the initial heavier type; contact-desktop-refined.jpg shows the quieter revision. The final pass shortened both invitation lines, removed the arrow and underlines, and top-aligned both 44-pixel link targets with zero top margin. No actionable P0/P1/P2 issues remain. Both desktop introductions start at y=866.484375; both links start at y=893.484375. Introductory text and links occupy separate aligned rows.

Fidelity surfaces: Existing Jakarta typography, 18-pixel regular introductions and 18-pixel semibold purple actions on desktop; smaller matching phone type. Layout uses a 76-pixel desktop / 60-pixel phone margin before the divider, two desktop groups and stacked phone groups. Purple and orange match the existing brand, with the deliberately faint neutral dotted rule. The P.S. uses a generated transparent asset, with no footer logo or colored panel. Copy matches the final requested wording and the contact paragraph ending Or just share some love. Heart emoji retained as requested.

Checks: Invite them opens the existing sharing dialog. Escape/Close restores focus, and Tab reaches Contact us. No invitation or email was sent. Console returned no errors. Desktop and 390/320-pixel layouts were inspected; final 320-pixel overflow check passed. Local build passed after implementation and TypeScript passed after link simplification. No new tests for these presentation/copy changes; contact backend unchanged. Temporary viewport reset, contact tab kept open. No commit, push or deployment.

Implementation checklist: selected contact-only footer complete; current copy, responsive layout and aligned desktop rows verified; sharing preserved; local status recorded. Site-wide adoption awaits Lance's decision.

final result: passed


## Shared footer and isolated release checks — 27 November 2026

The approved contact/footer change is isolated on codex/contact-footer-release from remote main 73afda8. Billing, Stripe, credits, upload prototype, analytics configuration, unrelated roadmap notes and migrations 0016/0017 are excluded. The footer is shared across contact, welcome, voting, public results, account, create, private results and admin routes. The old colored footer and homepage-specific margin override were removed.

The isolated dependency installation, 41 unit/schema/contact tests, TypeScript/Vite build and all seven disposable HTTP suites passed. The first concurrent creator-context run hit a local ECONNRESET; the standalone rerun passed. Built-Worker contact checks cover public routing, metadata, method/origin/field rejection and honest unavailable-email status without sending. No schema changes.

Browser evidence: /Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-release-2026-11-27/. Eight routes each have one footer, correct links and no overflow. Responsive checks cover 1440, 1100, 1024, 900, 801, 768, 390 and 320 pixels. Removed a narrow desktop width cap that wrapped the right introduction; final checks show both links at exactly equal y coordinates at every tested desktop width. The 320-pixel homepage screenshot confirms the larger gap before the faint divider. Invite them opens the existing dialog, Contact us navigates correctly, Escape restores focus and no console errors were recorded. Source artwork and wording remain the reviewed contact-page design; shared integration adds no new visual direction. See local-checks.json and local-contact-desktop-final.jpg.

final result: passed

## Contact and shared-footer hosted release — 27 November 2026

Source 38d507e is committed and pushed, then deployed through staging to production. Exact versions, CI and recovery points are recorded in RELEASE.md. All 65 assets match on both hosts, staged/production client manifests match, runtime bindings are preserved and no schema change was made. Existing production comparisons, votes, account/profile and photo hashes are unchanged.

Production browser checks cover the voting footer, Contact us navigation, the contact page at desktop/390/320 px, required-field validation, a real successful submission and success-state focus. The resulting test note was independently found in Lance's Gmail Inbox. Staging contact/homepage footer, sharing dialog, Escape/focus and mobile layout also pass. No captured browser errors, broken images or horizontal overflow. Local coverage includes eight routes and eight viewport widths. Production screenshots: production-contact-desktop.jpg, production-contact-390.jpg, production-contact-success.jpg and production-voting-footer.jpg in outputs/contact-release-2026-11-27/ in the attached chat workspace. Physical-device testing was not performed.

final result: passed

## Footer font reduction — 27 November 2026, local review

Reduced both introduction lines and both links by 1px at each existing breakpoint: 18→17px, 16→15px and 15→14px. Local contact preview at http://127.0.0.1:3439/contact. Browser checks at 1280, 1024, 390 and 320px confirm matching computed sizes and no horizontal overflow; desktop introduction and link rows remain exactly aligned. Desktop and narrow screenshots were visually reviewed. TypeScript/Vite build and diff check pass. No new behavior tests, commit, push or deployment. Temporary viewport override reset; preview left running for review.

### Footer font release verification — 27 November 2026

Released source 2a22ed5 through staging to production, preserving the latest released analytics baseline. All 45 tests, builds, final-source CI and seven HTTP suites pass. Hosted browser checks at 1280/1024/390/320px confirm 17/15/14px footer type, aligned desktop rows, one footer and no overflow. Production homepage sharing, Escape/focus and console checks pass. All 66 assets match in both environments; settings, data, schema and seven production photo hashes are preserved. No migrations or live account/vote/upload/email writes. Exact versions and evidence are in RELEASE.md. Final result: passed.

## 27 November 2026 — Separate AI upload walkthrough (local only)

**Final result: passed.** This is clickable-mockup acceptance, not paid-generation or release acceptance.

Source visual truth: unchanged CreateComparison rendered by the existing fictional-data server at port 3462, captured in `design-references/upload-preview/01-existing-upload.jpg`. Implementation: `http://127.0.0.1:3436/create-preview`, matched capture `02-upload-preview.jpg`. Both are 1280 × 720 pixels at 1280 × 720 CSS viewport, density 1:1, empty Photos/upload state. Reviewed together: header, title, steps, framing controls and photo-panel tops; complete panels were also inspected in the browser. Local toolbar, method selector and example action are intentional additions. Account/navigation is deliberately absent from the isolated mock.

Fidelity: existing Jakarta fonts, 944 px content width, 24 px photo gap, navy text, lavender surfaces, rounded frames, purple controls, butterfly and wordmark are reused. New AI cards follow those tokens. Fixed photos show one fictional person, preserve portrait aspect ratio and are sharp. Copy reflects three alternatives/one refinement, US$4.99 plus tax, separate posting credits and the three-live limit. Existing PhotoEditor, ComparisonPair, PhotoDropZone and Dialog are reused. No focused crops were needed: fonts and controls were readable in matched viewport views and dedicated form/gallery captures.

Evidence in the same folder: `03-ai-request-desktop.jpg` and `06-refinement-desktop.jpg` at 1280 × 720; `04-ai-request-mobile.jpg` and `05-refinement-mobile.jpg` at 390 × 844. Also checked 320 × 568: no horizontal overflow and zero broken images. Viewport and CDP overrides were cleared.

Browser checks passed: manual original/proposed file selection; Square framing and keyboard zoom; AI example; optional reference upload and purpose text; cancel/Escape retaining draft/reference; test purchase then explicit generation; progress; three choices; one refinement; simulated refinement failure/retry without another package; previous alternatives retained; second refinement disabled; selected image into framing; question/context; final photo pair; consent; five-credit package; explicit one-credit publication; three-live cap even with credit; replacement eligibility; simulated completion; reset. Final error/warning log was empty.

Iteration: a fifth card initially wrapped onto a new desktop row. Five desktop columns now retain all choices together (screenshot 06); phones keep two columns. Duplicate accessible image labels were removed, context help was separated from its label, and failed refinement can return to earlier choices. No remaining P0/P1/P2 findings or required P3 work.

TypeScript passes in the canonical repo; staged TypeScript/Vite release build passes. Release inspection confirms no walkthrough entry, text, CSS or exclusive images in dist/client. Hash comparison confirms CreateComparison.tsx and creator.css remain unchanged from task start. The walkthrough has no API/payment/storage/publication calls. No dependency, schema, real account/credit change, commit or deployment. Concurrent contact-page and prior billing work were preserved. Only this task's temporary compiled build was removed after verification when the disk filled.

Limits: fixed copper-hair outputs; reference/request exercise UI only. Page state survives checkout and Back, but refresh resets it. Paid generation, durable jobs/drafts and real checkout/adoption remain separate work. Asset provenance and prompt template: `src/dev-upload/ASSETS.md`.


### Contact introduction beside postcard — 27 November 2026

Lance approved option 1: introduce him on the left, place a narrower/taller postcard on the right, and try the green character on the postcard’s right edge. This supersedes the preceding centered-below layout. The brief copy is split into two paragraphs, and the redundant subtitle under “Send a little hello.” is removed. On tablets and phones the DOM/visual order is introduction, then postcard. On phones the character peeks over its upper-right edge.

Source visual target: the accepted postcard artwork and prior `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/desktop-centered-intro.jpg`, modified by Lance’s explicit layout direction above. Compared that prior capture with the new rendered desktop screenshot together in the same input. Both are 1374 CSS/pixel widths; the previous capture is 1145px tall and the new one 1000px tall because the revised page is shorter. No horizontal rescaling; the difference in overall page height is intentional. Blank form, same light theme and signed-in site header.

Current screenshot evidence in `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/`:
- `side-intro-desktop.jpg`: 1374×1000; postcard is approximately 806×469px.
- `side-intro-1024.jpg`: 1024×1000; two-column introduction/card remains legible.
- `side-intro-768.jpg`: 768×1024; introduction precedes the postcard, right-edge character remains fully visible.
- `side-intro-mobile-top.jpg` and `side-intro-mobile-form.jpg`: 390×844; intro/card sequence and the full stacked form.
- `side-intro-320.jpg`: 320×568; narrow heading and personal copy remain readable.

Fidelity review: Jakarta typography, peach/ivory surfaces, purple CTA, butterfly stamp, signature, and existing header/footer remain intact. The narrower postcard keeps its message/address divider and generous textarea. The original transparent character is mirrored with CSS on desktop so its hands grip the right edge; no substitute illustration was created. There is clear separation from the introduction and no image/text overlap. The revised copy is the approved personal introduction, without an extra site-about section. These deliberate layout/content changes supersede the original mock; the visual language is preserved. Full screenshots render the form labels and illustration edges clearly, so no separate crops were needed.

Validation: no horizontal overflow at 320, 390, 768, 1024 or 1374px. Native required validation focuses the message field; Tab reaches name next. No console warnings/errors. `npm run build` including TypeScript and `git diff --check` passed. No new unit tests were needed for this layout-only refinement; submit/backend behavior and earlier real-email evidence are unchanged. No further test mail sent. The viewport was reset and the local page left open for review. No commit, push or deployment.

No actionable P0/P1/P2 findings remain. Physical-device testing remains outside this local browser pass.

final result: passed


### Contact accents and tucked mobile character — 27 November 2026

Lance requested closer orange rays beside “hello”, closer purple rays beside “Lance”, and an upright, forward-facing mobile character centered over the card. He then requested the chin tucked behind the edge while keeping both hands in place. Both accents now use tighter offsets and text-relative sizing. A dedicated transparent mobile source is selected at 700px and below; the desktop right-edge pose remains.

Built-in image_gen produced the forward-facing pose from the existing mascot, then removed the chin crescent between the hands. Final asset: `public/contact/character-mobile.png` (1254×1254); source/prompt and first-pose source are recorded in `asset-provenance/contact-2026-11-27.json`. The card edge was raised 8px and the image offset compensated by 8px, retaining the hands’ page position while aligning the flat chin edge to the card. Face remains above the edge; fingers remain in front.

Evidence in `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/contact-build-2026-11-27/`: `tighter-accents-desktop.jpg` (1374×1000), `tighter-accents-320.jpg` (320×568), and `tucked-character-mobile.jpg` (390×844, scrolled to show head/card). Compared the earlier and current mobile renders together; the explicit new pose/crop direction supersedes the earlier tilted character. No gap below the chin, no lettering overlap, no viewport overflow. Both hands and the existing face identity/material remain clear.

Checked desktop, 390px and 320px layouts; native picture source selected correctly on phones. Build including TypeScript passed after the markup/pose changes; subsequent changes only refined the PNG and its CSS edge alignment. `git diff --check` passed. Submit/backend behavior was not changed, and no further test email was sent. No deployment.

final result: passed

## 27 November 2026 — AI upload UX review revision (local only)

Implemented Lance’s authorized review in `AI-GENERATION-UX-REVIEW-2026-11-27.md` and restored the ChatGPT helper under Upload a photo. Source changes are confined to `src/dev-upload/UploadPreview.tsx` and its CSS; README/SPEC describe the local behavior. The production uploader and billing/account services were not modified by this revision.

Browser checks at `http://127.0.0.1:3436/create-preview`:

- Manual helper expands and copies the existing prompt. A native paste into the local request field reproduced its text; the test request was reset afterward.
- Suggestion chips preserve custom text, presenting an explicit replacement choice. Cancelling checkout preserves the request and original.
- Pending payment blocks duplicate purchase/generation. Confirming it delivers one package, updates the announcement to confirmed, focuses Paid and ready, and requires an explicit generation action. Existing-package state shows availability without a second price.
- Monthly allowance exhausted at zero live changes shows the one-credit requirement and five-credit price before the AI purchase. Three live changes block publication even with credits; replacement makes room. Daily limit blocks publication and displays its reset time. The completed publication path explicitly remains simulated.
- Initial total failure and a two-of-three partial failure recover without another package. Existing images/selection survive the missing-output retry. Edit opening focuses its field; cancel returns focus to the trigger. Failed edit preserves its text and entitlement; retry delivers the edit, focuses the result heading and shows Included edit used. Expanded/collapsed edit semantics are reflected in the accessibility tree.
- Corrective image retry is separate from the preference edit. The retry review explicitly labels its fixed-image simulation. Earlier choices and the chosen pair remain accessible.
- Desktop and 390/320 CSS-pixel phone checks cover the offer, checkout dialog, gallery, edit form/result and pair review. The 320-pixel document has no horizontal overflow in checked offer and edited-result states. The paired photos remain side by side, with clear selected text/checkmarks and one primary action. Native 200% browser zoom could not be established in the in-app browser (zoom shortcuts did not change the reported viewport/scale); this is not claimed as verified. Temporary viewport overrides were reset.
- No browser console errors observed during the checked flow. TypeScript and staged release build pass. Release assets exclude the preview entry, its CSS/text and its exclusive copper-hair images. Hash checks preserve the working uploader/shared creator CSS from task start. No dependency, external resource, real payment/generation/publication, commit or deployment.

Screenshots: [compact mobile pair](design-references/upload-preview/review-2026-11-27/pair-mobile.jpg), [restored ChatGPT helper](design-references/upload-preview/review-2026-11-27/chatgpt-helper.jpg). Fixed examples remain layout assets; this is mockup acceptance, not real model, Stripe-return or durable-draft acceptance.

## 27 November 2026 — Real local AI journey and three directed edits

Scope: `/create-preview` only, Stripe sandbox, real OpenAI calls within the authorized US$10 initial test budget. The existing `/create` and hosted site remain unchanged. Server credentials stay in ignored mode-600 `.dev.vars`; no credential values are recorded here. No hosted resources, migration or deployment.

Implemented one generated image plus up to three edits from any saved version. Updated the Stripe sandbox AI product description in place; its name and US$4.99 exclusive-tax price remain unchanged. Updated the offer, payment/ready, progress, gallery, edit allowance, quality recovery, account and product-spec copy. The historical three-alternative packages retain their original format and outputs.

Browser verification used a newly created local-only QA account and the existing fictional Jules image. The original was also uploaded through the native file chooser during the first real integration run. Both AI and five-posting-credit checkout redirects were completed with Stripe test card 4242; each charged a simulated US$5.59 including US$0.60 tax. Draft photos, request and current step survived the return. The QA account alone received the local participation-unlock flag to test publication; no fabricated votes or existing-user changes were made. One Free AI change and one manual change using a posting credit were published locally and their real photo pairs/results opened; four posting credits remained. Prior isolated refund verification is recorded above.

Revised package draft `93a37039-4206-447b-8747-dd2fc5a27730`: generated copper hair, made it more muted in Edit 1, darkened Edit 1 in Edit 2, then selected the first version and made it lighter/golden in Edit 3. Database parent IDs independently confirm that chain and branch. All four returned real WebP images and stayed selectable; the used-up state correctly removed another-edit controls. Selected Edit 2, let autosave finish, reloaded and observed Edit 2 still selected. Accepted that version and continued through question and final preview without publishing this third test draft. Returned to the gallery for Lance's review.

Generation showed animated activity and elapsed time. Desktop screenshots showed equal 460 px photo columns and top-aligned labels; accepted-pair sizing matched. At 390 px, photos stayed side by side, history used two columns, every image loaded and document scrollWidth equalled the viewport. Browser console had no errors. Temporary viewport overrides were cleared; the local gallery was left open.

The revised four calls took 25, 28, 27 and 25 seconds and cost US$0.260231 from API usage. Together with the earlier four-image integration run, all eight jobs completed for US$0.496770; no failed or reserved jobs remained. No reference image was sent in the real paid test. Reference transport/input order and failure/retry cases are verified with the mocked-provider HTTP suite, not claimed as real-model quality evidence.

Validation: 64 unit/schema checks; TypeScript/Vite production build; full generation, credit/refund and account HTTP suites. Generation tests cover local gate, authentication/owner isolation, original/reference uploads, paid reservation, immutable input snapshots, failed-output retry, request idempotency, sequential/branched source bytes, three-edit cap, corrective retry/manual-review persistence, private images, publication/resume and budget enforcement. These automated suites call no external image API. A final copy-only grammar adjustment was followed by another build.

Known boundaries: manual quality requests are stored for operator review, with no support notification or automatic refund; no physical-device test; broader own-photo/reference quality and cost review remains before launch. The separate local UI and backend gates remain deliberate barriers to accidental production activation.

final result: passed for local review


### 27 November 2026 — Original-photo edit source, local only

The AI review return action now reads **Back to editing**. The edit form uses a **Start from** selector with a source thumbnail: Original photo or any delivered version. The original option uses the same package and intended change, consumes one remaining edit on successful delivery, and preserves previous results. Legacy packages retain their original rules.

Verified the current saved draft in the in-app browser at its existing desktop size: return to editing, open the form, switch between Original photo and First version, confirm the matching thumbnail, cancel, and Continue back to the same review. Three edits remained throughout; no provider request was made. Photo URLs were unchanged immediately after the UI update. Local database fingerprints before/after migration and browser checks matched for package, output, job, purchase and draft photo records. Migration 0021 only replaces the output-source guard; no stored rows are changed.

Validation: TypeScript/Vite build, 13 credit/refund tests, isolated generation HTTP suite, migration-copy equality and diff whitespace checks passed. Mocked HTTP coverage includes original edits with/without reference, frozen change prompt, source/account isolation, a failed original attempt and successful retry, duplicate/source-changed requests, editing that new result, branching from an earlier result, three-edit cap, preserved original/results, publication and budget limits. No real API charges, hosted migrations or deployment.


### Direct edit actions — local flow cleanup

Supersedes the earlier Start from selector: **Start from original** is directly beneath the original photo; **Edit this version** is directly beneath the displayed generated photo. Each opens the existing adjustment form with a fixed source thumbnail/label. The dropdown and duplicate edit action are removed. Continue and Back to editing retain their existing forward/return behavior.

Verified in the active desktop draft: both actions open the correct source image, no source selector remains, Cancel restores focus to the clicked action, and both photos and all three remaining edits stay intact. The existing open form and its empty text survived the hot update. Left the gallery showing both direct actions for testing. TypeScript/Vite build and diff whitespace checks passed. No backend, billing, migration, generation or deployment changes.


### 28 November 2026 — Choosing and framing stay in Photos, local only

Removed the intermediate accepted-pair screen from `/create-preview`. Photos now keeps version selection, direct edit actions and inline framing together; **Next: Your question** opens step 2 directly. The progress line reports the dynamic image count and edits remaining, and the original-photo action reads **Start again from original**. Question and final Preview return directly to Photos. Per-version framing is saved in the existing draft JSON, with a fallback for previously saved selected-image crops.

Browser verification covered the active one-image draft with three edits remaining and a saved four-image test draft with zero edits remaining. Confirmed direct Photos-to-Question navigation, Question-to-Photos and Preview-to-Photos returns, version switching, and per-version framing retention after switching and reloading. Temporary framing adjustments were restored to their original values. The user's current draft was left open in Photos with its same images, centered framing and three remaining edits. Local database fingerprints for saved photo references, packages, outputs, jobs and purchases matched before and after all checks.

Validation: TypeScript/Vite build and diff whitespace checks passed. No new generation, payment, publication, migration or deployment was performed. This check used the existing desktop viewport; it does not claim a new mobile or physical-device test.


### 28 November 2026 — Homepage results previews, local only

Extended the selected hero card with a small See results action. The existing Dialog presents What 100 opinions can look like, the selected question and a tiny photo pair above the shared five-reaction Distribution chart. All five examples use different fixed counts totalling 100, ranging from strong support through mixed opinions to a toss-up. These presentation values never enter vote APIs or stored comparison data.

In-app browser verification opened all five examples, checked the matching question and loaded thumbnails, and verified every displayed count/percentage and 100-vote total. Close, Back to the photos and Escape preserve the selected pair and return focus to See results. Network inspection across the five previews recorded no write requests. No console errors were observed. At 390x844, all five rows and the return action fit within the modal; at 320x568 the modal scrolls vertically, with no horizontal overflow and an operable return action. Temporary viewport overrides were reset and the copper-hair preview was left open for review. No physical-device test is claimed.

TypeScript/Vite production build and diff whitespace checks passed. Changes are limited to Homepage.tsx, homepage.css and this task's SPEC/QA additions. Existing premium AI/Stripe source and local work were checked against the pre-task file hashes and preserved. No votes, database writes, generation, payments, commit, push or deployment were performed.


### 28 November 2026 — Homepage results previews released

Source 5198666 passed all 65 isolated-release tests, both environment builds and exact-source GitHub CI with nine disposable HTTP suites. Both hosts serve all 62 assets byte-for-byte. All five live previews match the approved questions, thumbnails, reaction counts and percentages. Close/return/Escape restore trigger focus; production 390px layout fits without overflow and no console errors were captured. Runtime settings, migration ledgers, existing change data and real votes are preserved. Static preview values never enter the database. No migration or hosted account/vote/upload/email write occurred. Premium AI/Stripe work remains excluded and unchanged. Exact versions and rollback are in RELEASE.md. Final result: passed.


### 28 November 2026 — Five response labels, local review

Applied Lance's exact wording in the existing shared list: Don't do it! / Hmm, not quite / Maybe, maybe not / Sure, looks good / Go for it! The -2 through +2 ordering, characters, colours, counts and voting behaviour are unchanged. Voting controls, inline/public/private results, account response breakdowns, homepage result previews and generated results-sharing cards consume that list. The wide homepage Open Graph/Twitter image was regenerated with Sure, looks good; its pill was widened to fit, and both image alternative-text tags were updated. The square general-site card has no response labels and is unchanged.

Browser verification covered Tina's voting page at desktop and 390px, all five homepage result previews, and the homepage modal at 320px. All five exact labels remain readable without horizontal overflow; all five illustrative distributions retain their previous counts. Inspected the rendered downloadable 1200x1500 result card and the 1200x630 social image; no clipped/overlapping label text. Both Open Graph and Twitter image alternatives contain Sure, looks good. No captured console errors. Phone overrides were cleared; an old tab whose width persisted was replaced with the same route at normal desktop size. The voting page, beard-removal homepage results and social image are left open locally for review.

TypeScript/Vite build, two existing results tests and diff whitespace checks pass. The retired response text is absent from active application/rendering sources. The pre-task 267-file hash snapshot confirms only the intended response, social-image and documentation files changed; the pre-existing premium Library fields and all other comparison.ts code are byte-identical after excluding the one response-label line. No votes, seed baselines, accounts or billing/generation data were changed. No commit, push or deployment. Final result: passed for local review.


### 28 November 2026 — Response labels and starter counts released

Application source 062239b passed all 65 isolated-release tests, both builds and exact-source CI including nine disposable HTTP suites. All 62 assets matched on both hosts. Live homepage/voting labels, social metadata, keyboard close/focus restoration and the production 390px voting layout passed without console errors. Runtime settings, schema and existing content were preserved; premium AI/Stripe work remains excluded.

After production confirmation, the authorized baseline-only operation gave 110 seeds 10–20 illustrative counts each (1,642 total), first in staging and then production. All public counts matched the inventory. Atomic guard tests covered conflicts, missing targets, repeats and Tina preservation. Database snapshots verified no other comparison fields, real votes, participation, account/email counts or migrations changed. Tina remains first in the anonymous production feed; all seeds remain eligible. The production beard-removal results page visibly displayed 10 votes with counts [5,3,1,1,0] and the five new labels, with no console errors. No vote was cast during browser verification. Private provenance and removal records are retained; no public notice UI was added. Final result: passed.


### 28 November 2026 — Production first-use and authentication audit

Tested the actual production UI in the in-app browser and a fresh Chrome Incognito session, using Lance-authorized Gmail/Toyo inboxes. The new Toyo account completed guest-first voting, real code sign-in, exactly-once first-opinion credit, three-profile-question timing, ten distinct saved opinions and unlocked /create access. Nine-vote reload/lock checks passed. Gmail magic-link authentication, sign-out, consumed-link recovery via an emailed code, reload and duplicate-credit protection passed. Direct SMS/social-style URLs and signed-out public results worked; no external text/social message was sent. Narrow-screen results and navigation/sign-in fit without horizontal overflow (355 CSS-pixel observed width). Normal Chrome site data remained intact; the rejected reset was replaced by Incognito testing.

Open findings: (1) production PUBLISH_EMAILS is empty, so publishing and the unlock celebration remain gated despite the usable-looking upload form; verified live settings plus released handler, no actual publish attempted. (2) Meet OneChange → homepage loses a shared comparison's return destination when its URL has extra query parameters; plain-path control passed. No implementation, configuration change or deployment was authorized by this testing request.

Before/after D1 snapshots confirm all 111 comparison rows, 1,642 baseline counts, original Gmail profile/entitlements, migration ledger and zero completion emails are preserved. The new Toyo account retains ten test votes, Gmail one; exact rows and final receipt are in ignored private/production-first-use-20261128/. No photo upload, new comparison, payment or generation occurred. Application and premium source bytes remain unchanged. Temporary auth files removed and viewport reset. Full report/screenshots: /Users/lancejones/Documents/ChatGPT/One Change Comparison App/artifacts/production-first-use-20261128/REPORT.md. Final result: core onboarding passed; two follow-ups remain before creator launch.


### 28 November 2026 — Shared-link homepage return fix, local verification

Fixed production audit finding #2 locally. The homepage previously accepted only a bare comparison path or an exact ?view=results suffix, so SMS/social tracking parameters discarded the original destination. The existing onboarding helper now validates the comparison path separately, preserves the results view regardless of parameter order, and removes unrelated query parameters from the return destination. External URLs and non-comparison routes remain rejected.

All 91 tests and the TypeScript/Vite build pass, including three new regression tests covering plain/tracked comparison links, tracked results links, and invalid return targets. In fresh Chrome Incognito visits, verified tracked comparison → Meet OneChange → hero Back to this change returns to the same local Tina comparison; tracked public results → Meet OneChange → lower Back to this change returns to that comparison's results. A plain-link control still returns correctly. The exact production audit return URL also now renders the return CTA and navigates to its original comparison ID; that seed is absent from the local database, so its photo/content check used the locally available Tina fixture. No browser console errors were captured for the Incognito checks. No votes were cast.

Pre-change file hashes verify the premium AI/Stripe sources are unchanged, including the two existing App.tsx exports. No posting setting, account, database or deployment was changed. Not committed, pushed or deployed. Final result: passed locally, awaiting release.


### 28 November 2026 — Shared-link homepage return fix

The homepage rejected shared change URLs with SMS/social tracking parameters and sent visitors to the general feed. It now validates the comparison path separately, preserves the requested results view, and discards unrelated query parameters from the return destination. External URLs and unrelated routes remain rejected.

Local fresh Chrome Incognito checks passed tracked comparison → Meet OneChange → hero return button, tracked results → Meet OneChange → lower return button, and the plain comparison control. The requested comparison/results destination was retained with no captured console errors or votes cast. Three regression tests cover these paths and invalid destinations. Lance authorized committing, pushing and deploying only this fix; premium AI/Stripe work, publication settings and stored data are excluded. All 68 isolated-release tests, both environment builds and exact-source GitHub CI passed, including nine disposable HTTP suites. Staging and production serve all 62 assets byte-for-byte. Runtime settings, migration ledgers and public comparison records/counts match their pre-release snapshots. No hosted migration or data write was performed.


Production fresh Chrome Incognito verification passed the original SMS/UTM link → Meet OneChange → hero Back to this change, returning to the beard-removal comparison rather than Tina/the general feed. A second fresh Incognito session passed the social-tracked public-results link → Meet OneChange → lower return button, preserving ?view=results with loaded original/proposed photos and the same results. A plain comparison return control also passed. No captured console errors or hosted vote/account/email/upload submissions. Test sessions were closed, preserving the user's normal browser sessions. Source 6078bdf is active at 100% in both environments. Final result: passed in production.


### 28 November 2026 — Homepage question wrapping


Moved the right-margin reset from the 700px breakpoint to the existing 1100px badge-clearance breakpoint. At the reported 1086px viewport, the heading now has 433px instead of 313px; Mike's full question fits on one centred line. Added text-wrap: balance so the longer Dalia question and other wrapped headings form balanced lines rather than leaving a final word alone. Desktop badge clearance above 1100px is preserved.

Exercised all five actual example controls at 1440, 1101, 1100, 1086, 1001, 1000, 850, 701, 700, 390 and 320 CSS pixels: 55 final cases, all at the requested width. No horizontal page overflow, heading overflow, badge/heading overlap or unloaded pair images; no captured console errors. Desktop Mike/Dalia and phone Dalia screenshots were visually inspected. The temporary viewport override was reset, and the local homepage was left open with Mike selected. Evidence is in the chat workspace's artifacts/homepage-question-wrap-20261128/ (viewport-checks.json and three JPEGs).

TypeScript/Vite build and diff whitespace check pass. File hashes confirm the only changed canonical files are src/homepage.css, SPEC.md and design-qa.md; pre-existing AI/Stripe work and Cloudflare files remain unchanged. The separate human-voting worktree and its browser tabs were not modified. Lance approved the result and authorized an isolated commit, push and deployment. No database changes are required. Final result: passed locally; hosted checks are recorded in RELEASE.md.


Production verification: all five questions passed at 1440, 1101, 1100, 1086, 700, 390 and 320 CSS pixels (35 cases), with loaded images, no page/heading overflow, no badge overlap and no captured console errors. The reported 1086px Mike heading fits on one line using 433px. Temporary viewport sizing was reset. All 71 unit/configuration checks, both builds and exact-source CI including ten disposable HTTP suites passed. Both environments serve all 62 assets byte-for-byte; runtime settings, migration ledgers and public comparison records are preserved. Source 97dda77 is live at 100%. No hosted data write. During the release, the existing local preview returned Cannot GET /index.html and Parent environment not initialized; restarting its Vite process restored both in-app tabs without changing source. Final result: passed in production.


### 29 November 2026 — US$3.99 AI package with one optional edit, local and sandbox

Updated the upload offer, checkout confirmation, account offer, edit counter, server/database limit and product documentation to one initial image plus one optional edit. Either the original or generated image can supply that edit. Saved results remain selectable; there is no grandfathered three-edit allowance. Posting stays five credits for US$4.99 plus tax. The preview-page credit-note layout is unchanged for Lance’s next review.

Stripe sandbox product prod_VhsOdVYad9FEV4 now uses price_1UhAkjGdTbJ9pstPb2CTdr0X (USD 399, one-time, tax exclusive), with an updated description. The superseded AI price is inactive. Actual checkout visibly showed US$3.99 + US$0.48 tax, completed with Stripe’s test card, returned to the local account and delivered one AI package. The unused-package refund displayed US$3.99 before tax / US$4.47 total, succeeded in the UI and Stripe, and restored zero AI packages with the previous four posting credits intact. Test order e739619f-e76b-4f04-9d29-5214f1e59f1d records the observed transaction. No real payment was made.

All 95 unit/schema tests, TypeScript/Vite build, generation HTTP and credit HTTP checks pass. Generation uses a mocked provider in these checks: one edit from either source, failure/retry and idempotency work; a second edit is rejected before provider invocation. Refund tests cover actual subtotals, proportional tax and historical test receipts. The React review found no new hooks, effects, dependencies or layout changes in the two edited components.

Migration 0024 was applied locally. The migration command also applied the already-pending 0023 seed-provenance schema (columns and an index only); no seed data was imported. Existing purchase, package, output, job, draft and comparison rows were compared against a pre-change SQLite backup and preserved. Tina’s preview remains open with both photos loaded at the same 428 × 572.65625 desktop dimensions. No real OpenAI calls, production migration, commit, push or deployment. Final result: passed locally and in Stripe sandbox.


### 29 November 2026 — One live change, free replacement and preview cleanup (local)

Lance dropped N27 paid multiple-live changes and selected replacement whenever needed, without the monthly posting quota. Both local upload paths now allow one live change, with an early notice above Photos explaining that a replacement closes voting and keeps results. Preview names the existing change and requires Close that change and post this one; the action becomes Close & post my change. A creator with no live change gets Post my change with no replacement box. The existing three-publications-per-rolling-24-hours safeguard and ten-opinion unlock remain. No capacity counter, replacement dropdown, posting-credit offer/balance/spend note or paid-post button remains. The original-is-me/public-sharing checkbox, state, submission field and server requirement are removed. Historical purchase/refund records remain available.

Preview now shares the public lavender quoted-context treatment and Original photo label. Browser checks used an isolated loopback fixture serving the actual source UI and approved Maya assets: first post, early live-change notice, unchecked/checked final confirmation and successful replacement. The submitted body contained only the expected replacement ID. Desktop and 390px phone layouts have loaded photos and no horizontal overflow; the quoted context has a 24px gap before the image labels. The no-live preview has no checkbox or credit copy and an enabled Post my change action. The viewport was reset, the disposable tab/server closed, and Lance’s separate empty fresh draft remained open on port 3436 without test content being written into it.

Migration 0025 was applied only to local D1 after checking there were no duplicate live owners, with backup .wrangler/reset-backups/before-single-live.sqlite. Existing users, sessions, comparisons, votes, purchases/refunds, packages, outputs and jobs match the pre-migration snapshot; foreign-key checks pass. The unique index and atomic publication trigger enforce one live change, a valid owned replacement and the rolling-day safeguard. No existing change is automatically retired by migration. Databases with conflicting multiple-live owners require review before migration.

Stripe sandbox Extra changes product prod_VhsOp5qAdKymC1 and price price_1UgSe1GdTbJ9pstPWhfeBZ6E are both verified inactive. New posting checkout requests return 410 before writing an order or calling Stripe. The AI product and US$3.99 default price remain active and unchanged. Historical receipts still reconcile and support unused-value tax-inclusive refunds.

Verification: 96 unit/schema tests; TypeScript/Vite build; isolated credits/publication, generation, creator-context, participation and milestone HTTP suites; diff whitespace check. Coverage includes missing/stale/foreign replacements, failed insertion rollback, concurrent retries, preserved results/images, more than two posts in a month, the fourth post blocked within 24 hours, no photo-consent requirement and old credits unable to bypass the one-live rule. HTTP suites use disposable data and mocked Stripe/OpenAI. The React review confirms derived current-change state, labelled native confirmation controls, preserved draft/photo state, and no new dependency or component architecture. SPEC.md, README.md and BILLING.md record the current rule and distinguish historical paid-posting evidence.

No real generation or new sandbox purchase was made during this cleanup. No hosted migration, live billing change, commit, push or deployment. Final result: passed locally and Stripe sandbox posting offer retired.


Follow-up label alignment: Original photo now also labels the initial upload frame on both local upload paths, the AI example, framing controls and generated comparison share cards. Drag/drop hints, validation and accessible names use the same label without repeating “photo.” Start again from original photo makes the edit source explicit. The manual uploader uses the approved ChatGPT-helper title and Start with your photo. Quality reporting no longer assumes the person pictured is the uploader; the image-ready announcement no longer promises another edit after the included edit is spent. The refund cancel action says Cancel refund. These are copy-only changes; draft IDs, photos, framing, package use and posting behavior are unchanged.


### 29 November 2026 — Proposed-change choices inside the empty panel (local)

Moved Create with AI and Upload an edited photo into the empty Proposed change panel of `/create-preview`. Removed its duplicate Choose photo action and the separate method switches. The existing ChatGPT helper and copyable prompt now expand directly below the upload choice inside the panel. The original-photo uploader is unchanged. The AI form retains its package/checkout behavior and gains Other options to return without clearing draft input; pending payment disables that return. Header rows align the original frame and AI card without an artificial top margin. Method transitions move keyboard focus to the AI heading or back to Create with AI.

Browser verification on the existing fresh draft: both empty desktop panels are 460 by 613.33px with identical top positions; AI card and original frame top positions also match. Create with AI opens the intended form, Other options returns, and the draft URL is unchanged. Upload an edited photo opens a single-file chooser; Escape cancels it without selecting/uploading a file. Both options remain usable afterward. The ChatGPT disclosure exposes the complete original copyable prompt. At 390px the chooser is compact (262.5px collapsed), grows for the expanded helper (592.28px) and has no horizontal overflow. Focus and accessible button labels are correct. Viewport override was reset and the user’s fresh chooser left open. No photos were added, no payment initiated, no generation called.

TypeScript/Vite build and diff whitespace check pass. This change touches only the separate local uploader, its stylesheet and product documentation. No new dependency, migration, persisted state shape, API or generation/billing behavior. Production and `/create` are unchanged by this follow-up.


### 29 November 2026 — Disabled-button cursor correction (local)

Lance reported a spinner cursor over the disabled Photos CTA. Browser computed style confirmed `cursor: wait` on Next: Your question while the photos were empty. The cause was the shared button:disabled rule; reactions.css independently applied the same waiting cursor to voting buttons. Changed the shared default to not-allowed and removed the voting override. Disabled generation-version choices and zoom-limit buttons also use not-allowed. Existing non-action displays (already-selected reaction and Upgraded badge) retain their default cursor. Loading/saving copy and progress indicators are unchanged; no new loading behavior or state was added.

Browser verification on the same open draft: Next: Your question remains disabled and now computes not-allowed; enabled Create with AI computes pointer. No draft/navigation changes were made. A source-wide cursor scan found no remaining wait/progress cursor rules. TypeScript/Vite build and diff whitespace check pass. Local source only; no production deployment.


### 29 November 2026 — Photo loading feedback and removal (local)

The separate preview uploader now shows Preparing photo, Saving photo and Removing photo states in the affected frame with an indeterminate progress indicator. Loaded original/proposed photos use Remove photo before generation starts. Removal returns the corresponding frame to its empty state, preserves the other photo and saves the cleared reference; an error leaves the photo available. The existing owned-draft photo route requires an explicit remove flag for original/proposed clearing, retaining the started-package lock. Stored media objects are not purged.

TypeScript/Vite build and the generation HTTP suite pass. New HTTP coverage exercises accidental empty uploads, owner isolation, removal of either photo, persisted empty state, missing-image responses, repeated removal, reupload and rejection after generation starts. No external API calls were made by these tests.

A disposable browser fixture deliberately delayed saving to verify visible Saving photo feedback and disabled controls throughout the request. The photo became usable after completion. Removing the proposed photo restored both creation choices while preserving the original; that state survived reload. Removing the original then left both frames empty. The fixture server and temporary tab were closed.

At Lance's request, both Tina photos were removed through the real local uploader's new controls in his current unstarted draft. Reload confirmed both empty frames, the proposed-photo choices and disabled Next button. That draft remains open for a fresh upload test. Desktop originals, archived test records and production were untouched. No payment, generation, migration or deployment occurred in this pass.


### 29 November 2026 — Preserve square framing when opening AI (local)

The AI form used a hard-coded portrait image and ignored the saved crop when showing the original. The saved ratio itself was not changed. Its original-photo preview now uses the existing cropStyle helper and selected ratio, including the compact phone thumbnail. The empty desktop upload area also follows the selected ratio. No draft schema, image generation, billing or source-photo changes.

Verified in a disposable browser fixture with off-center framing and 122% zoom: Square remains 460 by 460px across Upload → Create with AI; Portrait remains 460 by 613.33px. Each transition preserves identical crop styles, and Other options retains the selected shape and zoom. At a 390px viewport, the AI thumbnail is 84 by 84px for Square and 84 by 112px for Portrait, with the same saved crop. The viewport was reset, temporary tab and fixture server closed, and the user's existing draft left in place without navigation or photo changes. TypeScript/Vite build and diff whitespace checks pass. No external API calls or deployment.


### 29 November 2026 — Source-specific optional-edit copy (local)

Starting again from the original now asks What would you like to try this time?, with Describe your change again, with any new details. as its placeholder, Original photo beside the thumbnail, and Create a new version. Its cancel/retry/progress copy also describes a new version. Editing the generated result labels the thumbnail Proposed change, asks What would you like to adjust in this version?, and retains Create my edit. The remaining-edit and earlier-results note is unchanged. Source selection, requests, package usage and saved photos are unchanged.

Both panel branches and their placeholders were checked through the actual UI in a disposable local fixture without submitting generation. The user's current draft visibly retains one created image and one remaining edit; its open proposed-change panel picked up the new wording without navigation, reset or input changes. TypeScript/Vite build and diff whitespace checks pass. No provider calls, payment or deployment occurred.


### 29 November 2026 — Remaining-image wording (local)

The shared Photos progress line now says 1 image created · 1 more included, accurately covering both starting again from the original and adjusting the proposed change. Once the allowance is used, only the created-image count is shown. The shared action-panel note now says Creates your last included image. Earlier versions remain available. This changes copy only, with identical source selection and allowance rules.

Observed the new progress and note on the user's actual open original-photo panel without refreshing or changing its photos, input or progress. Both paths share the same progress and allowance note. The exhausted-count branch was source-reviewed; no image was generated to exercise it. TypeScript and diff whitespace checks pass. No provider call, payment or deployment.


### 29 November 2026 — Simplified post confirmation (local)

Removed Continue editing / Choose another saved version from the posted confirmation and removed its unused UI handler. At Lance's follow-up request, also removed See my results from that screen. View my change is the remaining next-step action. The collapsed gallery still permits viewing saved generated images without restarting the creator flow; ordinary account/history results access remains. The existing server resume endpoint and saved records are unchanged.

A disposable posted-state browser fixture confirms the posted photo pair and View my change link, with no results shortcut or return-to-editing action. TypeScript and diff whitespace checks pass. The user's current resumed draft was left on its existing page with both generated versions, selection and live post preserved. No publication, generation, payment or deployment occurred.


### 29 November 2026 — Generated-photo action area (local)

Grouped the existing progress count, View larger and Adjust framing into a softly tinted rounded action panel, with the blue Next: Your question action on the right. The photo tools are small outlined buttons with labelled decorative icons. Something wrong with an image? is a muted secondary action below, aligned right on desktop and centered on phones. Removed the old top rule and the local-testing divider below this section. On narrow screens, the photo tools remain paired and Next fills the panel width. Existing copy, image allowance and all action handlers are retained.

Browser review covered the one-created-image state on desktop and at 390px, including the open edit panel without horizontal overflow. View larger opens and closes the zoom viewer; Adjust framing toggles the crop controls and Done framing; the quality-help dialog opens and closes; Next reaches Question. No generation or quality retry was submitted. The real saved Tina draft was reopened at Photos with both versions, Edit 1 selected and its existing two-image count; its new action area is visible for Lance to review. The posted change is preserved. Temporary QA tab/server were closed and viewport reset.

TypeScript/Vite build and diff whitespace checks pass. Changes are confined to the local preview component, its scoped styles and documentation. No dependency, API, generation, billing, database migration or deployment changes.


### 29 November 2026 — Approved AI purchase copy across four states (local)

Applied Lance's reviewed copy to the method chooser, pre-payment offer, checkout review modal and paid-ready state. The chooser uses Create my change with AI and the concise realistic-preview benefit. The offer retains See your change before you make it., adds the approved lifelike-preview description, uses See what's possible and the shorter copper-colour placeholder, and clarifies the optional reference photo. Both package summaries read Your first image + one more included. How it works has one concise opening paragraph; the existing deadline/refund paragraph is unchanged. The payment modal uses Bring your idea to life. and the approved two-version description. Paid-ready uses Let's see how it looks. and the voting-oriented introduction. Prices, payment actions and generation actions are unchanged.

Removed provider/model references from rendered source copy, including the local-testing and account billing notices. The existing external ChatGPT helper and prompt match their pre-change source exactly. Developer documentation and server integration identifiers are retained. Sentence headings use periods, questions retain question marks, progress statuses retain ellipses and short labels/buttons omit terminal punctuation. The previously approved posted-confirmation exclamation remains intentional; Check the retried image. now matches the sentence-heading convention.

All four states were checked in the actual UI with a separate local fixture. Expanded the preserved ChatGPT helper, optional reference explanation and How it works. Verified the modal and a simulated successful payment return with Paid and ready, the saved request and Create my change. Desktop and 390px phone checks showed readable copy and no horizontal overflow. Temporary QA tab/server closed and viewport reset. The existing one-image review and Tina draft remain open and preserved. No real checkout, payment or generation was performed.

TypeScript/Vite build, provider-name scan and diff whitespace checks pass. The React checklist found no new component, hook, data-fetching or performance concerns: changes are copy plus one presentational paragraph and scoped styling; existing state transitions and accessible names remain wired to their controls. No dependency, migration, external integration or deployment change.


## Question fields and matching version framing — local, 29 November 2026

Applied the approved display-name, question and optional-context labels, explanations and placeholders to the local AI uploader. The three question examples use actual line breaks; labels and helper descriptions are linked for accessibility. Requirements and character limits are unchanged. Reviewed the populated and empty fields in the real local flow, including the three-line placeholder. At 390px the page has no horizontal overflow.

Your versions now uses the chosen shape and saved crop instead of a fixed portrait thumbnail. The posted read-only generated gallery shares the same rendering. On the existing Tina draft, Square showed 460px main photos and 210px square thumbnails with matching crop styles; the phone layout showed 171px square main photos and 157px square thumbnails. Switching to Portrait produced 210 by 280px thumbnails. The posted gallery retained its original square shape. No generation was submitted. TypeScript and diff-whitespace checks passed.

## Photo option grouping — local, 29 November 2026

Increased space between the AI benefit sentence and Upload an edited photo to 32px; tightened the upload-button-to-ChatGPT-helper container gap to 4px. The helper, copyable prompt and upload controls are unchanged. Visually reviewed the desktop empty state with matching panel heights and no horizontal overflow.

## Tina regression reset — local, 29 November 2026

At Lance’s explicit request, cleared the current Tina live test change, its two saved drafts and one sandbox purchase from the active local test account using the established recoverable archive procedure. The former change is retired and owned by an archive identity; it no longer appears as a live change or saved draft for the testing account. Preserved the new empty draft, current session, participation unlock, earlier archives, stored media and generation jobs. The API spending history remains US$1.0062. The reset transaction passed foreign-key checks and verified 16 unaffected tables plus unrelated rows in affected tables. Recovery snapshot: .wrangler/reset-backups/20261129T184325Z/.

Reloaded the real local uploader and confirmed both photo areas empty, no existing-live-change warning, no active test purchases and a disabled Next button until photos are supplied. The new draft remains open in the in-app browser; viewport overrides were cleared. Desktop originals and production are untouched. No payment, provider request, hosted migration or deployment occurred.


## Account purchase history — local, 29 November 2026

Replaced OneChange packages, the zero-package balance, account Buy card, test-purchase heading, refund instructions/actions and separate AI changes list with Your purchases. Each receipt is a native disclosure, closed by default, showing AI photo creation and the purchase date. Expanded receipts show the included images for the current offer, the saved request if present, actual stored subtotal/tax/total, purchase reference and the saved draft link when supported. An already completed refund is shown only as a factual receipt adjustment; there is no refund marketing, policy or action. The existing backend refund rules and reconciliation remain intact. Payment confirmation/cancellation messages now use ordinary purchase wording.

The API now exposes the purchase’s stored amounts and draft ID under the existing owner-authenticated response. No schema, price, Stripe product or checkout behavior changed. The sandbox notice requires a development build, loopback host and test mode. Build output contains no sandbox-payment banner, old test-purchase heading or image-generation notice. The existing billing-off account fallback remains unchanged; this work is local, not a production release.

The full TypeScript/Vite build and disposable credits HTTP suite passed. The suite now checks stored receipt amounts rather than the current offer price and verifies another account cannot read the owner’s receipts. Existing publication, refund, signed-webhook and private-output checks also pass. Diff whitespace checks pass. React review covered conditional hooks, stable disclosure keys, refresh/error recovery code, native keyboard controls, receipt semantics and unchanged payment ownership.

Browser verification: the real account opens in its own in-app tab with the empty purchase state and no duplicate buying/credit/technical copy. A separate loopback read-only preview showed three dated purchases, initially collapsed; opening the newest showed US$3.99 subtotal, US$0.48 tax and US$4.47 total. Refresh retained the expanded row; Enter on its summary closed it. At 390px, receipt cards were 354px wide with no horizontal page overflow. Viewport override was reset. Example receipts exist only in the isolated preview process; no purchases were inserted in the actual test account and the fresh upload tab was not navigated or modified.

## Account notification copy — local, 29 November 2026

Changed the checkbox to “Email me when my change reaches its opinion target.” and removed the supporting sentence about a note from Lance, plus its unused style. Verified the exact accessible label on the real account tab and its unchanged checked state. TypeScript passes. Notification preferences, delivery, and the separate sign-in/account-email note are unchanged. No payment, generation, production mutation or deployment occurred in this pass.


## Admin analytics and Arman access — local verification, 29 November 2026

Scope: isolated analytics checkout based on committed upload/account source d4cc21b. No production/staging changes, commits, pushes, external mail, payment/provider calls or schema changes.

- Build and TypeScript pass; `npm test` passes 101 checks, including three new aggregate/date/empty-state groups. Tests cover numeric Better Auth dates and ISO dates, verified accounts, one vote per account/change, edits retaining original vote dates, distinct voters, seeded and illustrative data exclusion, closed/replaced/moderated publications, live versus sandbox payments, pending/failed/expired payments, refunds preserving the purchase event, exact period boundaries, Vancouver spring/fall daylight-saving transitions, year boundaries and zero-filled periods.
- All eight `tests/admin-http.mjs` groups pass against disposable Miniflare D1/R2. Lance and Arman receive the same analytics, reports and completion-email history. Guest/other/alias/unverified accounts are refused; verified email changes revoke access. Real authentication-created timestamps and vote totals match stored rows. Existing moderation, conflict handling, restoration and access restrictions remain passing.
- Browser: http://localhost:3486/admin, signed in through the local email-code UI as armonarani@gmail.com. Admin appeared in the shared header and the same overview, reports and founder-email history loaded. The 7/30/90-day selector changes values and daily rows correctly. At 90 days the table has 90 rows; the 320px layout keeps its horizontal scroll inside the table (294px region), with no page overflow. Cards were inspected at desktop and 390px; 390px page width equals viewport width. Temporary viewport overrides were cleared.
- The retained browser preview uses explicitly fictional, in-memory account/vote/upload/purchase records added only by the `ADMIN_PREVIEW_PORT` test harness. No persistent local database or hosted records are used. Default preview view: last 30 days, details collapsed.
- React review: the overview remains in the existing lazy admin bundle; its request is abortable, depends on stable scalar state and a stable setter, and runs independently of reports/history. Errors do not masquerade as zeroes. Semantic headings, labelled date selector, accessible table, keyboard-operable disclosures and decorative-only SVGs are retained.


## Visitor mobile photo enlargement — local verification, 29 November 2026

Scope: C83 in the isolated analytics worktree, alongside the uncommitted C82 admin changes. No canonical/release checkout, hosted resources, schema, payments or generation were changed.

- `npm run build` passes TypeScript/Vite; `npm test` remains 101 passing checks. `git diff --check` passes. Shared viewer CSS was extracted unchanged, with one framed-image wrapper added. Upload-mode source photo loading and 125% zoom were verified in the dedicated HTML fixture.
- The actual public voting page was exercised through the existing read-only Vite harness on port 3487. Original and proposed photos each open only their own source; a non-centered 150% saved crop retained identical 150% width/height, -10% left and -25% top values in the enlarged view. The saved-vote fixture still permits opening the proposed photo and omits vote wash/character overlays inside the viewer. No vote was submitted to any real database.
- Close button, outside tap, Escape, 125% zoom and Fit pass. Closing restores focus to the tapped photo button and clears the body scroll lock. The native dialog contains focus. The delayed Next transition changes portrait Maya to square Alex; subsequent enlargement uses the new edited image and square frame. Staged image readiness still sees exactly two direct source images.
- 390x844 and 320x740 layouts were checked. At 320px, the page has no horizontal overflow, the dialog is 308px wide and the zoom controls fit in 286px. At 844x390 landscape, the fitted photo and controls remain inside the dialog. Resizing to 1280px closes the viewer, restores scrolling and leaves no visible enlarge buttons. Temporary viewport overrides were cleared.
- Retained interactive preview: http://127.0.0.1:3487/__test/mobile-photos, a 390px by at-most-844px iframe containing the actual visitor page. It uses existing marketing images and deterministic read-only API responses. The iframe is solely a test harness, not a production route or component.

## Admin analytics and enlargement — combined release checks, 29 November 2026

Reconciled C82 and C83 onto released main 1b6a0a6, preserving the full uploader, live billing, generation budget and close-dialog fixes. Clean npm installation, migration parity, 102 core tests, three human-verification tests, TypeScript/Vite and all 12 disposable HTTP suites pass. The report now uses explicit UTC-07:00, matching Vancouver's post-March-2026 timezone and the released generation budget; former seasonal-boundary and year-boundary checks pass independently of host timezone data. This supersedes the earlier fall-DST assumption.

The rebuilt in-memory admin preview was signed in through the normal code flow as Arman. The Admin link and all sections load, report filters work, the 90-day table has 90 rows, and the 390px page has no horizontal overflow. Both visitor photos open their respective images; zoom and dismissal pass after reconciliation. Previous crop, transition, results and upload-viewer checks remain applicable because their implementation is unchanged. No hosted data, email, payment or generation was created by these tests. RELEASE.md records the staged/production outcome separately.

Hosted outcome: source 9088a07 passed exact-source CI and staging before production. All 64 assets match both hosts; runtime settings and migration/data snapshots are preserved. Live browser checks opened each side, confirmed the selected loaded source, 125% zoom, Fit, Escape/Close, restored focus and scroll, and no desktop enlarge controls. Production's 320px viewer measures 308px with no page overflow; 390px also passes. The existing production Admin session displays saved counts and seven daily rows after selecting Last 7 days; the default 30-day view was restored. Existing unlock celebration delivery occurred naturally in the signed-in production IAB session; Keep voting continued to another change without submitting a vote. Arman's exact verified access is covered by disposable full-auth tests, not a hosted impersonation. No new hosted vote, account, payment, upload, generation or email was submitted. Third-party Turnstile diagnostics were observed on staging. Viewport overrides were cleared; physical-device behavior remains outside this verification. RELEASE.md contains versions and rollback points.


## Later onboarding prompts — local verification, 29 November 2026

C86 was built in the analytics worktree after fast-forwarding to released main 6767b6c. Unrelated billing edits in the canonical checkout were left untouched. No commit, push, deployment, hosted migration or persistent local data change was performed.

- The current flow asks for email on Next after five distinct guest opinions, and asks for profile answers on Next after eight saved opinions. Results and reactions finish before either prompt. The existing ten-opinion unlock and celebration remain in place.
- TypeScript/Vite build, 104 core tests, three human-verification tests and all 12 disposable HTTP suites pass. The suites cover portable five-choice tokens, old storage and signed links, empty/oversized/duplicate/invalid choices, email binding, tampering/expiry, cross-device magic-link verification, idempotent and concurrent claims, existing vote edits, closed/removed/self-owned changes, eight profile-free saves, the atomic ninth-vote guard, profile backfill, returning-account partial claims/resume, and ten-vote unlock/extensions. Migration 0026 preserves snapshots of existing votes, profiles and participation credit. Hosted/local migration parity passes.
- The claim endpoint still uses the existing human-verification protection. A five-choice batch consumes five account/network rate-limit slots. Tests verify proof replay rejection, provider failure and retry behavior, cross-route limits and refusal of a five-choice batch when only three slots remain; a single vote can still fit. Analytics allows the prompt counts and profile-view event while filtering email, profile answers and choice content.
- Browser: the actual built UI and Worker ran at http://localhost:3507 in the existing disposable verification harness, using in-memory D1/R2, local-only email, existing marketing imagery and a mocked silent Turnstile provider. Five guest choices received normal results, with a refresh after choice two. Next continued without sign-in for choices one through four. Next after choice five opened Ready for another? with the updated copy. Test records contained no user or votes before verification. Opening the local magic link saved all five choices with their original ratings, showed five opinions given, and continued to an unrated change.
- Browser votes six, seven and eight saved normally. Next after vote eight opened Three quick questions. Prefer not to say remained accepted for gender/age, and saving the profile continued to the ninth change. The seeded feed then correctly ran out: the other two old fixtures had already reached their illustrative feed limits. Opening the known Nina shared link allowed a tenth opinion under the existing shared-link rules. The ten-opinion celebration appeared once; Get opinions on your own change opened the actual uploader. Refresh retained ten opinions, the same empty draft and unlocked access, with no repeated celebration or console errors. No upload, purchase or generation was submitted.
- No physical-device or hosted check is claimed for C86. This change reuses the existing dialogs and responsive styles. The preview can be restarted after building with HUMAN_PREVIEW_PORT=3507 node scripts/preview-human-check.mjs; each restart starts a fresh disposable database. No test account, vote, draft or email is transferred to the persistent local app or hosted environments.


## Later onboarding prompts — hosted release, 29 November 2026

C86 source 32975b9 passed exact-source CI (107 checks plus all 12 HTTP suites) and both hosted builds. Staging and production are deployed with --keep-vars, matching 64-asset manifests, healthy routes, private-route denial and the applied ninth-vote guard. Stored votes, profiles, participation, comparisons and purchases are unchanged by hash. Migration ledgers contain only the expected 0026 addition; foreign keys pass.

The staging browser guest journey completed all five opinions with a refresh after two. No email prompt interrupted the results; Next after five opened the intended invitation. Its dialog fits 390px and 320px with no overflow. The prior staging session was signed out for this test, and provisional browser choices were cleared without verification or saved votes. Production retains the existing signed-in account's ten opinions and upload access. Both photos load at 390px/320px, the page has no horizontal overflow, and real verification supplies a proof silently. No application console errors were observed on production; staging emitted third-party Turnstile diagnostics. Temporary viewport overrides were reset. No hosted email, vote, upload, purchase, generation or profile answer was submitted. Full signed-in five/eight/ten behavior and retries are covered by the earlier disposable browser and HTTP checks. RELEASE.md records exact versions, CI, recovery points and verification limits.


## 7 December 2026 — automatic five-for-five voting rewards (local only)

- Replaced manual +10 claims with automatic +5 targets on every five qualifying saved opinions. Removed the claim handler and endpoint. The server returns the next-group progress and actual received/target counts.
- Migration 0027 swaps the two constrained columns in place, preserving the parent records and all relationships. Existing earned/spent amounts carry over; visible live changes receive complete unclaimed groups, closed history is untouched, and banked contributions at the cap carry to the next publication. The local SQLite backup is `.wrangler/backups/2026-12-07-before-five-for-five.sqlite`. Local migration also applied the previously pending 0026 onboarding migration. A before/after comparison verified every other table field, including images, votes, profiles and sessions, plus a clean foreign-key check. No remote migration or deployment.
- Browser review: 1280px desktop, 768px tablet, 393px phone and 320px narrow phone; no horizontal overflow. Five outlined parallelograms fill individually. Phone counts stack beneath progress. Confirmed the fifth-opinion acknowledgement, next cycle, 200 cap, unchanged first-upload gate and no-live-change state. No browser errors. Verified the actual Tina change inside the normal header/footer; its photos and progress remain.
- Full build and core tests pass. Disposable Worker HTTP checks cover automatic rewards, fifth-vote retries and concurrent submissions, cross-device progress, feed re-entry, closing/replacement, cap and saved history, plus the complete onboarding flow. Database tests cover migration preservation, partial progress, rollback, moderation restore and completion email at a 115 target.
- Local interactive review: `/tests/participation-preview.html`. Its clearly separated controls use example counts only; it does not connect to accounts, votes, payments or email and is not included in hosted assets.

## Admin activity freshness — local verification, 4 December 2026

Source starts from released main 6fcf48c, preserving the 60-minute voting verification and five/eight/ten onboarding. The reporting endpoint already queries the correct production D1 database with no-store responses. Read-only inspection and the actual report query agree; no saved participation is missing from those counts. The frontend did not refresh when returning to a mounted/backgrounded page. This is a verified code gap; the user's exact browser session was not reproduced because local browser access is unavailable in this chat.

C89 adds initial/return/focus/pageshow refresh with client no-store, combines clustered return events, cancels superseded requests and ignores late responses. The server's dated refresh time is above the cards. Four lifecycle tests cover visible/hidden transitions, restoration, uncached requests, stale-response races, access/network errors, recovery and unmount cleanup. The existing three metric tests pass. All nine disposable admin HTTP groups pass, including a real auth signup and vote save followed by the identical analytics URL for both admins; counts and timestamps increase. TypeScript/Vite build passes. No hosted signup, vote, purchase, email, schema change or metric redefinition was made.

Release validation also passes after a clean npm installation: hosted migration parity, 108 core tests, four human-verification tests, TypeScript/Vite and all 12 disposable HTTP suites. No browser-rendered or physical-device check is claimed for this fix.

C89 was pushed and deployed through staging and production as f21d068 on 4 December. Exact-source GitHub CI passed. All 64 assets per host match the builds and both manifests agree. Runtime settings/bindings, migration ledgers, saved-record hashes and comparison inventory (110 staging / 111 production) are unchanged. Public health/images/recovery and anonymous admin/mail access checks pass. Production still contains 155 saved opinions and four verified accounts at verification. The signed-in production admin screen and a physical iPad were not exercised because browser access was unavailable; frontend return-event tests, full disposable authenticated HTTP tests, the actual report query against production D1 and hosted asset matching provide the available evidence. Private receipts are in `.wrangler/release-checkpoints/2026-12-04-admin-freshness/`.
# Preference voting local review — 9 December 2026

- Branch: `codex/preference-voting-preview`, based on `1b7eeb8`. Server: `node tests/preference-preview.mjs`, port 3491. Existing canonical files, servers, accounts and votes remain untouched.
- Existing marketing Maya pair; saved 3:4 crop reused with optional square framing. Test totals start at 24/12/63, then add one selection to total 100. These illustrative counts stay in component memory; they never enter the real vote API.
- Browser checks at 320, 390, 768 and 1280 px: no horizontal overflow; equal photo bounds; results below the relevant photo with a central neutral category; visible selected state and exactly one You marker. At 320 px result labels wrap with aligned baselines. All image assets loaded.
- All three choices, repeated choices, Enter/Space activation, Next/reset and repeat-off locking checked. Reset restores choice controls, removes results, returns focus to the original choice and scrolls back to the photos. Repeat changes replace the test vote, never accumulate it.
- Enlarge opens the existing dialog without voting or changing the selected choice; zoom reached 125%, close restored focus. Controls are separate sibling buttons, not nested within the voting button.
- Reduced-motion review uses static WebP faces and computed animation `none` / transition `0s`; 320px square images both measured 136 × 136. System reduced motion is also respected through the existing motion hook and a scoped media query.
- Existing positive sculpt/clip reused for both photo preferences, with isolated CSS blue/lavender hue treatment. Existing neutral face supplies the third reaction. Source assets and production character behavior are unchanged; no Hooli rendering or new image generation was needed.
- `npm run build` passes (existing third-party Zod annotation warnings only). Two focused tests pass via `node --experimental-strip-types --test tests/preference-preview.test.mjs`. `git diff --check` passes. No browser console errors observed. Normal client bundle contains the existing five rating labels and none of the preference entry selectors, route, question or helper strings.
- Isolation checks: POST `/api/votes` on the review server returns 405; analytics config returns disabled; all other API paths are unavailable. Header navigation points to the existing local full app on port 3436. The footer was extracted unchanged into `AppFooter` for reuse. No database, provider, key, payment, email, upload, push or deployment is involved.
- Review-only limits: one fixture; Next change replays it. Sharing provides the local review URL. This does not implement authenticated preference persistence, feed rewards, creator/account summaries, result sharing artwork, historical-rating conversion or production rollout.

### Preference review follow-up — 9 December 2026

Centered both photo tags. Removed the result-row You markers and separate total line. Each percentage now has its own smaller opinion count directly below it (1px CSS gap), followed by the category label. Count treatment remains under review. Desktop DOM measurements confirm both tags centered exactly, all three count gaps at 1px, and no old markers/total node; the existing selected choice survived HMR. At 320px, counts use 11px type and the document has no horizontal overflow. Type-checking, both focused fixture tests and diff whitespace checks pass. Local only; no deployment.

Preference review follow-up: Lance removed the per-option opinion counts. Voter results now show percentages and category labels only, with no count/total line or You marker. Count copy is also removed from the screen-reader result announcement; centered photo tags and creator-facing counts are unchanged.

Further cleanup: repeated category labels below percentages are removed. Each percentage retains a named accessible group. Photos and percentages remain side by side at phone widths, so no separate stacked-mobile labels are needed.

### Results inside the pills — local follow-up, 9 December 2026

Percentages now replace photo-pill action text after the existing 180ms reaction delay; No preference retains its label and adds its percentage. Removed the separate results markup and CSS. Only the selected pill has colour/check mark, with existing glow and face animation preserved. Desktop results update in place without resetting the selected choice. At 320px, both photo pills measure 120px inside 136px photos, with no page overflow. Repeat-off locks all three controls after the first choice; turning repeat on enables replay. Type-checking and diff whitespace checks pass. No production changes.

Repeat-voting cleanup: removed the transient visible Your choice branch. Percentages now depend directly on having a choice, so they remain visible during every reaction/replay. The 180ms Next change reveal runs only for the first selection, not each replay. Browser-checked original → proposed → neutral → original → proposed: all three percentages were present after every click with no old action copy. Reset restores Prefer this before voting. Existing user selection preserved. Type-check and diff whitespace checks pass.

### Coordinated photo feedback and cleanup — 9 December 2026

Removed the extra Which look do you prefer heading, reveal state/timer/effect, old flash/wash and glow keyframes, percentage fade, unused neutral colour variables, redundant wrapper and duplicate pill rule. A single layout-effect batch now starts the selected photo pop, halo and face-wrapper response before the same paint that reveals colour, percentages and Next change. One-photo and neutral responses share the same finite animation helper; its cleanup cancels unfinished effects on replay/reset/unmount/motion changes. A consumed-sequence guard prevents visibility/reduced-motion toggles from replaying a choice. Existing shared facial clips are reused unchanged and do not gate feedback.

Browser observation: selected original showed scale 1.01254 / Y -2.09px and halo opacity .55 while the other photo remained transform none / halo 0; neutral showed identical transforms/halo opacity on both. Reduced-motion selections showed transform none, halo 0 and static rest.webp faces while percentages and Next were immediately present. Targeted obsolete-code scan had no matches. TypeScript/Vite build and both fixture tests pass; production build still excludes the local preference entry.

### Complete preference conversion — local, 9 December 2026

N32 now runs in the real application and Worker. The standalone prototype, five response buttons, delayed result reveal, overlay/wash and stacked bars have been removed. The shared PreferenceVoting component supplies real voting, homepage examples and upload Preview; the existing face assets, image viewer, framing, header/footer and milestone dialogs are retained. React hook cleanup, focus, accessible choice states and reduced-motion behavior were reviewed. No dependency was added.

Automated verification passed: **136 core unit/database checks, four human-verification checks, TypeScript/Vite build, and all 13 CI HTTP suites** (conversions, human-check, completion-emails, admin, milestones, onboarding, creator-context, participation, account, hosted, feed, credits, generation). Migration tests apply 0028 to negative/neutral/positive votes including closed and removed changes; total counts, timestamps, participation and completion-email history are preserved, and invalid/new replacement ratings are rejected. Other tests cover percentage rounding, zero/tied/neutral results, legacy guest storage and signed links, and first-choice locking. Hosted/local migration schemas match. The final CSS-only adjustment was followed by another successful build and whitespace check.

Browser checks used `scripts/preview-preferences.mjs` at localhost:3492, with disposable D1/R2, local-only email, mock verification and no external providers:

- Five guest opinions survived sign-in and saved once. The profile appeared after opinion eight; ten unlocked uploading. The account header showed Original 3 / No preference 3 / Proposed 4, totaling ten.
- Real voting showed immediate feedback and percentage pills. Reload retained the saved choice and locked all options. Keyboard Enter selected a photo; Space selected No preference in local replay. Repeat mode changed only the preview; disabling it and reloading restored the saved Original choice and unchanged eleven-opinion account total.
- Simulated verification outage restored unchosen controls and a visible retry message. Try again saved successfully once and advanced participation by one. Zoom opened the original without voting, reached 125%, closed with Escape and returned focus to its enlarge button.
- Reduced-motion emulation showed static rest images, transform none and halo opacity zero for both photos. The emulation override was cleared afterward.
- Desktop and 390px voting, 320px homepage inline results, and creator results at 320/390/768px were inspected. All three narrow result views had equal scroll/client widths (no horizontal overflow). Result labels/counts remained readable; closed results and privacy-protected audience states worked. Creator totals and target were visible.
- A manual upload used approved Maya photos through preparation, framing, question/context, desktop/phone Preview, explicit one-live-change replacement and successful confirmation. The preview showed the same preference pills and quoted context. The phone-size preview's pill sizes were corrected to use compact dimensions even inside a desktop viewport.
- Per-change sharing rendered a three-card result image with the correct exact-change destination. The regenerated 1200×630 homepage social image uses the same choices. Hosted metadata tests verify its updated preview URL and text.
- All ten queued ad PNGs loaded in the local gallery; text/font bounds and 1440×1800 dimensions passed for every export. Following C31 opened the corresponding local comparison with the matching photo pair. No remote draft/gallery changed.
- All three completion email variants rendered the achieved target and private-results link. Other auth/email-change/contact copy contains no rating-scale assumption. No external email was sent. The email/receipt audit boundary is documented in docs/PREFERENCE-REVIEW-2026-12-09.md.
- No captured browser console errors. The source scan found no old preference-prototype entry, five-button selectors, wash/pop/bar selectors or obsolete social reaction text in current application sources.

The review harness can be restarted to reset its test records. Canonical app data and unrelated working-tree changes remain untouched. No GitHub push, staging/production deployment or hosted database migration occurred. The complete local flow awaits Lance's review.

### Homepage example card cleanup — local, 9 December 2026

Removed See/Hide example results, its separate state, ChartBar import and unused action styles. Results now derive directly from the selected preference; No preference (zero) correctly reveals them. All three choices remain repeatable, and selecting another example resets its choice. Reduced bottom padding keeps the card close to No preference; the existing centered hero grid maintains its alignment. At the reviewed desktop width, the card is 54px shorter (601px to 547px).

TypeScript/Vite build and whitespace checks pass. Browser checks covered all three choices, neutral results, switching examples, and removal of the toggle. Desktop, 390px phone and 768px tablet layouts were inspected; phone/tablet scroll widths equal their viewport widths. No captured console errors. The existing homepage tab was refreshed and retained. Ads and hosted environments remain unchanged.

### Homepage first-person questions — local, 9 December 2026

Replaced the generic homepage question with five individual first-person questions. The heading now aligns with the left photo and spans the card without the old 120px right margin. Increased desktop type from 21px to 24px; tablet uses 20px and phones scale from 19px to 22px. Existing promise badge placement and preference behavior are retained.

Build and whitespace checks passed. Browser checks confirmed all five questions remain on one line, left-aligned and without overflow at desktop, 768px tablet, 390px phone and 320px narrow-phone widths. The desktop screenshot confirmed clear separation from the promise badge. Refreshed the existing homepage tab and closed the temporary check tab. Local only.

### Homepage first-choice lock — local, 9 December 2026

The hero now uses the shared preference component's normal first-choice lock instead of repeat mode. All three choices keep their results and selected styling after a click. Selecting a different example resets the interaction; clicking the current thumbnail leaves the choice locked. Returning to an example after switching also starts fresh.

TypeScript/Vite build and whitespace checks passed. Desktop browser checks covered Original and No preference selections, a forced second click leaving the first choice unchanged, same-thumbnail retention, and switching away/back. A 390px phone check covered Proposed change locking all three choices and switching examples reopening them. No captured console errors. The existing local homepage tab was refreshed to an unselected example. No hosted changes.

### Photo zoom separated from preference voting — local, 9 December 2026

Moved each preference pill below its photo in the shared component used by the homepage, change page, and both upload Preview implementations. The whole photo is now one zoom button with the existing expand icon; the separate pill is the only vote target for that photo. No preference remains centered beneath the pair. Selected colours, in-pill percentages, first-choice locking, local repeat mode, and the existing photo/halo/face reaction targets are retained. Removed the old full-photo voting styles and overlay positioning. Phone pills have at least 48px height. Selected neutral colour now remains stable while hovering in local repeat mode.

Updated the shared-link introduction to describe the pills and regenerated the website social-sharing image with the same below-photo placement. No ad artwork was edited; the review notes explicitly defer that layout update to the ad pass. Existing results cards and downloadable opinion/results cards do not depict the old overlaid controls and needed no layout change.

Verification: TypeScript/Vite build, whitespace check, and both preference percentage/migration tests passed. Browser checks covered desktop, 768px tablet and 390px phone change pages, plus homepage checks at desktop, 768px, 390px and 320px. Pills stay beneath the correct photos, fit their columns, and create no horizontal overflow. Original, Proposed and No preference retain their colours and percentages. Opening and closing either photo before voting leaves all choices unselected; zooming after voting preserves the choice. Keyboard Enter opens zoom, Escape restores focus to the photo, and Enter on a pill votes and locks the homepage. Switching homepage examples remains the reset mechanism.

The real uploader's desktop and embedded-phone Preview were checked with local marketing photos: pills stay disabled, zoom works, and the compact pill height is 48px. The test photos and question/name fields were cleared afterward; no change was published. The regenerated 1200×630 social image was visually inspected. No captured browser console errors. The React review found no added hooks, dependencies, nested buttons, or changed vote/animation lifecycle. The local change page is open for review; no push, deployment, hosted data change, or ad update occurred.

### Single-row preference pills — local, 9 December 2026

All three preference buttons now render from the same preference-key list in one equal-height row: Original, No preference, Proposed. Removed the separate neutral row and its bespoke styling. Neutral uses the same face/percentage presentation after voting. Container-based sizing keeps the layout consistent in the homepage hero and embedded upload preview as well as the full change page. The narrowest containers place the face above its label inside each pill; the three pills themselves remain in one row. Touch heights are at least 48px, with no vertical jump on result reveal. Updated the local website social-sharing image; ads remain deferred.

Build, whitespace checks and both preference tests passed. Browser checks covered the change page and homepage at desktop, 768px tablet, 390px phone and 320px narrow phone, before and after choosing. All three controls have equal top positions/heights, with no text or page overflow. A narrow-phone neutral-label overflow found during checking was fixed. Desktop and Phone upload-preview modes also show equal-height rows with disabled voting. Test photos and fields were cleared without publishing. Zoom does not vote, homepage choices lock, switching examples reopens them, and all three repeat-mode choices map to the correct label and percentages. No captured browser console errors. Refreshed the existing change-page tab; local only.

### Subtle zoom icons and compact owner results link — local, 9 December 2026

Shared photo zoom icons now use 40% white backgrounds and borders with a softer shadow, rising to 65% white on hover/focus. No backdrop blur obscures the photo. The existing whole-photo zoom target and icon sizes remain. On screens wider than 700px, the owner-only “See your full results” control is a centered text link with an arrow and a 44px-tall target. Phones retain the existing full-width bar. Saved-change library links are unaffected.

TypeScript/Vite build and whitespace checks passed. Browser verification confirmed transparent 165×44px results links on desktop and 768px tablet, and the unchanged 354×48px mobile bar at 390px with its arrow hidden. Keyboard focus remains visible. Following the desktop link opened the creator's correct private results with totals and target. Both homepage zoom icons have the expected translucent background; opening and closing the original photo still works. Refreshed the existing desktop, phone and tablet previews. No vote, purchase, generation, push or deployment occurred.

### Unified photo viewer background — local, 9 December 2026

Removed the gray background from the shared enlarged-photo viewport so unused space shows the modal’s existing pale background. This is one CSS property change; image fitting, saved crops and zoom logic are unchanged. TypeScript/Vite build and whitespace checks pass. Browser review verified the portrait proposed photo against the matching modal background, zoom to 125% and Fit back to 100%. The same proposed-photo viewer is left open for Lance. Local only.

### Preference voting release — staging and production, 9 December 2026

Source 0b0cfad passed clean installation, 136 core tests, four human-verification checks, all 13 HTTP suites, both environment builds and exact-source CI. Migration 0028 and all 64 assets per host are verified, with equal staging/production manifests and preserved runtime settings, vote totals, participation, purchases, drafts, output records and completion history. Browser checks at 1280/768/390/320px cover pills, zoom, public results, homepage locking/reset, staging guest persistence/sharing, and production’s existing ten-opinion account. No new hosted vote, account, upload, generation, payment or email was submitted. Known Turnstile iframe diagnostics had no visible application error. Full evidence, version IDs, scope exclusions and verification limits are recorded in RELEASE.md.

### Skip reminder alignment repair — local, 9 December 2026

The preference conversion simplified the reminder markup but left the old icon/copy flex layout behind. Replaced that mismatch with a three-column grid: balanced 44px side columns center the existing sentence across the banner, while the dismiss button stays at the right. Removed unused icon/title styles, restored the live status announcement and added a visible keyboard focus ring. Five-skip eligibility, copy and dismissal/reset behavior are unchanged.

The real local app was exercised by skipping five changes. Browser measurements at 1280/768/390/320px confirm zero center offset, a 44×44px dismiss target, no text/button overlap, and no overflow. Desktop/tablet height is 70px; phone text wraps within 66–85px. Keyboard Enter dismisses the reminder and another skip keeps it dismissed. No console errors. TypeScript/Vite build and whitespace checks pass. Hosted deployment follows exact-source CI and staging verification.

### Skip reminder alignment — staging and production, 9 December 2026

Source 8b640a1 passed exact-source CI, both builds and all 64 served-asset checks per host. Hosted checks repeat the local 1280/768/390/320px measurements: zero center offset, 44×44px X, no overlap/overflow and successful keyboard dismissal. No application console errors; production retains the known third-party Turnstile diagnostics without a visible error. Saved data, settings and migrations are unchanged. No hosted vote or other record was created. See RELEASE.md for deployment receipts and verification limits.


### Arcade Selection and consistent photo borders — local, 9 December 2026

Ported only the selected Arcade treatment to the real change page: corner brackets, white sheen, subtle photo pulse, four sparkles, button bounce and the existing animated face. All effects start in one browser frame; results never wait. Neutral animates only its pill. Old halo effects/markup/styles are removed. The photo-frame shadow is removed from the shared base rule, preserving the uniform 3px outline across homepage, uploader, change and result/library frames. No demo crop workaround is included.

Clean install, TypeScript/Vite build, 136 core tests and whitespace checks pass. Browser checks cover all three choices, same-choice replay, rapid double-click cancellation (one active batch), 1280/768/390/320px layouts, no horizontal/text overflow, same-row controls, and photo edges with zero inner gap and no shadow. Animation start times matched exactly within each observed batch. Reduced motion shows zero animations and stationary photos; keyboard Enter selects, opens zoom, and Escape closes it. Zoom to 125% preserves the selected choice. Homepage has no Arcade nodes, locks after the first choice and resets on another example. The real upload flow reached desktop and Phone Preview using disposable marketing photos; both have shadow-free frames, disabled votes and no Arcade nodes. No upload was published. No captured browser console errors. React review confirms stable component identity, existing vote lifecycle, effect cancellation on replay/unmount/motion changes, hidden decorative icons and unchanged accessible selection announcements. No dependency, server, payment, schema or asset changes. Staging/production verification follows exact-source CI.

### Arcade Selection — staging and production, 9 December 2026

Source 40c936f passed exact-source CI: 136 core checks, four human-verification checks and all 13 HTTP suites. Both builds and all 64 served assets per host pass; manifests match exactly. Runtime settings, saved-record hashes/counts, migration ledger and foreign keys are preserved. Staging passed before production.

Hosted browser checks at 1280/768/390/320px verify equal-height rows, no overflow, clean photo borders and working zoom. A new staging guest choice plays all nine effects in the same frame, locks all three choices, rejects a second choice and survives reload. It remains browser-only; no hosted vote was saved. Production retains the existing ten-opinion account; its change page enables Arcade, its homepage has no Arcade nodes, and both use shadow-free frames. Production zoom reaches 125% and closes via Escape. No production vote, upload, payment, generation or email was submitted. No application console errors; previously observed Turnstile iframe diagnostics remain without a visible error. Local follow-up confirms Space activation and Next change cancel/reset feedback cleanly. Physical-device testing is not claimed. The isolated motion-demo worktree and port 3494 server were removed; its dependency symlink target was preserved. The disposable port 3495 verification server was stopped. Other local data and unrelated billing/campaign edits are preserved. See RELEASE.md for version receipts.


### Persistent invitation and stable saving feedback — local, 9 December 2026

The invitation remains mounted before and after voting and while the next change enters, including owned changes and local Repeat voting. Sound, Report and Repeat voting now sit below it. Skip and Next use one 80px navigation row. Checking/Saving appears inside the disabled Next button; routine connection-check and save announcements remain accessible without taking layout space. Required interactive verification, errors and retry controls remain visible. No banner copy, vote rules, animation or provider changes.

TypeScript/Vite build, four verification checks, the real-Worker human-verification HTTP suite and whitespace checks pass. Browser frame sampling at 1280/768/390/320px observes the same banner element and an unchanged document-top position throughout Skip → Checking → Saving → Next change for real disposable authenticated saves; the row stays 80px. The guest path and reduced-motion keyboard vote also have zero banner displacement. During Next navigation the same banner stays mounted; existing smooth photo/question-height adjustment is retained. No horizontal overflow, and the utility toolbar is entirely below the banner. Sound toggles, Report opens/dismisses, and the invitation opens the existing upload-unlock dialog. No report was submitted. No browser console errors. React review confirms no new hooks or vote lifecycle changes; the verification change only affects noninteractive vote-status presentation. The local harness remains available with existing data preserved; production is unchanged.

### Persistent invitation — staging and production, 9 December 2026

Source d4260fa passed exact-source CI: 136 core tests, four human-verification checks and all 13 HTTP suites. Clean installation and both builds pass; all 64 served assets per host match identical manifests. Settings, stored-data hashes/counts, migration ledgers and foreign keys are preserved. Staging passed before production; no migration or provider change was needed.

Both hosts pass 1280/768/390/320px browser checks: invitation present before voting, navigation height 80px, toolbar below it and no horizontal overflow. A staging guest choice kept the same banner node and document position through Skip → Next, locked all choices and survived refresh. Next retained that node through loading. Zoom, Report dismissal, Sound toggle/restoration and the existing invitation-unlock dialog work. Production was checked without voting: existing account retained 12 opinions, zoom reached 125%, Report opened/dismissed, and the homepage had no Arcade nodes, overflow or broken images. No application console errors. No hosted server vote, account, report, upload, payment, generation or email was created; hosted guest selections remained browser-only. Viewport overrides were reset and test tabs closed. Physical-device testing is not claimed. See RELEASE.md for deployment and rollback versions.


### Upload-unlock banner copy and compact phone action — local, 9 December 2026

The unlocked state without an active change now says “You’ve unlocked free posting.” with “Get opinions on a change you’re considering.” and the existing text-style action renamed “Create my change”. Unlock rules and the action handler are unchanged. Desktop/tablet keep the action alongside the copy. At 600px and below the action wraps beneath it, aligned with the text; the extra row gap and vertical padding are removed, with a 32px action target. This makes the phone banner 22px shorter than the initial local revision. Locked and active-change tracker styles are unchanged.

TypeScript/Vite build and whitespace checks pass. Browser checks cover desktop, 768px tablet and 390/320px phones without horizontal overflow; final phone checks show zero layout gap above the action and desktop retains its 44px action height. The local read-only preview at http://127.0.0.1:3496/c/ready-a uses the actual component with an unlocked fixture. A separate 390px iframe preview is available at http://127.0.0.1:3496/.wrangler/unlock-banner-mobile.html. Both tabs are open for review; the wrapper is ignored and not part of application source. The existing real-Worker local server was not restarted and its data is preserved. No commit, push or hosted change.

### Upload-unlock banner — staging and production, 9 December 2026

Source 990fd4d passed clean installation, TypeScript, both builds and exact-source CI with 136 core tests, four human-verification checks and all 13 HTTP suites. All 64 served assets per host match identical manifests; settings, stored records, migration ledgers and foreign keys are preserved. Staging passed before production. No migration or provider change.

Additional local checks confirm the seven-opinion countdown and active creator's received/target/progress display are unchanged. Staging passes 1280/768/390/320px guest checks, locked upload dialog, retained guest choice and photo zoom. Staging had no unlocked signed-in account; the unlocked state was checked locally and on production's existing 12-opinion account. Production shows the approved heading, supporting line and CTA at all four widths without overflow. The action remains alongside the copy on desktop/tablet (44px height) and directly below on phones (32px height, zero layout gap); banner heights are 82px desktop/tablet, 103.5px at 390px and 121.5px at 320px. Voting navigation remains 80px and the lower invitation stays present. Zoom opens/closes and no application console errors were captured. Hosted browser checks were read-only; no vote, draft, upload, account, report, purchase, generation or email was created. Existing CTA routing was reviewed in source without opening the uploader. Viewport overrides were reset; test tabs closed. Physical-device testing is not claimed. See RELEASE.md for versions and rollback points.


### Compact sharing and Skip/Next row — local, 9 December 2026

Sharing and navigation now occupy one row beneath the preference pills. Sharing stays left; Skip appears at the right before voting, replaced by the blue Next change button after a choice. The phone label is “Send to a friend”; the full accessible name is retained. The row stays 64px on desktop/tablet and 56px on phones, with unchanged 36/28px banner margins. Removing the old separate sharing/navigation rows brings the banner up by 64px on desktop/tablet and 72px on phones. Old row classes, layout rules and full-width Next overrides are removed. Verification prompts, errors/retry, owner-results links, skipping rules and vote handling are unchanged.

TypeScript/Vite build and whitespace checks pass. Browser checks cover both states at 1280/768/390/320px with no horizontal overflow. Frame sampling on 320px phone and 768px tablet retains the same row/banner nodes and one banner position through Skip → Next change; keyboard voting also passes. Sharing opens/dismisses before and after a choice, Skip advances without voting, and Next loads another change and restores Skip. The persistent lower invitation, sound/report controls and first-choice locking remain. No browser console errors.

The read-only harness now has `/c/unvoted-a`, which explicitly starts with Repeat voting off, so reviews show the genuine pre-vote layout. `/c/ready-a` shows Next change. Separate ignored phone wrappers are `.wrangler/compact-row-before-mobile.html` and `.wrangler/compact-row-after-mobile.html`, served on port 3496. Only that stateless fixture server was restarted; the real-Worker port 3492 server and its data were preserved. No Meta Ads files, backend, schema or provider were changed. No commit, push or deployment.


### Centered sharing and removal of Skip — local, 9 December 2026

Supersedes the compact sharing/Skip experiment immediately above. Removed Skip, its consecutive-skip state, handler, reminder markup and unused styles. Restored the full centered “Send this change to a friend” link at every width. Before voting there is no reserved navigation row; the invitation follows sharing directly. After a choice, the original-size centered Next change button appears, adding one 84px row. Owners and local Repeat voting retain Next. Checking/Saving stays inside the button and screen-reader status; verification/error/retry controls remain intact.

TypeScript/Vite build, all 136 core tests and whitespace checks pass. Browser checks at 1280/768/390/320px confirm centered controls, no Skip, no horizontal overflow, zero navigation height before voting and 84px afterward. The share-to-banner gaps are 36px on desktop/tablet and 28px on phones before voting, plus the navigation row afterward. Frame sampling observed only the intentional 84px addition when Next appeared, with the same invitation element retained. Keyboard selection locks the choices, sharing opens/closes before and after voting, and Next loads a fresh comparison without Skip or a reserved navigation row. No browser console errors.

Four ignored review wrappers on port 3496 show desktop/phone before and after states: `.wrangler/centered-before-desktop.html`, `.wrangler/centered-after-desktop.html`, `.wrangler/centered-before-mobile.html`, and `.wrangler/centered-after-mobile.html`. `/c/unvoted-a` and `/c/answered-a` use the same guest comparison with Repeat voting off. The real local Worker and its data were preserved. Meta Ads, backend, schema and providers were not changed. No commit, push or deployment.


### Centered sharing and removal of Skip — staging and production, 9 December 2026

Source `8bc5f7e` passed clean installation, 136 core tests, four verification tests, all 13 HTTP suites, both builds and exact-source CI. Staging passed before production. All 64 assets per host match identical manifests; runtime settings, stored records, foreign keys and migration ledgers are preserved. No migration or provider change.

Staging verifies pre-vote and existing guest-choice layouts at 1280/768/390/320px: centered full sharing link, no Skip, zero navigation height before voting and 84px afterward. Next is centered; sharing opens/closes in both states. At the existing five-guest-choice limit, Next correctly opens sign-in; the dialog was dismissed without sending. Zoom reaches 125%. Production verifies pre-vote layout at all four widths, its existing 12-opinion account, sharing, zoom/Escape, unavailable-change recovery and the unchanged 320px homepage. No overflow or broken loaded photos; utility controls remain below the invitation. Post-vote production behavior was not exercised by submitting a vote; the actual transition and Next navigation were verified locally, with post-vote hosted layout verified on staging. No application console errors; known Turnstile iframe diagnostics remain without a visible failure. No hosted server vote, account, draft, upload, report, purchase, generation or email was created. Physical-device checks are not claimed. Test tabs closed and viewport overrides reset. Meta Ads and unrelated billing/docs remain excluded. See RELEASE.md for receipts and rollback versions.


## 9 December 2026 — intent replaces personal style (local N35)

Lance approved “Are you considering a change of your own?” with Yes, Maybe, and I’m just here to vote. The shared onboarding/account form, session response, validation and atomic ninth-opinion gate use the new answer. The introduction now says “Tell us a little about yourself. Your email is never shared.” Account dropdowns align at their lower edge when the longer label wraps. Native required-field validation and keyboard controls remain. Creator group results now offer Gender and Age; intent is not exposed there.

Migration 0029 adds nullable `change_intent` and keeps legacy `personal_style` and `country` untouched. Tests verify an earlier account’s age/gender, ten votes, qualifying progress, creator access and stored style/country survive; its new answer starts null. Saving the new answer does not overwrite those old fields. No hosted database was read or migrated, and no estimate of existing profile count was treated as verified.

Verification:
- Production build/typecheck and all 137 core tests pass.
- Disposable HTTP suites pass: account, onboarding, human verification, creator context, participation, completion emails, milestones, hosted behavior, feed, admin, credits, generation and conversions. Provider-failure test messages are expected; no external mail, purchase or AI call was made.
- Browser: returning account retains Woman / 35–44 and ten opinions; Next change opens the new question with intent unanswered. Submitting without an answer is blocked by the native select. Selecting I’m just here to vote on phone width saves successfully and persists after reload. API tests cover all three values and reject old style-only/invalid payloads.
- Account visual checks at 1280px desktop, 768px tablet, 390px phone and 320px narrow phone pass. The intent label wraps and the longest answer remains readable. Phone/tablet checks use width-constrained iframe review pages; no physical-device claim. Owner results show only Gender and Age and retain totals/live-change status. Browser console has no errors.
- Condensed React review: existing controlled native selects and save handler reused; no new effect, fetch waterfall, dependency, state abstraction or client-exposed profile dimension.

Canonical source includes the changes. Isolated review checkout: `/Users/lancejones/.codex/worktrees/intent-question-preview/one-change-comparison-app`, branch `codex/intent-question-preview`, based on `0715b24`. Review server: `http://localhost:3497/account`; phone: `/__review/mobile?width=390&page=/account`. Disposable fixture account is `creator@example.test`; sign-in stays in `/__test`. Existing local servers and their data were not restarted. The canonical persistent database was not migrated. Apply 0029 with the project’s migration workflow before running the revised app against a persistent database.

Not committed, pushed or deployed. Staging and production still use the prior question. Concurrent billing fixes and Meta Ads work were preserved and excluded from this change.


### Intent question release verification — 9 December 2026

Lance approved release after local review. Source `5642291` passed a clean installation, 137 core tests, four human-verification tests, all 13 disposable HTTP suites, both environment builds and exact-source GitHub CI. Migration 0029 was applied to staging, verified, then production. All 64 served assets per host match identical manifests. Existing profile answers (including style/country), votes, comparisons, participation, purchases, completion records and generation data have unchanged hashes; new intent starts null. Runtime settings, prior migration history and foreign keys pass. No hosted account or content was created or edited for testing.

Staging browser checks cover signed-out account entry, phone sign-in dialog/open-close and navigation to the three-choice voting page, without horizontal overflow. There was no signed-in staging session; hosted profile saving was not repeated. Production’s existing signed-in account shows the exact new question/three answers, blank intent, unchanged age/gender and 12 opinions. At 1280/768px the selects align; 390/320px stack without overflow. Private-results navigation and earned posting access remain intact. No production answer or vote was submitted. Production console has no errors; staging has its previously observed Turnstile iframe diagnostics without a visible failure. Viewport overrides were cleared and test tabs closed. Local disposable account/onboarding tests cover saving every new answer, returning-user continuation, validation and privacy. Physical-device testing is not claimed.

See RELEASE.md for deployment receipts and the migration-aware rollback boundary. Canonical Meta Ads/backlog and unrelated billing edits remain outside the release.


## N36 pressable voting controls and rotating thank-yous — released, 9 December 2026

Source `51bed661b26ff9a9128a63e67ffd0fe6c2ccc447` is verified on staging and production. The change page now has lightly coloured, raised blue/gold/purple preference pills and coloured faces before selection. Chosen colour strengthens and the other choices mute when percentages appear. The Help me decide label and heart are removed, retaining the compact 14px desktop / 12px phone photo-to-button gap. One of 25 approved emoji thank-yous appears over the photo pair for 2.6 seconds alongside Arcade Selection. Messages shuffle across changes in the same tab without repeating until the set is used, including no immediate repeat between sets. Replays cancel the prior animation; reduced motion shows a static acknowledgement. The overlay adds no layout height and does not intercept taps. Homepage and uploader previews retain their existing treatment. Voting rules, API, schema and providers are unchanged. Meta Ads and unrelated billing work are excluded.

A clean installation, 139 core tests, four human-verification tests, all 13 disposable HTTP suites, TypeScript, both builds and [exact-source GitHub CI](https://github.com/ljonespwc/one-change/actions/runs/48467874699) pass. Staging passed before production. All 64 served assets on each host match identical build manifests. Health, public photos, missing-change handling and private admin/mail protections pass. Runtime settings, complete saved-record hashes/counts, migration ledgers and foreign-key integrity are unchanged. No migration ran; public inventory remains 122 staging / 123 production changes.

Local browser checks cover all three choices, keyboard use, ordinary locking, rapid replay, zoom, reduced motion and all 25 messages at 320px. The thank-you and percentages do not change row height. Hosted staging checks cover the before-vote and retained-choice layouts at 1280/768/390/320px, loaded faces, compact gaps, zoom to 125%, and homepage locking/reset when switching examples. The existing five-choice guest limit correctly opens sign-in; no new hosted guest choice was saved, so fresh thank-you playback was verified locally rather than through that gated session. Production checks are read-only: its existing 12-opinion account, the new controls at all four widths, zoom, sharing and the unchanged phone homepage. No application console errors; existing third-party Turnstile iframe diagnostics remain without visible failure. No hosted vote, account, upload, report, purchase, generation or email was created. Viewport overrides were reset and temporary test tabs closed. Physical-device testing is not claimed.

See RELEASE.md for Worker receipts and rollback points.


## N37 contained photo arrows — released, 9 December 2026

Source `82633de20795d1db1edffc8af7df2b3abe17c8b6` is verified on staging and production. The change page adds a bold curved arrow fully inside each photo-preference pill: Original on the left, Proposed change mirrored on the right, and no arrow on No preference. The existing icon set supplies the shape. Icons use 22px on desktop and 18px in compact controls; the smallest layout puts them beside the face above the label. They mute with unselected results and add no layout height or interactive target. Photos still open zoom; the three choices, Arcade reactions, percentages and 25 thank-yous are unchanged. Homepage, uploader previews, Meta Ads and unrelated billing work are excluded. No dependency, API, voting-rule, provider or schema change.

A clean installation, 139 core tests, four human-verification tests, all 13 disposable HTTP suites, TypeScript, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48472993219) pass. Staging passed before production. All 64 served assets on each host match identical manifests. Health, public photos, missing-change handling and private admin/mail protections pass. Runtime settings, saved-record hashes/counts, migration ledgers and foreign-key integrity are unchanged. No migration ran; public inventory remains 122 staging / 123 production changes.

In-app browser checks covered 320px and 390px phones, 768px tablet and 1280px desktop on both hosts. The arrows stay inside aligned pills without overlapping faces or text or causing horizontal overflow. Staging saved results retain percentages, locked choices and muted arrows at all four widths. Original/proposed photo zoom opens, reaches 125% and closes; production sharing opens and closes without sending. Both homepages have no arrows. Live production was checked without casting new votes or making purchases. Local repeat-voting checks exercised all three choices, keyboard selection, reactions and rotating thank-yous. No application console errors appeared; production logged only obfuscated third-party Turnstile debug messages. Temporary viewport overrides were reset and verification tabs closed; the three local preview tabs remain available.

See RELEASE.md for Worker receipts and rollback points.
