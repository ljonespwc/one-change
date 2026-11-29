# One Change — local build verification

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


### 28 November 2026 — Shared-link homepage return fix

The homepage rejected shared change URLs with SMS/social tracking parameters and sent visitors to the general feed. It now validates the comparison path separately, preserves the requested results view, and discards unrelated query parameters from the return destination. External URLs and unrelated routes remain rejected.

Local fresh Chrome Incognito checks passed tracked comparison → Meet OneChange → hero return button, tracked results → Meet OneChange → lower return button, and the plain comparison control. The requested comparison/results destination was retained with no captured console errors or votes cast. Three regression tests cover these paths and invalid destinations. Lance authorized committing, pushing and deploying only this fix; premium AI/Stripe work, publication settings and stored data are excluded. All 68 isolated-release tests, both environment builds and exact-source GitHub CI passed, including nine disposable HTTP suites. Staging and production serve all 62 assets byte-for-byte. Runtime settings, migration ledgers and public comparison records/counts match their pre-release snapshots. No hosted migration or data write was performed.


Production fresh Chrome Incognito verification passed the original SMS/UTM link → Meet OneChange → hero Back to this change, returning to the beard-removal comparison rather than Tina/the general feed. A second fresh Incognito session passed the social-tracked public-results link → Meet OneChange → lower return button, preserving ?view=results with loaded original/proposed photos and the same results. A plain comparison return control also passed. No captured console errors or hosted vote/account/email/upload submissions. Test sessions were closed, preserving the user's normal browser sessions. Source 6078bdf is active at 100% in both environments. Final result: passed in production.


### 28 November 2026 — Homepage question wrapping


Moved the right-margin reset from the 700px breakpoint to the existing 1100px badge-clearance breakpoint. At the reported 1086px viewport, the heading now has 433px instead of 313px; Mike's full question fits on one centred line. Added text-wrap: balance so the longer Dalia question and other wrapped headings form balanced lines rather than leaving a final word alone. Desktop badge clearance above 1100px is preserved.

Exercised all five actual example controls at 1440, 1101, 1100, 1086, 1001, 1000, 850, 701, 700, 390 and 320 CSS pixels: 55 final cases, all at the requested width. No horizontal page overflow, heading overflow, badge/heading overlap or unloaded pair images; no captured console errors. Desktop Mike/Dalia and phone Dalia screenshots were visually inspected. The temporary viewport override was reset, and the local homepage was left open with Mike selected. Evidence is in the chat workspace's artifacts/homepage-question-wrap-20261128/ (viewport-checks.json and three JPEGs).

TypeScript/Vite build and diff whitespace check pass. File hashes confirm the only changed canonical files are src/homepage.css, SPEC.md and design-qa.md; pre-existing AI/Stripe work and Cloudflare files remain unchanged. The separate human-voting worktree and its browser tabs were not modified. Lance approved the result and authorized an isolated commit, push and deployment. No database changes are required. Final result: passed locally; hosted checks are recorded in RELEASE.md.


Production verification: all five questions passed at 1440, 1101, 1100, 1086, 700, 390 and 320 CSS pixels (35 cases), with loaded images, no page/heading overflow, no badge overlap and no captured console errors. The reported 1086px Mike heading fits on one line using 433px. Temporary viewport sizing was reset. All 71 unit/configuration checks, both builds and exact-source CI including ten disposable HTTP suites passed. Both environments serve all 62 assets byte-for-byte; runtime settings, migration ledgers and public comparison records are preserved. Source 97dda77 is live at 100%. No hosted data write. During the release, the existing local preview returned Cannot GET /index.html and Parent environment not initialized; restarting its Vite process restored both in-app tabs without changing source. Final result: passed in production.
