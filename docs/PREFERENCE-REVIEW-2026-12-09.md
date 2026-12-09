# Preference voting: local review

Lance authorized the complete local conversion on 9 December. The website is ready for review. Queued creative remains at the earlier layout and awaits Lance's ad feedback, including adapting to the latest below-photo pill placement. Lance subsequently approved the website release through staging and production on 9 December; the release is complete as `0b0cfad`, with migration and data preservation verified on both hosts. Remote Meta drafts and the external creative gallery remain out of scope.

## Review the journey

Run `npm run build`, then `node --experimental-strip-types scripts/preview-preferences.mjs`. Start at [the local review index](http://localhost:3492/__review).

1. The homepage teaches the same photo preference interaction and reveals illustrative results inline.
2. A visitor opens either photo to zoom without voting. Three equal-height pills in one row below the photos cast the vote, with No preference in the middle. The reaction, photo pulse and percentage reveal begin together. Their first choice locks, while zoom stays available.
3. After five guest opinions, sign-in saves the eligible choices once. The profile appears after eight saved opinions, and ten unlocks uploading.
4. Creators see total opinions and their current target, three preference cards, and private audience groups. Shared results retain counts; voter pills remain compact.
5. The uploader's Preview uses the same photo/pill layout. A normal manual upload, replacement and confirmation follow the existing flow.
6. Per-change sharing retains the exact destination. Opinion cards ask for a preference; result cards show three percentages and counts.

The review harness uses the real built application and Worker with disposable D1/R2, local email and mock verification. It has no payment or image-generation credentials and blocks external provider calls. Sign in as `creator@example.test` to review creator results; obtain the code from the local inbox linked below the footer. Other addresses start fresh voters. Restarting resets only this harness. Use the local Repeat voting control after signing in to replay reactions without saving another opinion.

## Conversion

Migration `0028_photo_preferences.sql` combines negative ratings as Original photo (-1), neutral as No preference (0), and positive ratings as Proposed change (+1). Baselines become `[a+b,c,d+e]`. Total votes, vote timestamps, participation rewards and completion-email history remain unchanged. The database rejects other values and prevents changing the first choice. No recovery/archive tables are added. The matching release migration is applied once on staging and production; exact converted counts and unchanged totals, progress and other saved records are verified.

Existing guest storage and already-issued sign-in links undergo the same mapping. API routes, sharing URLs, the ten-opinion unlock, automatic five-for-five target increases, one-live-change rule, billing and AI generation retain their existing contracts.

## Email review

| Surface | Files reviewed | Outcome |
| --- | --- | --- |
| Three founder completion variants | `worker/completionEmailTemplate.ts`, `worker/completionEmails.ts` and completion tests | Subjects, preheaders, HTML/plain text, achieved target and private-results destination work with preferences. Copy retained. All three have local rendered previews. |
| Sign-in link and code, email-change code and notice | `worker/email.ts`, `worker/emailChange.ts`, `worker/onboarding.ts` | No five-choice language or rating graphic. Branded images remain appropriate. Signed guest choices map to the new model; auth destinations and credential expiry remain unchanged. |
| Contact notifications | `worker/contact.ts` | No rating-dependent copy or result destination. Unchanged. |
| Billing/receipts | `worker/billing.ts`, account purchase UI | The AI product, price and receipt links are unrelated to the vote scale. No change needed. Stripe-managed receipt templates/settings were not opened or modified in this local pass. |

No email was sent to an external address. Tests verify conversion does not alter prior completion sends. The three rendered previews link to the actual revised private results page on localhost.

## Queued Meta creative

The saved 8 December draft inventory identifies ten static ads, C31–C40, across five approved photo pairs. It is a saved inventory, not a fresh claim about Ads Manager state. Lance confirmed no ads are live.

Local replacements are in `private/queued-preference-ads-2026-12-09/` in this worktree. Open [the local gallery](http://localhost:3492/__review/ads/). Each replacement preserves its pair, crop, approved branding and exact-change destination, with two gray photo pills and No preference. C31/33/35/37/39 ask “Which do you prefer?”; C32/34/36/38/40 ask “Which look gets your vote?”. No result percentages are invented in the ads.

`queued-updates.json` pairs each new PNG/SVG with its saved draft ID, approved primary text/headline, local review destination and unchanged production destination. The five exact destination IDs are represented by disposable local fixtures, so gallery links can be followed into the revised voting UI. Earlier unused explorations remain historical files.

All ten PNGs are 1440 × 1800. `render-report.json` records text bounds, file sizes and fit checks; every export passes. Rebuild locally with `python3 build.py` then `node render.mjs` from that folder using the existing assets/fonts and renderer. The private source photos and exports are not committed. No Meta update, upload, ad launch, spend or external-gallery publication occurred.

## Review boundary

The obsolete standalone prototype and five-response controls/bars are removed from the application. The existing reaction artwork remains available for milestone dialogs and source provenance. No dependencies were added. Detailed automated and browser evidence is recorded in `design-qa.md`. The website release is complete; deployment evidence is recorded in RELEASE.md. Remote ad-draft replacement remains deferred.
