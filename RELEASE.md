# Cloudflare release runbook

## Analytics configuration recovery — 20 December 2026

Cloudflare settings-only updates restored `ANALYTICS_ENVIRONMENT`, `POSTHOG_PROJECT_TOKEN`, `META_TRACKING_ENABLED` and `META_PIXEL_ID` from the matching pre-navigation version. Staging also recovered its own `META_TEST_EVENT_CODE`. No application upload or migration was necessary. All other active bindings were preserved.

| Environment | Active Worker at 100% | Previous Worker with tracking off |
| --- | --- | --- |
| Staging | `133ac758-bf94-4434-9791-3ee57a9911da` | `f2ff4932-2d4d-4245-a24b-a8a3f08777e8` |
| Production | `88dbd27c-4925-485f-984f-acd4e7bb1cfc` | `bf97f7dc-4ab3-4eb0-a2f4-8bb4f5ce3da8` |

The health, routing and 73 asset checks passed on both hosts. PostHog returned tagged browser pageviews from both. The isolated conversion test received successful PostHog and Meta test responses. Use the [analytics release checks](ANALYTICS.md) on every release, including after a rollback.

## Give opinions — 19 December 2026

[Source `06fa253`](https://github.com/ljonespwc/one-change/commit/06fa253502488a8cffddac40f18ad945b94e809e) passed [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50547754691). Give opinions now pairs with Get opinions in the navigation and on links into the voting feed.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `f2ff4932-2d4d-4245-a24b-a8a3f08777e8` | `d1527346-a6fc-4669-8af6-3e33e8042361` |
| Production | `bf97f7dc-4ab3-4eb0-a2f4-8bb4f5ce3da8` | `0717eb52-c102-4267-89a8-f85bbc7cec11` |

Staging passed before production. Both hosts served all 73 checked assets byte for byte. Neither database needed migrations. The previous Worker versions above are the rollback targets.

## Current and past results — 19 December 2026

[Source `e83ccfb`](https://github.com/ljonespwc/one-change/commit/e83ccfb60bee3f8f5e4b78d2b0c42a91b2a3e3c1) passed [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50515837173). Your results now shows live votes beside the photos. Archived changes keep their own private results. Refresh confirms a successful update even when the total stays the same.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `d1527346-a6fc-4669-8af6-3e33e8042361` | `b73d44e6-251e-488a-83e8-42a78ef9443c` |
| Production | `0717eb52-c102-4267-89a8-f85bbc7cec11` | `49683e95-268c-4bfa-b7e1-e53e362c20f1` |

Staging passed before production. An initial production stylesheet request briefly returned the previous HTML during propagation. The repeat asset check and a separate direct fetch passed. Both hosts served the same 73 verified assets. The results checks used simulated owner responses. Public browsing, privacy and access controls passed. Configuration, migration history through 0030, seed totals and saved votes matched the pre-release checks. No migration was needed. Use the previous Worker above for rollback.

## Navigation and unanswered pairs — 19 December 2026

[Source `5f27e26`](https://github.com/ljonespwc/one-change/commit/5f27e26dda50cb5935998ec8d83b2e85d8481d9f) passed [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50512732480). Returning to Give an opinion restores the unanswered pair. Get opinions renders while an existing draft restores, and Your results can show the previous list while updating.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `b73d44e6-251e-488a-83e8-42a78ef9443c` | `11538e9e-5095-4bd9-be63-1d213cc7fc08` |
| Production | `49683e95-268c-4bfa-b7e1-e53e362c20f1` | `cc0e9d98-21e8-41db-8748-9233290fb218` |

Staging passed before production. All 73 public assets matched on each host. Public voting pages, install guidance, access controls and simulated account navigation passed. Configuration, migration ledger through `0030_vote_timing.sql`, seeded counts and saved votes were unchanged. No migration was needed. Roll back to the previous Worker above if required.

## Silk contrast — 19 December 2026

[Source `65f6ed6`](https://github.com/ljonespwc/one-change/commit/65f6ed6c02a719f55189f9258d6fd3ce28d6c49a) passed [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50509176813). Four CSS files apply the chosen 30% white layer to the background and improve contrast across the app. The comparison controls remain local.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `11538e9e-5095-4bd9-be63-1d213cc7fc08` | `4f3b24df-5a56-4fee-98f0-e5b10ae0b750` |
| Production | `cc0e9d98-21e8-41db-8748-9233290fb218` | `592fdf3f-fdf1-4109-b228-920abfc633c4` |

All 153 automated tests and 13 HTTP suites passed locally. Chromium, Firefox and WebKit passed 240 screen checks across 12 viewport sizes, plus framing and draft restoration. Staging passed before production. Both hosts served all 73 expected assets. Checked the background, public voting pages, install guidance, standalone launch and private access controls. Creator checks used simulated account data. Runtime settings, vote totals and the migration ledger through `0030_vote_timing.sql` stayed unchanged. Use the previous Worker for the relevant environment to roll back.

## Silk — 18 December 2026

[Source `aef63aa`](https://github.com/ljonespwc/one-change/commit/aef63aacaf5702009acaf71569b37df6a3011c04) passed [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50416003386). Staging passed before production. All 73 public assets matched on both hosts.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `4f3b24df-5a56-4fee-98f0-e5b10ae0b750` | `13e86c9a-de7b-457c-8fe7-165a82cfab3f` |
| Production | `592fdf3f-fdf1-4109-b228-920abfc633c4` | `b44708fa-69b9-41bb-a90e-3af556d9abd6` |

Verified public voting pages, install guidance, standalone launch and access controls. Checked photo framing and results with simulated account responses. Runtime settings, vote totals and the migration ledger through `0030_vote_timing.sql` were unchanged. Roll back to the previous Worker above if needed.

## Stable app shortcut — 18 December 2026

[Source `f84e70a`](https://github.com/ljonespwc/one-change/commit/f84e70a06948aa98c3db25acf9d94a979d414577) passed [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50402142153). The shortcut stays beside the logo on desktop and at the top of the mobile menu, including on Get opinions. The app protects unsaved changes before showing a prompt.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `13e86c9a-de7b-457c-8fe7-165a82cfab3f` | `d7987ed9-658c-48f8-8694-330b0026e0ab` |
| Production | `b44708fa-69b9-41bb-a90e-3af556d9abd6` | `a2c6bd5a-b198-4c0c-bb59-f1cabb4ff841` |

Locally, 149 core tests, four human verification tests, 13 HTTP suites and 47 browser scenarios passed. Additional route checks compared navigation positions across voting, creation and results in five viewports. The unsaved photo check confirmed that saving restores the pending native offer.

Staging passed before production. Both hosts matched all 72 assets and passed Chrome, simulated iPhone and Facebook, and standalone checks. Settings, vote fingerprints and the migration ledger through `0030_vote_timing.sql` were unchanged. Roll back to the previous Worker above if needed. Private evidence is in `.wrangler/release-checkpoints/2026-12-18-handy/`.

## Home Screen and Dock installation — 18 December 2026

[Source `691b1c6`](https://github.com/ljonespwc/one-change/commit/691b1c6fa3d954588144339444524369e12aa802) passed [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50393137516). Staging passed before production. All 72 assets matched on both hosts. The manifest and worker served the expected MIME types. Both databases stayed at `0030_vote_timing.sql`. Runtime settings, integrity, comparison totals and vote fingerprints were unchanged. Production retained 1,642 starter opinions on the seed collection and all 188 individual vote records across the site.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `d7987ed9-658c-48f8-8694-330b0026e0ab` | `3f5fd380-6e25-4996-a70b-07c1f286295c` |
| Production | `a2c6bd5a-b198-4c0c-bb59-f1cabb4ff841` | `83bf83f6-2f22-4cb3-838b-61689f75ba09` |

Local validation covered 148 core tests, four human-verification tests, 13 disposable HTTP suites, 47 UI scenarios with 86 layout measurements, 19 Chrome HTTPS checks and 96 worker checks. Offline retry retained email continuation fragments. A disposable Worker verified guest voting, manual Next, saving from the guide, and signing in with a code through Your results. Each flow claimed one vote and kept it on reload.

On each host, Chrome passed installation eligibility, service worker activation, public voting page rendering, simulated iPhone and Facebook guides and standalone launch. No live votes or sign-ins. Physical installation and cross-browser cookie transfer remain device checks. From a shared comparison, install, reopen from the icon, then verify the feed, email code and account results. Try offline launch and retry with the network restored.

Rollback uses the prior Worker version for the affected environment. No database rollback is required. Private evidence is under `.wrangler/release-checkpoints/2026-12-18-install/`.

## Relay voting reactions — 17 December 2026

[Source `badf67a`](https://github.com/ljonespwc/one-change/commit/badf67a746b7a51cd85cb1ed72dbe64a4b0916a9) passed [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50239094508). Staging passed before production. Both Workers use the same 64 client assets and retain their existing runtime settings. Both databases remain at `0030_vote_timing.sql`. The release includes no migration, dependency change, local comparison controls, billing work or ad work.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `3f5fd380-6e25-4996-a70b-07c1f286295c` | `9c779bf5-dcc1-4355-94b4-bc09e36c9152` |
| Production | `83bf83f6-2f22-4cb3-838b-61689f75ba09` | `964f4b2e-15b5-4da8-a656-d0d7f98f221b` |

To roll back, restore the previous Worker for that environment and repeat the public, access and asset checks. No database rollback is needed. The private local checkpoint is `.wrangler/release-checkpoints/2026-12-17-relay/`. See [browser and regression checks](design-qa.md).

## Comparison loading and cleanup — 17 December 2026

[Source `e5a8a99`](https://github.com/ljonespwc/one-change/commit/e5a8a991c07313bde4eb1e951aa1f047a1d4c565) passed [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50186955983). The deployment used the tested source tree and preserved runtime variables. Staging passed before production. Both environments stayed on `0030_vote_timing.sql`. No migration, dependency, billing or ad changes were included.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `9c779bf5-dcc1-4355-94b4-bc09e36c9152` | `a66ce338-b803-4286-bf22-c93741039b04` |
| Production | `964f4b2e-15b5-4da8-a656-d0d7f98f221b` | `b58c4711-dce8-40c9-93a1-b033624aa7d2` |

For rollback, restore the previous Worker version in the affected environment and repeat the public, access and asset checks against that version. The database schema is unchanged. The local ignored checkpoint is `.wrangler/release-checkpoints/2026-12-17-cleanup-performance/`.

## Laptop voting, manual Next and creator decision times — 17 December 2026

Lance approved N38–N40 for staging and production. [Source `a451897`](https://github.com/ljonespwc/one-change/commit/a451897676d8090798579839091b24e963efe48f) includes the voting and results changes from `0bd6bff` and removes the last unused photo-overlay animation call. The separate checkout, advertising and paid boost work remains outside this release. [GitHub checks](https://github.com/ljonespwc/one-change/actions/runs/50183823847) passed for the deployed commit.

| Environment | Active Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `a66ce338-b803-4286-bf22-c93741039b04` | `a28086fd-da68-4b88-9a5d-c895011c67a4` |
| Production | `b58c4711-dce8-40c9-93a1-b033624aa7d2` | `5dffac07-5355-4d54-b1d9-334c74b00f15` |

Both hosted D1 databases had migrations 0001–0029. Only `release-migrations/0030_vote_timing.sql` ran, first on staging, then on production after staging passed. The nullable `votes.response_ms` preserves historical votes without assigning synthetic times. Eligible new votes can record elapsed milliseconds. Only aggregate timing appears in the private results for one change. Local session data and preview fixtures stayed off both hosts.

Before each migration we saved a private D1 recovery bookmark. After migration and again after deployment we verified the migration ledger, foreign keys, original vote totals by change and rating, public comparisons, application record counts, database triggers and runtime settings. Existing votes had no timing values at migration. The previous Worker passed health checks on the new schema. The final application passed 142 core tests, four human-verification tests and 13 local Worker HTTP suites. All 64 served assets on each host matched the same client build. Health, private access controls, missing changes, photos, link previews and analytics configuration passed. See [browser checks](design-qa.md).

Private release receipts and recovery bookmarks are in `.wrangler/release-checkpoints/2026-12-17-voting-and-creator-times/` in the canonical checkout. To revert code, use the previous Worker for the relevant environment and retain the nullable column. A database restore can discard subsequent votes and requires a separate recovery decision.

## Contained photo-preference arrows — released, 9 December 2026

Lance approved the desktop, phone and tablet previews and authorized commit, GitHub push, staging and production release. Source [`82633de`](https://github.com/ljonespwc/one-change/commit/82633de20795d1db1edffc8af7df2b3abe17c8b6).

The change page adds a bold curved arrow fully inside each photo-preference pill: Original on the left, Proposed change mirrored on the right, and no arrow on No preference. The existing icon set supplies the shape. Icons use 22px on desktop and 18px in compact controls; the smallest layout puts them beside the face above the label. They mute with unselected results and add no layout height or interactive target. Photos still open zoom; the three choices, Arcade reactions, percentages and 25 thank-yous are unchanged. Homepage, uploader previews, Meta Ads and unrelated billing work are excluded. No dependency, API, voting-rule, provider or schema change.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `a28086fd-da68-4b88-9a5d-c895011c67a4` | `b8b739a3-1bff-4aa6-8d00-e3287ecfd377` |
| Production | `5dffac07-5355-4d54-b1d9-334c74b00f15` | `adf9f72c-2c4d-41b6-b8db-6b5b026c134c` |

A clean installation, 139 core tests, four human-verification tests, all 13 disposable HTTP suites, TypeScript, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48472993219) pass. Staging passed before production. All 64 served assets on each host match identical manifests. Health, public photos, missing-change handling and private admin/mail protections pass. Runtime settings, saved-record hashes/counts, migration ledgers and foreign-key integrity are unchanged. No migration ran; public inventory remains 122 staging / 123 production changes.

In-app browser checks covered 320px and 390px phones, 768px tablet and 1280px desktop on both hosts. The arrows stay inside aligned pills without overlapping faces or text or causing horizontal overflow. Staging saved results retain percentages, locked choices and muted arrows at all four widths. Original/proposed photo zoom opens, reaches 125% and closes; production sharing opens and closes without sending. Both homepages have no arrows. Live production was checked without casting new votes or making purchases. Local repeat-voting checks exercised all three choices, keyboard selection, reactions and rotating thank-yous. No application console errors appeared; production logged only obfuscated third-party Turnstile debug messages. Temporary viewport overrides were reset and verification tabs closed; the three local preview tabs remain available.

Private scope snapshots, logs, manifests, data/settings fingerprints and deployment/browser receipts are in `.wrangler/release-checkpoints/2026-12-09-contained-arrows/` in the contained-arrows-release worktree. The previous Workers above are code rollback points; no database rollback is needed. This documentation follow-up changes no deployed application code.

## Pressable voting controls and rotating thank-yous — released, 9 December 2026

Lance approved the final local treatment and authorized commit, GitHub push, staging and production release. Source [`51bed66`](https://github.com/ljonespwc/one-change/commit/51bed661b26ff9a9128a63e67ffd0fe6c2ccc447).

The change page now has lightly coloured, raised blue/gold/purple preference pills and coloured faces before selection. Chosen colour strengthens and the other choices mute when percentages appear. The Help me decide label and heart are removed, retaining the compact 14px desktop / 12px phone photo-to-button gap. One of 25 approved emoji thank-yous appears over the photo pair for 2.6 seconds alongside Arcade Selection. Messages shuffle across changes in the same tab without repeating until the set is used, including no immediate repeat between sets. Replays cancel the prior animation; reduced motion shows a static acknowledgement. The overlay adds no layout height and does not intercept taps. Homepage and uploader previews retain their existing treatment. Voting rules, API, schema and providers are unchanged. Meta Ads and unrelated billing work are excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `b8b739a3-1bff-4aa6-8d00-e3287ecfd377` | `3f800fa1-3ff4-451b-b0ab-f693fa146241` |
| Production | `adf9f72c-2c4d-41b6-b8db-6b5b026c134c` | `9f64fcb0-4e4a-4625-869c-1558f0ac4468` |

A clean installation, 139 core tests, four human-verification tests, all 13 disposable HTTP suites, TypeScript, both builds and [exact-source GitHub CI](https://github.com/ljonespwc/one-change/actions/runs/48467874699) pass. Staging passed before production. All 64 served assets on each host match identical build manifests. Health, public photos, missing-change handling and private admin/mail protections pass. Runtime settings, complete saved-record hashes/counts, migration ledgers and foreign-key integrity are unchanged. No migration ran; public inventory remains 122 staging / 123 production changes.

Local browser checks cover all three choices, keyboard use, ordinary locking, rapid replay, zoom, reduced motion and all 25 messages at 320px. The thank-you and percentages do not change row height. Hosted staging checks cover the before-vote and retained-choice layouts at 1280/768/390/320px, loaded faces, compact gaps, zoom to 125%, and homepage locking/reset when switching examples. The existing five-choice guest limit correctly opens sign-in; no new hosted guest choice was saved, so fresh thank-you playback was verified locally rather than through that gated session. Production checks are read-only: its existing 12-opinion account, the new controls at all four widths, zoom, sharing and the unchanged phone homepage. No application console errors; existing third-party Turnstile iframe diagnostics remain without visible failure. No hosted vote, account, upload, report, purchase, generation or email was created. Viewport overrides were reset and temporary test tabs closed. Physical-device testing is not claimed.

Private scope snapshots, manifests, logs, data/settings fingerprints and deployment/browser receipts are in `.wrangler/release-checkpoints/2026-12-09-pressable-voting/` in the pressable-voting-release worktree. The previous Workers above are code rollback points; no database rollback is needed. This documentation follow-up changes no deployed application code.

## Intent replaces personal style — released, 9 December 2026

Lance approved the local question and authorized commit, GitHub push, staging and production release. Source [`5642291`](https://github.com/ljonespwc/one-change/commit/564229152eafef085c8de29efe7eea07439817de) asks **Are you considering a change of your own?** with **Yes**, **Maybe**, and **I’m just here to vote** in both onboarding and Your account. Existing age/gender remain prefilled; intent starts unanswered. The account fields align when the longer label wraps. Creator group results retain Gender and Age; intent is not exposed as a breakdown. Meta Ads, unrelated billing fixes and other pending backlog documentation are excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `3f800fa1-3ff4-451b-b0ab-f693fa146241` | `5134cbab-2654-430a-93fa-a522150531ee` |
| Production | `9f64fcb0-4e4a-4625-869c-1558f0ac4468` | `449003c1-30c9-4db9-9c05-6f054a7f2a57` |

Migration `0029_change_intent.sql` adds nullable `change_intent` with the three valid answers and updates the existing atomic ninth-opinion guard. It does not reinterpret or overwrite `personal_style`, `country`, age or gender. Before/after hashes preserve all existing profiles, votes, comparisons, participation, qualifying votes, purchases, completion-email records, generation drafts and outputs. All existing intent answers remain null. Production retains six accounts, 164 saved votes, 124 stored changes and one purchase; staging retains two accounts, zero votes, 125 stored changes and one purchase. Public inventory remains 123 production / 122 staging. Prior migration ledgers and foreign-key integrity pass. Runtime settings, bindings, credentials and provider/access flags are unchanged. Recovery bookmarks were saved before each migration.

A clean installation, 137 core tests, four human-verification checks, all 13 disposable HTTP suites, TypeScript, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48433624702) pass. Staging passed before production. All 64 served assets per host match identical manifests; health, public photos, missing-change handling and private admin/mail protections pass.

Local browser/testing covers required-answer validation, all three values, returning users, old-answer preservation, resume after the profile gate, group privacy and responsive account layout. Hosted staging checks cover signed-out account/sign-in/navigation; no signed-in staging session was available. Production’s existing signed-in account retains its earlier age/gender, 12 opinions and posting access while showing the blank new question. Account layout passes at 1280/768/390/320px and Your results navigation works. No hosted profile answer, vote, account, upload, report, payment, generation or email was submitted for verification. Production has no console errors; staging has known third-party Turnstile iframe diagnostics without a visible failure. Physical-device testing and a fresh hosted profile save are not claimed.

Private evidence is under `.wrangler/release-checkpoints/2026-12-09-intent-question/` in the intent-question-release worktree. Code rollback alone to the previous Worker would leave the new intent guard with the old style form: use a forward fix, or explicitly coordinate a compatible guard and code rollback while retaining the added column and answers. Do not restore the database merely to roll back the form. This documentation follow-up changes no deployed application code.

## Centered voting controls and removal of Skip — released, 9 December 2026

Lance approved the local before/after layouts and authorized commit, push and release through staging to production. Application source `8bc5f7ecf9c51a2fac52da3ccc1a7bf80f146cb4` removes Skip, its handler/state and the five-skip reminder. The full “Send this change to a friend” link stays centered at every size. Before voting, the invitation follows sharing without reserved navigation space. After a choice, the original-size centered Next change button adds one 84px row; owners and local Repeat voting retain Next. Routine Checking/Saving remains inline and accessible. No vote-rule, animation, billing, analytics, provider or schema change. Meta Ads and unrelated canonical billing/documentation work are excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `5134cbab-2654-430a-93fa-a522150531ee` | `28f24a51-cd66-4d7b-b273-3dcbd4dc5174` |
| Production | `449003c1-30c9-4db9-9c05-6f054a7f2a57` | `fcddd191-70d2-4478-8992-6958f4552595` |

Clean installation, 136 core tests, four human-verification checks, all 13 disposable HTTP suites, TypeScript, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48424727017) pass. Staging passed before production. All 64 served assets per host match identical build manifests. Health, public photos, private admin/mail protection and unavailable-change handling pass. Runtime settings, stored-record hashes/counts, migration ledgers and foreign keys are preserved. No migration was needed; public inventory remains 122 staging / 123 production changes.

Local browser checks cover both states at 1280/768/390/320px, keyboard selection, first-choice locking, sharing before/after, and Next loading a fresh unvoted comparison. The invitation stays mounted; adding Next creates the one intended 84px position change with no extra Saving row. Staging verifies both layouts at all four widths using an existing browser-only guest choice, sharing before/after, zoom to 125%, and the correct sign-in gate when Next follows five guest choices. Production verifies the unvoted layout at all four widths with its existing 12-opinion account, sharing, zoom to 125% with Escape dismissal, unavailable-change recovery and the unchanged phone homepage. Sharing is centered, no Skip/empty navigation row remains before voting, and there is no horizontal overflow. No production vote was submitted; post-vote UI was covered locally and on staging. No hosted account, draft, upload, report, payment, generation or email was created. No application console errors; known third-party Turnstile iframe diagnostics remain without a visible failure. Physical-device testing is not claimed. Temporary viewport overrides were reset and test tabs closed.

Private snapshots, scope checks, manifests, CI/build logs and browser/deployment receipts are in `.wrangler/release-checkpoints/2026-12-09-centered-voting/` in the centered-voting-release worktree. The previous versions above are code rollback points; no database rollback is needed. This documentation follow-up does not change deployed application source.

## Upload-unlock banner copy and mobile spacing — released, 9 December 2026

Lance approved the local copy and compact phone layout and authorized release through staging to production. Source `990fd4d0ca1453a2409db8be32a043bac02989f4` changes the unlocked/no-live-change banner to “You’ve unlocked free posting.”, “Get opinions on a change you’re considering.” and the text-style action “Create my change”. Desktop/tablet retain the action alongside the copy. At 600px and below it sits directly beneath the copy with no extra row gap and a 32px target, making the banner 22px shorter than the initial local revision. Existing unlock rules, creator tracker, CTA handler, lower invitation, voting and providers are unchanged. Unrelated billing/campaign work is excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `28f24a51-cd66-4d7b-b273-3dcbd4dc5174` | `12673c66-0c58-4c78-8546-52cb66287c94` |
| Production | `fcddd191-70d2-4478-8992-6958f4552595` | `cd493b00-840f-4f2c-b111-bcc3c66128c5` |

Clean installation, 136 core tests, four human-verification checks, all 13 disposable HTTP suites, TypeScript, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48397421808) pass. Staging passed before production. All 64 served assets on each host match identical build manifests. Health, public images, missing-change handling and private admin/mail protections pass. Runtime settings, saved-record hashes/counts, migration ledgers and foreign keys are preserved. No migration; public inventory remains 122 staging / 123 production changes.

Local browser checks cover unlocked, locked countdown and active-creator tracker states. Staging browser checks cover 1280/768/390/320px guest layouts, the existing upload gate, retained locked guest choice and zoom; staging had no unlocked signed-in account. Production's existing 12-opinion account verifies the new unlocked copy and CTA at all four widths: no overflow, 44px desktop/tablet action, 32px phone action and zero layout gap above it. The stable 80px voting-navigation row and lower invitation remain intact, and zoom works. No application console errors. Hosted checks were read-only; no vote, draft, upload, account, report, payment, generation or email was created. CTA routing was reviewed in source and remains unchanged; the uploader was not opened during these checks. Physical-device testing is not claimed.

Private snapshots, manifests, CI/build logs and browser/deployment receipts are in `.wrangler/release-checkpoints/2026-12-09-unlock-banner/` in the unlock-banner-release worktree. The previous versions above are code rollback points; no database rollback is needed. This documentation follow-up changes no deployed source.

## Persistent voting invitation and stable feedback — released, 9 December 2026

Lance approved the local layout and authorized commit, push and deployment through staging to production. Source `d4260fa4cff5dd32cae2a58a06479bd628dd3e3f` keeps the invitation mounted before voting, through saving/results and between changes. Sound, Report and local Repeat voting sit below it. Skip/Next share an 80px navigation row; routine Checking/Saving feedback appears inside the disabled button and accessible status without adding vertical space. Required verification, errors and retry controls remain visible. Banner copy, voting rules, Arcade reactions, providers, data and schema are unchanged. Unrelated billing/campaign work is excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `12673c66-0c58-4c78-8546-52cb66287c94` | `5788aa4c-4e11-4365-b56c-0e01ab7b4b29` |
| Production | `cd493b00-840f-4f2c-b111-bcc3c66128c5` | `8d37cca1-ec43-4ce8-947f-f10ed99ccce6` |

Clean installation, 136 core tests, four human-verification checks, all 13 disposable HTTP suites, TypeScript, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48392766028) pass. Staging passed before production. All 64 served assets per host match; staging and production manifests are identical. Health, public photos, unavailable-change handling and private admin/mail protection pass. Runtime settings, saved-record hashes/counts, foreign keys and migration ledgers are preserved. No migration was run; public inventory remains 122 staging / 123 production changes.

Local authenticated voting, guest voting and reduced-motion keyboard voting showed no banner displacement through checking/saving/results. Hosted browser checks pass at 1280/768/390/320px with no overflow, an 80px navigation row and controls below the invitation. Staging guest voting retained the same banner element and position, locked the choice and survived reload; Next retained the banner during loading. Zoom, Sound, Report and the invitation unlock dialog work. Production checks were read-only: the existing account showed 12 opinions, zoom reached 125%, Report opened/dismissed, and the homepage retained its existing layout with no Arcade nodes or broken images. No application console errors were captured. No hosted server vote, account, report, upload, purchase, generation or email was created. Physical-device testing is not claimed.

Private snapshots, manifests, CI/build logs, deployment receipts and browser observations are in `.wrangler/release-checkpoints/2026-12-09-stable-voting/` in the stable-voting-release worktree. Previous versions above are code rollback points; no database rollback is needed. This documentation follow-up changes no deployed source.

## Arcade Selection and consistent photo outlines — released, 9 December 2026

Lance selected Arcade Selection and authorized production release and disposal of the motion study. Source `40c936f413b7a374311d396591efa382c57c5e48` brings corner brackets, a brief sheen/photo pulse, four sparkles, button bounce and face response to the change page. Effects start together without delaying percentages. No preference animates its own pill while both photos remain still. Old halo code is removed; reduced motion stays static. Homepage and upload selection behavior is unchanged. The shared photo frame loses its solid bottom shadow everywhere, retaining one uniform outline. No demo image-spacing workaround, dependency, server, schema or paid-provider change is included. Unrelated billing/campaign work is excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `5788aa4c-4e11-4365-b56c-0e01ab7b4b29` | `4ccd5cb6-b89d-4205-bd68-09c69352329b` |
| Production | `8d37cca1-ec43-4ce8-947f-f10ed99ccce6` | `b46441c2-6734-4ad4-bcfc-fd1cef77a75c` |

Clean installation, 136 core tests, four human-verification checks, all 13 disposable HTTP suites, TypeScript, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48385059217) pass. All 64 served assets per host match the build and the two manifests are identical. Health, public photos, missing-change recovery and private admin/mail protection pass. Runtime settings, data hashes/counts, foreign keys and migration ledgers are preserved. No migration; public inventory stays 122 staging / 123 production changes.

Local browser coverage includes every choice, same-choice replay, rapid-tap cancellation, same-frame effect starts, neutral stationary photos, reduced motion, keyboard activation, zoom, Next navigation, homepage locking/reset and the real uploader's desktop/Phone Preview. Local and hosted layouts pass at 1280/768/390/320px. A staging guest choice verified effects, first-choice locking and refresh persistence without saving a server vote. Production verification was read-only: existing ten-opinion account, responsive change page, zoom to 125%, clean homepage frames and no Arcade nodes there. No production vote, account, draft, upload, payment, generation or email was created. No application console errors; known Turnstile iframe diagnostics remain without a visible error. Physical-device tests are not claimed.

The disposable motion study/worktree and port 3494 server are removed, with canonical dependencies preserved; the port 3495 verification server is stopped. Existing local app data and unrelated work remain. Private snapshots, manifests, CI/build logs, deployment receipts and browser observations are in `.wrangler/release-checkpoints/2026-12-09-arcade-selection/` in the arcade-selection-release worktree. Previous versions above are code rollback points; no database rollback is needed. This documentation follow-up changes no deployed source.

## Skip reminder alignment — released, 9 December 2026

Lance reported the reminder sentence and X gathering at the left after the preference release. Source `8b640a1b8fbc6b6cc3d9bf8d107362d28ce73732` replaces the obsolete icon/copy flex layout with a centered sentence and a dedicated right-hand 44×44px dismiss control. Unused styles are removed; live status semantics, keyboard focus and reduced-motion handling are explicit. Five-skip eligibility, copy and dismissal/reset behavior are unchanged. Unrelated billing and campaign work is excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `4ccd5cb6-b89d-4205-bd68-09c69352329b` | `cf0ecf2a-5ba7-438f-a2dc-d9bff8d9cb18` |
| Production | `b46441c2-6734-4ad4-bcfc-fd1cef77a75c` | `f0cf54a0-df27-41ec-9c68-bec0e0857a40` |

Clean installation, TypeScript/Vite, both environment builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48373351802) passed, including 136 core checks, four human-verification checks and all 13 disposable HTTP suites. Staging passed before production. All 64 assets on each host match the build; staging and production manifests are identical. Health, public photos, missing-change recovery and private admin/mail protection pass. Runtime settings, saved-record hashes/counts, foreign keys and migration ledgers remain intact. No migration was run; 122 staging and 123 production public changes remain.

Local and hosted browser checks at 1280/768/390/320px verify zero text-center offset, no overlap or overflow, a 44×44px dismiss target and keyboard dismissal. Local follow-up skipping retains dismissal. Production's existing account still shows ten opinions. No vote, account, upload, purchase, generation or email was created. No application console errors were captured; production's previously observed Turnstile iframe diagnostics remain without a visible error. Physical-device testing is not claimed. Temporary viewport overrides were reset and test tabs closed.

Private manifests, snapshots, CI/build logs, deployment receipts and browser observations are in `.wrangler/release-checkpoints/2026-12-09-skip-reminder/` in the skip-reminder-release worktree. Previous Worker versions above are code rollback points; no database rollback is required. This documentation follow-up changes no deployed source.

## Three photo preferences — released, 9 December 2026

Lance approved the complete local review and authorized committing, pushing and deploying the website through staging to production. Application source `0b0cfad1acaefa1b5510e81bbf465dc07a89ec1e` includes the three photo preferences, first-choice locking, simultaneous reactions, below-photo pills, inline homepage examples, creator/public/group results, account opinion breakdown, upload Preview, sharing and website social image. Photos open the shared zoom viewer. The latest refinements include translucent zoom icons, a matching viewer background, and a compact owner-results link on tablet/desktop. Queued Meta ads and further selection-animation refinements remain deferred. Unrelated canonical billing/campaign edits are excluded and preserved.

| Environment | Current Worker version | Previous Worker version |
| --- | --- | --- |
| Staging | `cf0ecf2a-5ba7-438f-a2dc-d9bff8d9cb18` | `41289d80-8862-4cc1-8332-ee470a2b3062` |
| Production | `f0cf54a0-df27-41ec-9c68-bec0e0857a40` | `e0a8865d-74c1-47c4-aeed-d613deea5273` |

Both versions are active at 100%. A clean installation, 136 core unit/database checks, four human-verification checks, all 13 disposable HTTP suites, TypeScript, both environment builds, migration parity and [exact-source GitHub CI](https://github.com/ljonespwc/one-change/actions/runs/48370283425) passed. Staging passed before production. All 64 served assets on each host match their respective builds byte-for-byte; staging and production asset manifests are identical.

Migration `0028_photo_preferences.sql` is applied once on both hosts. Negative ratings become Original (-1), neutral remains No preference (0), and positive ratings become Proposed (+1); five baseline buckets become three. Before/after verification checks every public change's exact converted counts and unchanged totals, and normalized hashes across votes, comparisons, profiles, participation, qualifying votes, purchases, completion emails, generation drafts and outputs. Vote timestamps, photos, framing, questions and ownership remain intact. Production retains 162 saved votes, six accounts, 124 stored changes and one purchase; 123 visible public changes remain. Staging retains zero saved votes, two accounts, 125 stored changes and one purchase; 122 public changes remain. Foreign keys pass. Runtime settings, bindings, secrets and launch gates are preserved with `--keep-vars`.

Hosted browser checks cover 1280/768/390/320px, equal-height preference rows without horizontal overflow, loaded photos, zoom to 125%, dismissal, homepage choice locking and reset on another example, and three-category public results. Staging verifies a guest choice surviving refresh, locked choices and sharing. It remains an unclaimed browser-only choice; no hosted vote was saved. Production's existing signed-in account retains ten opinions, the converted 1/3/6 breakdown, upload access and its results-history page. No production vote, account, draft, upload, payment, generation or email was created for verification. Full owner/private-results and uploader Preview paths were exercised locally against disposable real-Worker data. Physical-device and fresh live checkout tests are not claimed. No application console errors were captured; production Turnstile emitted its previously observed obfuscated iframe diagnostics without a visible error. Temporary viewport overrides were reset. The initial background staging tab required one reload; subsequent checks and unmodified asset verification passed.

Private checks, manifests, migration/deployment receipts, CI/build logs and before/after verification are in `.wrangler/release-checkpoints/2026-12-09-preferences/` in the preference-voting-release worktree. The prior five-response Worker versions are not standalone rollback targets after migration 0028; a forward fix must retain the three-category data contract. No historical-rating archive or recovery table was introduced. This documentation follow-up changes no deployed application code.

## Shorter voting prompt and spacing — released, 8 December 2026

Lance approved the local mobile view and authorized commit, push and deployment through production. Application source `b3dec9edb635db9bdd9019c861df430861276527` changes the voting heading to “How does the change look?”, removes both gray encouragement sentences and their unused style, and tightens the gap below sharing. Both upload-preview implementations use the same heading. Five-response labels, order, values, button sizes, voting logic, reactions and the previously released invitation remain unchanged. Concurrent billing, archive and campaign edits are excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `41289d80-8862-4cc1-8332-ee470a2b3062` | `a8d0ee53-2ae1-4149-b240-839a88d1ca2e` |
| Production | `e0a8865d-74c1-47c4-aeed-d613deea5273` | `12d9ec9b-4410-4396-af0a-2deff27de6f2` |

Clean installation, 133 core tests, four human-verification checks, both environment builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48233400905) pass, including all 13 disposable HTTP suites. Staging passed before production. All 64 served assets per environment match their build byte-for-byte; staging and production manifests are identical. Health, public photos, unavailable-change recovery and private admin/mail access checks pass. Runtime settings/bindings, saved-record hashes/counts, migration ledgers and foreign keys are preserved with `--keep-vars`. No migration was applied; public inventory remains 122 staging / 123 production changes.

The first staging JavaScript asset response immediately after deployment had a different hash. A fresh identified request returned the expected 381943-byte bundle, the homepage referenced that bundle, and a repeat of the complete unmodified asset verifier passed before production. No runtime setting, cache rule or verification gate was weakened.

Hosted browser checks at 320/390/768/1280px on both environments confirm the one-line heading, absent gray copy, all five labels, loaded photos and no horizontal overflow. Production before/after measurement at 390px confirms an 88.5px reduction between sharing and the first voting row, with identical button dimensions and labels. Sharing opens and closes normally, restoring focus. The existing production ten-opinion account, saved vote/results and final invitation are intact. No hosted vote, signup, draft, upload, payment, generation or email was submitted. No application console errors were captured; production Turnstile emitted the previously observed obfuscated iframe diagnostics without a visible error. Temporary viewport overrides were reset and review tabs closed; the user's local mobile preview remains available. Physical-device and fresh live checkout tests are not claimed.

Private snapshots, manifests, screenshots, CI/build/deployment logs and browser receipts are in `.wrangler/release-checkpoints/2026-12-08-voting-prompt/` in the voting-prompt-release worktree. Previous Worker versions above are code rollback points; no database rollback is needed. This documentation follow-up changes no application source.

## Invitation promise banner — released, 8 December 2026

Lance approved the revised invitation and authorized commit, push and deployment through staging to production. Application source `a16e53d93d63fab7172cd35102880c7e758a77cb` changes only the banner JSX and its stylesheet, plus supporting review documentation. The heading is “That look you keep thinking about?”; the reassurance points are “Free to post your change”, “No hurtful ratings” and “No comments from voters”. The compact desktop button sits beneath the copy, beside the reassurance column. The peach “100 opinions within 72 hours. That’s our promise.” strip finishes the card. Tablet/phone layouts stack naturally. Existing visibility, ten-opinion unlock and upload routing are unchanged. Concurrent billing and campaign edits are excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `a8d0ee53-2ae1-4149-b240-839a88d1ca2e` | `5881401a-b6be-4d0e-88f7-e599df7d7df8` |
| Production | `12d9ec9b-4410-4396-af0a-2deff27de6f2` | `059ed0c0-a970-495c-a67e-c51a3b3a7f86` |

Clean installation, 133 core tests, four human-verification checks, both environment builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48230979175) passed, including all 13 disposable HTTP suites. Staging passed before production. All 64 served assets per environment match their builds byte-for-byte; the two manifests are identical. Health, public photos, missing-change recovery and private admin/mail access checks pass. `--keep-vars` preserves runtime settings and bindings. Saved-record hashes, counts, migration ledgers and foreign keys match the pre-release snapshots; no migration was applied. Public inventory remains 122 staging / 123 production changes.

Hosted browser checks cover staging at 1280/768/393/320px and production at 1280/393/320px, with the approved copy, bottom promise strip, loaded photos and no horizontal overflow. The staging CTA opens the existing unlock dialog, with focus restored on closing. A single staging guest response exercised reaction/results and the banner; it remains an unclaimed browser-only choice and was not saved to an account. Production uses an existing saved opinion and retains the signed-in ten-opinion account; its account page and before-vote banner hiding also pass. No production vote, signup, draft, upload, payment, generation or email was submitted. No application console errors were captured; production Turnstile emitted the previously observed obfuscated iframe diagnostics without a visible error. Viewport overrides were reset and temporary review tabs closed. Physical-device testing and a fresh live checkout are not claimed.

Private snapshots, asset manifests, screenshots, CI/build logs and deployment/browser receipts are in `.wrangler/release-checkpoints/2026-12-08-invitation-promise/` in the invitation-promise-release worktree. The previous Worker versions above are code rollback points; no database rollback is needed. The selected image remains historical design reference; Lance’s later layout and wording decisions govern the shipped result. This documentation follow-up changes no application source.

## Footer measurement control removed — released, 8 December 2026

Lance explicitly requested removal of only **Privacy & ad measurement**, preserving Invite them and Contact us. Application source `d686b041e5d755572ddbfa694226ab65ad8c2693` removes the shared footer control, its stylesheet and unused UI subscription/change handlers. Previously saved denials, DNT/GPC, geography restrictions and the existing analytics pipeline remain. Concurrent billing and campaign work is excluded.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `5881401a-b6be-4d0e-88f7-e599df7d7df8` | `538a3b08-3367-4f8d-b15b-1e36da769376` |
| Production | `059ed0c0-a970-495c-a67e-c51a3b3a7f86` | `5f1ecb58-a36b-4fef-9253-042e4fad5a1a` |

Clean install, 133 core tests, four human-verification checks, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/48194008837) pass, including all 13 disposable HTTP suites. Staging passed before production. All 64 served assets per host match their builds, and both asset manifests agree. Health, public photos, missing-route handling and private admin/mail protection pass. No migration was applied; runtime settings and durable record hashes match pre-release snapshots. Deployed with `--keep-vars`.

Browser checks on both environments at 1280px and 393px confirm the disclosure is absent, Invite them opens its dialog, Contact us opens the contact page, photos load and there is no horizontal overflow or captured console error. Existing production account/results remain visible. No vote, message, signup, upload, payment or generation was submitted. Viewport overrides were reset. Private receipts are in `.wrangler/release-checkpoints/2026-12-08-footer-removal/` in the remove-privacy-footer worktree. Previous Worker versions above are code rollback points; no database rollback is required.

## Shorter voting labels — released, 8 December 2026

Lance approved the local labels and authorized commit, push and production release. Application source [aa3903c](https://github.com/ljonespwc/one-change/commit/aa3903cd4716628081f2ff5fc8903fc34bc036ef), based on current main 87b2bee, changes only three strings in the shared response list: **Don't do it! · Not quite · Maybe · Looks good · Go for it!**. Voting controls, results, account breakdowns, homepage previews and newly generated result cards use that list. End punctuation, -2 through +2 mapping, colours, characters, animations and stored votes are unchanged. Static social artwork and its accurate alternative text remain unchanged. Concurrent canonical billing, archive notes and campaign work are excluded and preserved.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `538a3b08-3367-4f8d-b15b-1e36da769376` | `6351a9e5-bdb2-4260-91f6-8824286e9122` |
| Production | `5f1ecb58-a36b-4fef-9253-042e4fad5a1a` | `17df0c2e-f5c0-47d5-9845-816dcc6541d2` |

Both are verified active. Clean installation, migration parity, 133 core and four human-verification tests, both hosted builds and [exact-source main CI](https://github.com/ljonespwc/one-change/actions/runs/48191976600) pass. CI also passed all 13 disposable HTTP suites, including conversions, voting, onboarding, accounts, billing and generation. The release-branch CI passed before promotion. Staging passed before the completed production deployment. All 64 directly served assets per host match the reviewed build byte-for-byte; both manifests agree. Health, public photos/metadata, missing-change recovery, private mail/admin-route denial and enabled analytics configuration pass.

No migration was applied. Existing votes, profiles, participation, comparisons and purchase records match their pre-release hashes; account/vote/change/purchase totals, migration ledgers and foreign keys are preserved. Runtime settings/bindings match exactly apart from the per-version deployment-description annotation, which the verifier now excludes explicitly. `--keep-vars` preserved the current Meta/PostHog, billing, generation, email and human-verification configuration. Public inventory remains 122 staging / 123 production changes.

Browser checks verify the exact five button labels and public results on staging at 1280/393px, and production's existing saved result plus an unvoted change at desktop/320px. Both photos load, labels fit without horizontal overflow, existing signed-in participation is retained, and no application errors were captured. No hosted vote, account, draft, profile answer, upload, payment, generation or email was submitted. Viewport overrides were reset. Previous local review verified all five selections map to their original result index. Physical-device checks are not claimed.

Private snapshots, manifests, CI/build receipts and deployment/browser checks are in `.wrangler/release-checkpoints/2026-12-08-short-labels/` in the short-voting-labels worktree. The preceding Worker versions above are code rollback points preserving the current tracking release; no database restore is needed. This documentation follow-up changes no deployed application source.

## Acquisition tracking without visitor prompts — released, 8 December 2026

Lance authorized deployment through staging and production with the encrypted tracking credential, then rejected automatic consent prompts. Application source [b5bec07](https://github.com/ljonespwc/one-change/commit/b5bec07f08e0d6f16e040dd861f9c7fcfecc75a8) replaces the prepared opt-in card with background U.S. measurement and an ordinary, initially collapsed footer disclosure. It never opens automatically. Persistent opt-out, DNT/GPC and trusted Cloudflare geography gate both browser/server Meta delivery. Non-U.S. and unknown locations remain off. This does not assert worldwide legal compliance.

The release includes safe first/visit campaign attribution, new verified-account and successful-publication server events, active-uploader tracking and generated-share arrival attribution. PostHog identity continuity and provider deduplication were verified with disposable synthetic data. Four native launch funnels remain on dashboard 2422874. The dedicated CAPI token is encrypted on each Worker, separate from the Ads MCP credential. Staging uses a Meta TEST code; production has no test code. Automatic advanced matching, automatic events and detailed automatic Meta page/product collection remain off.

| Environment | Released Worker at 100% | Previous Worker |
| --- | --- | --- |
| Staging | `6351a9e5-bdb2-4260-91f6-8824286e9122` | `3bc374ae-04a2-4ff7-a190-e9853d2219ea` |
| Production | `17df0c2e-f5c0-47d5-9845-816dcc6541d2` | `0c1d6c14-d023-4355-870f-7b32ce4b1d82` |

[Exact-source CI passed](https://github.com/ljonespwc/one-change/actions/runs/48133987954): 133 core unit/configuration checks, the separate human-check checks and all HTTP suites including the new conversion suite. Both environment builds pass. All 64 directly served client assets per environment match byte-for-byte, and staging/production client manifests match. The generated index HTML is dynamic and excluded from the byte comparison. Initial verifier requests using Python's generic user agent were rejected; the identified OneChange release verifier passed health/configuration and private-mail protection. No security setting was changed.

Both deployments used `--keep-vars`. Every pre-existing runtime binding is unchanged, including live billing, generation, email and human-verification controls. No migration was needed or applied. Before/after durable aggregates and migration lists match: production has 124 stored/123 live changes, 155 saved votes, five accounts, four profiles and four participation rows; staging has 125 stored/122 live changes, two accounts and zero votes. Concurrent billing files and the billing SPEC paragraph are preserved outside this release.

Hosted Chrome checks cover desktop and phone-sized voting views, loaded photos, collapsed privacy controls and no horizontal overflow (357 CSS pixels at the user's current browser zoom). The optional settings open only on explicit selection. The existing production account remained signed in. No hosted test account, vote, upload, email, payment or generation was created. No application-origin errors were observed; production's existing Turnstile iframe emitted obfuscated diagnostics without a visible error. Viewport overrides were reset.

PostHog MCP verified staging and production `$pageview` records tagged `test_run=meta-release-20261208`, `is_test=true`, with first/visit source retained. The local browser is outside the U.S.; Meta was correctly ineligible and no SDK loaded. Fresh local U.S. fixtures verify automatic measurement without a prompt, immediate opt-out and no events after reload. Earlier real Meta Test Events verified synthetic registrations and deduplicated publication; this is not evidence of real U.S. hosted browser ingestion. Observe that final signal when real U.S. traffic arrives. No campaign or ad spend was enabled.

Private snapshots, deployment logs, binding comparisons and asset manifests are under `.wrangler/release-checkpoints/2026-12-08-meta/` in the tracking worktree. The previous versions above are code rollback points; no database restore is needed. Setting `META_TRACKING_ENABLED=false` stops Meta delivery independently of PostHog. This documentation follow-up does not change the deployed application.

## Twelve adventurous changes — released, 7 December 2026

Lance approved the twelve pairs, names, questions, eight comments, private markers and commit/push/production release. The scoped operator and handoff were committed as cc8d9c4, with numeric crop comparison corrected in 2c6f8ad. This is a data release: 12 D1 comparison rows and 24 verified R2 image objects per environment. No Worker/frontend deployment, migration, runtime-setting change, new account, vote, email, purchase or image generation was required.

The private batch is `adventurous-2026-12-07`, source photos 151–162, with `is_seed=1` and JSON metadata `marketing_collection=bold-changes-12`, `marketing_candidate=true`. Public IDs and R2 keys use neutral UUIDs. Approved copy and matching crops are unchanged. New baselines are zero, ownership is null, and the existing 100-opinion target/member-first feed/completion-email exclusion applies. [The marketing handoff](docs/marketing/bold-changes-12.md) and its JSON inventory contain all live links, full-quality local assets, public delivery URLs, prompts, crops and source credits. Creative tagging does not assert subject permission or publish an ad campaign.

Staging passed before production. Both have 12 matching database records, 24 matching public image hashes, exact public copy/framing, correct Open Graph/Twitter metadata, and all twelve entries in a complete paginated feed walk. Private marker names/values are absent from public comparison/feed responses and page HTML. Production import rerun skips all twelve with no duplicate or overwrite. Foreign keys remain valid. The first verification check compared JSON text and rejected equivalent `1.0`/`1` crop numbers; structural numeric comparison resolved the checker issue without changing stored data or crops.

| Environment | Public changes after import | Stored changes after import | Unchanged Worker at 100% |
| --- | --- | --- | --- |
| Staging | 122 | 125 | `3bc374ae-04a2-4ff7-a190-e9853d2219ea` |
| Production | 123 | 124 | `0c1d6c14-d023-4355-870f-7b32ce4b1d82` |

Before/after hashes match for all checked pre-existing durable records, schema and runtime settings. Production retains five accounts, 155 real saved votes, four profiles, four participation records and one purchase. All prior comparison rows, including the earlier 110 seeds and 1,642 illustrative baseline counts, are unchanged. Staging retains two accounts and zero saved votes. No completion emails were created.

Verification includes 126 unit/import checks, staging TypeScript/Vite build and migration parity, a disposable all-migration SQL rehearsal preserving existing records, the feed HTTP suite, and [successful exact-operator CI](https://github.com/ljonespwc/one-change/actions/runs/47995890486) covering the full 12 HTTP suites. The corrected operator's 13 guard tests and both hosted image/data/public checks also pass. Browser review covers staging desktop/393 px photos and comments, lip-focused framing, and a generated sharing card; production verifies the shaved-side pair, approved comment and generated sharing card at 393 px with loaded photos and no overflow. No hosted opinion was cast. No application-origin console errors were observed; production's Turnstile iframe emitted obfuscated diagnostic messages without a visible error. Viewport overrides were reset.

Private manifests, frozen approved copy, upload hash receipts, D1 recovery bookmarks and import/verification receipts are under the canonical `private/launch-photo-review-2026-11-27/adventurous-2026-12-07/` folder, split by staging/production. Additional before/after hashes, SQL rehearsal and public/feed checks are in `.wrangler/release-checkpoints/2026-12-07-bold-changes/` in the `bold-changes-12-release` worktree. Photos and private receipts are not committed. Future removal must target this exact batch while preserving subsequent human votes; do not restore an old database over new activity. The unrelated canonical Stripe-return edits and archived QA-reference changes remain outside this release.

## Automatic opinion targets, invitation and faster reactions — released, 7 December 2026

Lance approved all three local changes and authorized GitHub, staging and production release with regression checks. Application source [93e1526](https://github.com/ljonespwc/one-change/commit/93e1526739f4c7030a7cb94e04a52fce524587ec) is based on current released main 4840aa5. It preserves the fixed 60-minute voting-verification window and admin activity refresh. The separate canonical Stripe-return fix, archived upload-preview notes and after-dinner agenda remain local and excluded.

Every five qualifying saved opinions automatically adds five to the creator’s live change target, up to 200. Five angled progress markers, opinions received and current target replace manual claims. The approved invitation appears below results for viewers without a live change and uses the existing ten-opinion unlock/uploader. A 200 ms photo glow accompanies the immediate overlay and face; results begin after 200 ms and unfold over 300 ms. Reduced motion stays static. The shared header/footer, upload/payment offering, vote eligibility and onboarding requirements are unchanged.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `3bc374ae-04a2-4ff7-a190-e9853d2219ea` | `2076f7b7-2c1f-4d1c-976c-f985f8099692` |
| Production | `0c1d6c14-d023-4355-870f-7b32ce4b1d82` | `6d8c44ca-5323-4b0b-99b6-4476434a839c` |

Both are verified active at 100%. [Exact-source main CI passed](https://github.com/ljonespwc/one-change/actions/runs/47991085603), as did the release-branch run. Clean installation, generated migration parity, 113 core tests, four human-verification tests, all 12 disposable HTTP suites and both hosted builds pass. Staging passed before production. All 64 client assets on each host match the build byte-for-byte; staging/production manifests are identical. Deployments used `--keep-vars`; runtime settings/bindings, existing account/vote/change/purchase records and checked durable-table hashes are preserved. Health, public metadata/photos, missing-change recovery and private mail/admin-route denial pass.

Migration `0027_automatic_opinion_targets.sql` is the only new hosted migration. Recovery bookmarks and private exports were captured first. Rehearsal against both actual exports preserved all 22 application tables and foreign keys. The migration preserves targets/spending, allows five-opinion increments, installs automatic saved-vote/publication/restoration rewards and removes the manual-first-publication trigger. No existing hosted live change had an unclaimed group to apply, so target/spending values remained unchanged during this rollout. Remote checks confirm the new triggers, unchanged ninth-vote profile guard and valid foreign keys. Public inventory remains 110 staging / 111 production changes; stored totals remain 113 / 112 including closed records. Production retains five accounts, 155 saved votes and one purchase.

Browser verification: the combined release source shows the creator tracker and invitation at desktop/phone widths; the CTA opens the correct unlock dialog, Escape restores focus, and reaction styles confirm 0.2 s glow / 0.16 s face / 0.3 s results with no travelling outline. Hosted staging exercised one provisional guest choice, reaction/results, invitation and unlock dialog at 1280/768/393 px with no overflow or application errors. That browser-only choice was not saved or claimed; it remains pending in staging browser storage. Production checks cover loaded photos/voting at 1280/320 px, public results, the existing signed-in ten-opinion account, account page at 393 px, and uploader/AI entry at 768 px. Header/footer and US$3.99 offer remain intact. Viewport overrides were reset.

The upload check found an existing browser draft pointer owned by another account; ownership was confirmed read-only and upload/generation source is unchanged. A fresh empty draft saved and reloaded correctly without the notice. Only that newly created empty test draft was removed after closing the test page, with guards requiring no photos, package, publication or generation jobs. All pre-existing draft/data hashes match afterward. The account’s browser draft reference now points to that fresh identifier, which can be recreated normally. No production vote, profile answer, photo upload, payment, image generation or email was submitted. Full saved-vote/reward concurrency and generation/payment regressions ran on disposable databases with mocked providers; no physical-device or fresh live checkout test is claimed.

Private exports, recovery bookmarks, snapshots, rehearsal/test/build/CI receipts and browser/deployment checks are in `.wrangler/release-checkpoints/2026-12-07-opinion-tracker/` in the opinion-tracker-release worktree. The previous Worker versions are code recovery references, not complete rollback instructions: migration 0027 remains applied, and old manual-claim UI does not support all five-opinion targets. Prefer a corrective release; reversing behavior requires a reviewed targeted migration preserving earned/spent totals and subsequent activity. Do not restore an old database over newer user work. This documentation follow-up changes no deployed application source.

## Admin activity freshness — released, 4 December 2026

Lance requested a repair to the live admin page's stale activity numbers. Application source [f21d068](https://github.com/ljonespwc/one-change/commit/f21d06821f7d1ae1a1636d9672ff380643ce53f6) is based on released main 6fcf48c and is pushed to main and codex/onechange-analytics. The release preserves the five/eight/ten onboarding, compact voting and fixed 60-minute verification window. Unrelated canonical billing edits remain untouched.

The report already used the correct production D1 database and no-store responses. Read-only production inspection and the existing report query agreed on the saved counts. The frontend lacked a refresh when returning to a still-mounted tab. It now requests fresh activity on load, period/manual refresh, visible-tab return, window focus and browser page restoration, explicitly bypassing browser caching. Clustered return events are combined; superseded requests cannot overwrite newer counts. Failed refreshes show an error instead of stale totals. The server's full date/time is above the cards. No metric definitions, schema, provider integration or stored participation changed.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `2076f7b7-2c1f-4d1c-976c-f985f8099692` | `98baf3ba-495a-435a-aa4e-0bd5f50dd133` |
| Production | `6d8c44ca-5323-4b0b-99b6-4476434a839c` | `55036d15-361b-4531-9f0c-9f2b4340df7a` |

Both are active at 100%. [Exact-source CI passed](https://github.com/ljonespwc/one-change/actions/runs/47454551817): clean install, migration parity, 108 core and four verification tests, build and all 12 disposable HTTP suites. Four new frontend lifecycle tests cover tab restoration, hidden tabs, event coalescing, uncached requests, slow obsolete responses, failures/recovery and cleanup. The admin HTTP suite creates a new account and saves a vote, then checks the identical report URL immediately reflects both for Lance and Arman. Both hosted builds pass and all 64 served assets per host match their builds byte-for-byte. Runtime settings/bindings, migration ledgers and saved-data hashes are unchanged; inventory remains 110 staging / 111 production changes. Deployments used `--keep-vars`; no migration, hosted test vote, account, payment or email was submitted.

Browser access was unavailable in this session. The user's exact stale session, signed-in hosted UI and physical-device behavior were not reproduced. Verification consists of the frontend lifecycle tests, real disposable Worker/auth/D1 requests, the actual report query executed read-only against production D1, exact hosted asset matching and public endpoint/access checks. Existing open admin tabs need one reload to load this update. The unchanged account total reflects the records present; visits and unclaimed guest choices are not verified accounts or saved votes.

Private snapshots, logs and receipts are retained in `.wrangler/release-checkpoints/2026-12-04-admin-freshness/` in the analytics worktree; read-only diagnosis is in `.wrangler/admin-investigation-2026-12-04/`. Previous Worker versions above are code rollback points; no database restore is needed. This documentation follow-up changes no deployed application source.

## Remember voting verification for 60 minutes — released, 30 November 2026

Lance authorized the fixed 60-minute window, preserving other protections, thorough testing, commit, push and deployment through production. Application source [ce36237](https://github.com/ljonespwc/one-change/commit/ce36237da0113e77f1afff54f1f1d6ef33622224) is based on released main 59237b1 and is pushed to main and codex/human-voting. It preserves the newer onboarding and compact voting releases and excludes unrelated work in other checkouts.

A successful server-validated voting proof now creates a fixed one-hour grant for the authenticated account/session and origin. Votes do not extend the expiry. Both saving routes still enforce account/network limits and batch costs; sign-in verification, agent policy and all eligibility checks remain. New login, another browser or revoked authentication cannot reuse the grant. The client removes the consumed widget and checks server status before later submissions. Expiry/failure retains the selected response and supports retry. Existing verification storage and cleanup are reused; there is no migration, dependency or new service.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `98baf3ba-495a-435a-aa4e-0bd5f50dd133` | `9d973364-5c9f-491f-aa1f-8f91879c6c17` |
| Production | `55036d15-361b-4531-9f0c-9f2b4340df7a` | `1ed37a08-0359-4c93-97c2-cc133bfb5024` |

Both are active at 100%. [Exact-source CI passed](https://github.com/ljonespwc/one-change/actions/runs/46478411023): clean installation, migration parity, 104 core and four verification tests, build and all 12 disposable HTTP suites. Both hosted builds passed. Twenty saved vote edits in one grant needed zero new provider calls. Tests include exact expiry boundaries, renewal, session isolation/revocation, replay, failed verification, retry and retained rate limits. Browser tests exercised distinct votes, reload, expiry while a page remained open and provider failure/recovery, with prompt placement at 320/768 CSS px.

Deployments used `--keep-vars`. All 64 assets per host match their build; runtime bindings/settings and hashes of every durable application table are unchanged. Anonymous session-status responses are unverified/no-store, and missing-proof sign-in is blocked. Staging and production page checks passed. Production retained the existing 82-opinion account; the next unvoted change produced a real silent Turnstile proof at phone/tablet widths without a visible card. No live vote, new verification grant, real email, purchase or image generation was submitted for these checks. Grant lifecycle tests use disposable Worker/D1 data, not synthetic hosted participation. Physical-device testing is not claimed.

Private snapshots, build/deployment/CI receipts and asset/data verification are in `.wrangler/release-checkpoints/2026-11-30-voting-session/` in the human-voting worktree. The preceding Worker versions are code rollback points; they resume per-vote verification and ignore the bounded grant rows until normal cleanup. No database restore is needed. This documentation follow-up changes no deployed application source.

## Compact voting choices — released, 29 November 2026

Lance approved the local layout and authorized commit, push and full deployment. Application source [100f2dd](https://github.com/ljonespwc/one-change/commit/100f2dd460f537ef71a3e5b3ee73da1bdeb77f1c) is based on released main 5b1854c and is pushed to main and codex/compact-voting. Only the two responsive voting CSS files and their notes are included. The current later-onboarding release (email after five opinions, profile after eight) remains intact; concurrent canonical billing edits and upload-preview assets are excluded.

Tablets above 700px retain all five choices in a row; phones show three above two centered, equal-width choices. Full labels, colors, negative-to-positive order, native buttons, focus/selection feedback and reaction/reduced-motion behavior remain. Desktop and voting logic are unchanged. At 393px the group is about 272px high instead of at least 538px; 320px allows additional label wrapping without horizontal overflow.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `9d973364-5c9f-491f-aa1f-8f91879c6c17` | `2410286b-db48-455d-9359-f69ef0ba760e` |
| Production | `1ed37a08-0359-4c93-97c2-cc133bfb5024` | `d450a932-a741-4a74-ad6a-d7c647ed1976` |

Both are verified active at 100%. [Exact-source CI passed](https://github.com/ljonespwc/one-change/actions/runs/46350014745). Clean installation, migration generation parity, 104 core tests, three verification tests, all 12 disposable HTTP suites and both builds passed. All 64 assets on each host match the build and both manifests agree. Deployments used `--keep-vars`; every runtime setting/binding, migration ledger and checked application record total/public content field is preserved. Inventory remains 110 staging / 111 production changes. No migration, account, saved vote, upload, payment, generation or real email was created by these checks.

Browser checks cover staging at 820/393px and production at 1440/820/393/320px: correct rows, full labels, equal target widths, loaded photos and no horizontal overflow. Production retains the existing signed-in ten-opinion account and upload access. No application console error was captured; third-party Turnstile diagnostic messages were observed. Local keyboard/selection/results checks passed previously; physical-device checks are not claimed. Viewport overrides were restored.

Private snapshots, manifests, CI/build/test logs and browser/deployment receipts are retained in `.wrangler/release-checkpoints/2026-11-29-compact-voting/` in the canonical repo. The preceding versions are code rollback points and preserve the already-applied onboarding migration 0026; no database restore is needed. This documentation follow-up changes no deployed application source.

## Later email and profile prompts — released, 29 November 2026

Lance authorized commit, push and deployment through production. Application source [32975b9](https://github.com/ljonespwc/one-change/commit/32975b9f59ce45eee2e2df4e28f62873572c46ef) is based on released main 6767b6c and is pushed to main and codex/onechange-analytics. The release includes only C86 onboarding, its migration, tests and documentation; unrelated canonical billing edits and untracked upload-preview assets are preserved.

Email is requested on Next change after five guest opinions. Profile questions follow the eighth saved opinion, before a ninth. Reactions/results finish before either prompt. All eligible guest choices survive verification and refresh, including a magic link opened on another device, and count once. Older single-choice links remain supported. Returning accounts that hit eight during a claim retain the remaining choices until profile completion. Human verification remains enforced, and a five-choice claim consumes five slots from the existing shared vote limits. The ten-opinion unlock and celebration are unchanged.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `2410286b-db48-455d-9359-f69ef0ba760e` | `f95f4116-0468-4eb4-baf0-02b4e09775af` |
| Production | `d450a932-a741-4a74-ad6a-d7c647ed1976` | `b2ad5197-3873-4121-b0b6-0d4f81e886ff` |

Both are active at 100%. [Exact-source CI passed](https://github.com/ljonespwc/one-change/actions/runs/46347629606): clean installation, generated migration parity, 104 core tests, three human-verification checks, build and all 12 disposable HTTP suites. Both hosted builds passed, the client manifests match, and all 64 assets on each host match their build byte-for-byte. Deployments used `--keep-vars` and preserved runtime settings, storage bindings, secrets and live payment/generation configuration.

Migration `0026_later_profile_prompt.sql` is applied on staging and production. It only replaces `profile_before_fourth_vote` with `profile_before_ninth_vote`, requiring a complete profile at eight prior qualifying votes. Live inspection confirmed the trigger and exactly one new migration entry per environment. Before/after hashes of saved votes, profiles, participation, comparisons and purchase records match; account/vote/change/purchase totals and foreign-key checks are preserved. Inventory remains 110 staging / 111 production changes. No preview fixtures, accounts, votes, images or credentials were copied to hosting.

Staging browser verification completed five provisional guest choices, refreshed after choice two, and confirmed the email invitation only on Next after choice five. At 390px/320px the dialog measured 352px/282px, without horizontal overflow. The existing staging session was signed out to exercise this path; no verification email was requested and no opinion was saved to its database. Temporary guest choices were cleared. Production retained its existing signed-in ten-opinion account and upload access; both photos loaded at 390px/320px with no horizontal overflow, no application console errors, and a real silent human-verification proof. Temporary viewport overrides were reset. Third-party Turnstile diagnostics were observed on staging. The complete five/eight/ten sign-in/profile/unlock flow passed locally against the real Worker with disposable data; no fresh hosted login, profile submission or production vote was submitted. Physical-device behavior was not tested.

Private recovery bookmarks, settings/data hashes, migration/deployment/build receipts, CI, manifests and browser observations are in `.wrangler/release-checkpoints/2026-11-29-later-onboarding/` in the analytics checkout. The previous Worker versions above are code rollback points. Code rollback does not reverse migration 0026: it would restore the earlier UI timing while retaining the eight-vote database allowance. Restoring the old database threshold would require a targeted trigger migration; do not restore the database and erase newer participation. This documentation follow-up does not change deployed application source.

## Blue and green enamel butterfly — released, 29 November 2026

Lance approved the complete local rollout and authorized commit, push and deployment through production. Artwork/application commit [d978345](https://github.com/ljonespwc/one-change/commit/d9783452d76e4bf51c9187bd8fb3e5f9a633a777) is based on already-released main 0b02b14, preserving the other agent's voting-verification/results update. Final release source [9ad0dcc](https://github.com/ljonespwc/one-change/commit/9ad0dcc3fd0d1b4d243f88a2d642cd0ae6d86019) also updates the existing hosted metadata assertion for the new artwork revision. Only branding, its provenance/documentation and that assertion are included; unrelated untracked upload-preview files are excluded and preserved byte-for-byte.

The approved blue-left/green-right polished-enamel butterfly now appears in the shared desktop/phone header, combined logo, email header and preferences page, opinion-request/results/site-invitation cards, default Open Graph/Twitter preview, retained logo-only social image, SVG/PNG/ICO favicons, Apple home-screen icon and Contact-page postage stamp. The wordmark and tagline remain unchanged. URLs use revision `enamel-20261129` for cache refresh. Existing downloaded cards and third-party cached link previews are not retroactively replaced.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `f95f4116-0468-4eb4-baf0-02b4e09775af` | `0606df79-ec24-4caa-ad07-f6fb4a660038` |
| Production | `b2ad5197-3873-4121-b0b6-0d4f81e886ff` | `d69a9301-dd04-4edb-aff1-3797e734fb49` |

Both versions are verified active at 100%. Deployment used a fixed export of the committed source, excluding untracked work and local state. Clean installation, 102 core tests, three human-verification tests, all 12 disposable HTTP suites, hosted-migration parity, TypeScript and both environment builds passed. [Exact-source GitHub CI passed](https://github.com/ljonespwc/one-change/actions/runs/46326730403). All 64 deployable assets match each host byte-for-byte, and staging/production asset manifests match. Every existing runtime setting/binding, migration ledger, application record total and checked public comparison content field is preserved. Inventory remains 110 staging / 111 production changes. Both deployments used `--keep-vars`; no database migration, account, vote, upload, payment, generation or real email was created by these release checks.

Browser checks verify staging and production headers and the generated site-invitation card, plus the production Contact stamp and responsive headers at 390px and 320px without broken images, horizontal overflow or captured console errors. Viewport overrides were reset. All three card types and seven email variants were rendered locally from the application's real renderers; the new email PNG and template revisions are deployed, but a real email delivery was not repeated. Physical-device/mail-client and third-party social-cache refresh are not claimed.

Private before/after settings, data summaries, manifests, CI and deployment receipts are retained in `.wrangler/release-checkpoints/2026-11-29-enamel-butterfly/`. The previous Worker versions above preserve the existing voting, upload and billing releases and are code rollback points; no database restore is needed. This documentation follow-up changes no deployed application source.

## Visible voting verification and results heading — released, 29 November 2026

Lance explicitly authorized commit, push and deployment through production. Application source [179c1c7](https://github.com/ljonespwc/one-change/commit/179c1c7c9a450d0572e8ce7f0b837e0c1fdffba5), based on released main f440381, is pushed to main and codex/human-voting. It preserves the current upload, live billing, admin and photo-enlargement release.

An interactive voting check now appears directly below the photos, before sharing and response controls, with “One quick check before you vote.” A waiting vote scrolls the visible prompt into view; silent checks occupy no space and saved results do not request another check. The first-opinion claim keeps a usable prompt during loading, and widget cleanup/remounting follows its actual DOM container. Results begin “Check out the results so far” with a downward arrow, without rotating acknowledgements or Change my vote. Cloudflare's interaction-only behavior and server enforcement remain unchanged.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `0606df79-ec24-4caa-ad07-f6fb4a660038` | `fb458e23-7faa-4ae7-a245-c8c8a08ad409` |
| Production | `d69a9301-dd04-4edb-aff1-3797e734fb49` | `bafa1f2a-0eba-43dc-bb59-02f147c9a797` |

Both versions are active at 100%. [Exact-source CI passed](https://github.com/ljonespwc/one-change/actions/runs/46313577336), including 105 unit/configuration checks and all 12 disposable HTTP suites. Both hosted builds passed with unchanged generated migrations. All 64 deployable client assets on each host match its build; every pre-existing runtime binding and durable table hash is preserved. Both sign-in endpoints still reject missing proofs. Deployments used `--keep-vars`; no migration or hosted synthetic vote/account/upload/payment/email was made.

Local browser checks covered 320/390/768/1024/1440 CSS px, silent and delayed checks, keyboard completion, retained-choice retry after provider failure, navigation cancellation/remount and first-vote sign-in claims. Staging's browser-only guest preview confirmed the fixed results heading, absent edit link and unchanged total; its temporary selection/introduction state was cleared. Production's existing signed-in session loaded both photos and generated a real proof silently, with the widget host immediately beneath the photos and zero height at 320px and 768px. No horizontal overflow or captured production warning/error; viewport overrides were reset. Forced interactive states use the local fixture; actual challenge frequency and physical iPad/Safari behavior are not established by these checks.

Private before/after snapshots, hashes and deployment/build logs are in `.wrangler/release-checkpoints/2026-11-29-voting-ux/`. The preceding versions above preserve billing and human-voting safeguards and are code rollback points; no database restore is needed. This release-record follow-up changes no deployed application source.

## Admin analytics, shared admin access and visitor photo enlargement — released, 29 November 2026

Lance authorized committing and releasing both features through staging and production. Application source [9088a07](https://github.com/ljonespwc/one-change/commit/9088a07463ea18754c065b98bb9eeb59f8fb54be) is based on released main 1b6a0a6 and preserves the complete upload, generation and live Stripe release. The commit contains only the requested features and their tests/documentation; untracked upload-preview images remain excluded.

Admin now includes verified new accounts, unique saved votes, member publications and confirmed live purchases, with 7/30/90-day Vancouver periods, prior-period comparisons, lifetime totals, daily trends and exact daily counts. Verified armonarani@gmail.com has the same Admin navigation and server permissions as Lance. The data comes from existing D1 records; seeded uploads, illustrative starter votes and sandbox payments are excluded. The reporting day uses explicit UTC-07:00, consistent with the released generation budget and Vancouver's current timezone.

On visitor change pages at phone/compact tablet widths up to 1000px, either photo opens independently in the shared image viewer. Published framing is preserved, with zoom, Fit, pan and Close/outside-tap/Escape dismissal. Desktop photos keep their previous behavior, and the upload viewer retains its full-source mode.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `fb458e23-7faa-4ae7-a245-c8c8a08ad409` | `c203891f-05d9-4c69-bd85-fff7d940ffc6` |
| Production | `bafa1f2a-0eba-43dc-bb59-02f147c9a797` | `853c6681-fd09-4ae5-9e15-d9346451c4b6` |

Both versions are verified active at 100%. Clean installation, hosted-migration parity, 102 core tests, three human-verification tests, all 12 disposable HTTP suites, TypeScript and both hosted builds passed. [Exact-source GitHub CI passed](https://github.com/ljonespwc/one-change/actions/runs/46308400175). All 64 deployable client assets match each host byte-for-byte and staging/production manifests match. Both deployments used --keep-vars. Runtime settings/bindings, migration ledgers, application record totals and public comparison content are preserved; foreign-key checks pass. No migration was applied and no preview dataset was copied.

Staging and production browser checks verify both selected photos, loaded image sources, zoom/Fit, dismissal, restored focus/body scrolling, compact layout and hidden desktop controls. Production was checked at 390px and 320px without horizontal overflow. Existing crop, saved-vote, delayed-transition and upload-viewer behavior passed the local checks. The live production admin page loads its saved records; the 7-day selector and daily table work. Local full-auth tests verify both administrators, aliases/unverified/unauthorized denial and access revocation after email changes. Arman's actual hosted login was not impersonated. The production IAB session displayed and acknowledged its existing unlock celebration during navigation; no new vote, account, upload, payment, generation or email was submitted. Third-party Turnstile diagnostics appeared on staging; physical-device testing is not claimed. All temporary viewport overrides were cleared.

The production dashboard includes retained historical activity, including the prior release's real paid checkout and closed test publication. This release does not erase those records or replace them with the local preview's fictional numbers. Private settings, data snapshots, manifests, logs and receipts are retained in `.wrangler/release-checkpoints/2026-11-29-admin-enlargement/`. The previous Worker versions above preserve live billing and are code rollback points; no database restore is needed. This release-record follow-up changes no deployed application source.

## Upload, AI photo creation and account release — 29 November 2026

Released through [PR #1](https://github.com/ljonespwc/one-change/pull/1), merge e61360e, followed by the scoped close-dialog copy correction 1848c6c. The final application source is **1848c6c1de1400751f45de408fdd9320c8a96f2e**. [Exact-source CI passed](https://github.com/ljonespwc/one-change/actions/runs/46306540936).

The reviewed three-step uploader now runs at `/create` inside the existing site header, navigation and footer. The local `/create-preview` wrapper and test helpers are excluded from hosted builds. Own-photo upload, optional reference photo, preparation feedback, Remove controls, framing, full-screen zoom, generation progress, saved versions, question/context, preview and confirmation are connected. Account purchases are closed receipt rows; purchase starts in the upload flow. Provider/model names are absent from the customer flow; the external ChatGPT helper remains. Disabled buttons use the not-allowed cursor. The obsolete remaining-posts sentence in the close-voting dialog was removed during live regression.

Posting is free, with one live change per account, explicit replacement, saved prior results, no monthly quota and the existing three-publications-per-24-hours abuse safeguard. Uploads are open after ten qualifying opinions. AI photo creation is US$3.99 plus applicable tax, one initial image plus one optional edit from the original or generated result. Production uses the activated separate OneChange Stripe account, restricted key, signed webhook and encrypted image-provider key. The production image ceiling is US$25/day, resetting at Vancouver midnight; staging remains sandbox with a private tester allowlist and separate storage/secrets.

| Environment | Final Worker version | Pre-release recovery version |
| --- | --- | --- |
| Staging | `c203891f-05d9-4c69-bd85-fff7d940ffc6` | `e53d4a6a-6034-4616-9fd5-5953f507401a` |
| Production | `853c6681-fd09-4ae5-9e15-d9346451c4b6` | `381bbc7c-5cdc-462c-a188-ba991a093ac3` |

Production recovery version contains the previous application plus the newly approved encrypted secrets; the previous application before secret upload was 28b334e2. Initial full-release production version was 6366b14f; the final version adds only the close-dialog copy correction. Deployments used `--keep-vars`; all pre-existing runtime bindings, including analytics, email, Turnstile and no-index, match the before snapshot. Staging omits PUBLISH_EMAILS from source configuration to preserve the runtime tester allowlist.

Validation: all 99 core unit/schema/billing tests, the separate human-verification tests, 12 disposable HTTP suites, TypeScript and both hosted builds passed. Branch, PR and merged-main CI passed. Staging exercised real email sign-in, ten normal opinions, sandbox payment/tax, real generation plus the included edit, source selection, framing/zoom, desktop/phone layout, question/preview/publication, replacement, receipt, and starting a new change from confirmation. Final staging and production serve all 64 deployable client assets byte-for-byte. Health/email readiness and public routes pass; unauthenticated billing/generation are 401 and private mail remains 404.

Lance increased the live-purchase authorization from US$1 to the standard US$3.99 package and explicitly provided his Visa through 1Password. One real production purchase completed: **US$3.99 + US$0.48 tax = US$4.47**. The saved draft returned Paid and ready, received exactly one package, generated the first image and one optional edit, published successfully, closed through the normal owner flow, and displayed the matching itemized receipt. Stripe independently reports complete/paid; checkout.session.completed and the unused preflight session's expiration both delivered HTTP 200. No recurring purchase, second charge or refund was made. Production generation usage was **US$0.122234** for two completed jobs; staging usage was **US$0.122279** for two completed jobs. These examples do not establish the cost/quality of every request.

Cleanup: the three staging test changes, four drafts and sandbox receipt are retired/archived away from Lance's account; ten staging regression votes and temporary profile/participation data were removed. The one production test change is retired, with its draft and receipt archived away from lance@toyo.ai; the first-post ten-opinion expenditure was restored to its previous zero. Real Stripe financial records, generated images, and generation cost/job ledgers are retained privately. Both accounts show no test purchases or owned test changes. All 111 pre-existing production comparison rows and 16 votes exactly match the pre-release snapshot; foreign-key checks pass. Existing local Tina data, credentials, dependencies and review images are preserved.

Recovery snapshots, secret-transfer files and logs are private under `.wrangler/release-checkpoints/upload-release/` and named `/private/tmp/onechange-*` task files. The pre-migration production D1 bookmark is `000005d8-00000000-00005132-11d63bfa5666e9f7ab268abd22463e66`. Hosted migrations 0016–0021 and 0024–0025 were applied using the fixture-free migration set. Code rollback alone does not undo the publication triggers or new schema; prefer a scoped forward fix and never restore older data over new real purchases or opinions. Physical-device testing and dispute-specific operations were not added. Cloudflare widget diagnostics can appear in browser logs; no claim of zero third-party errors is made.

## Homepage question wrapping — released, 28 November 2026

Lance approved the local wrapping fix and authorized commit, push and production deployment. Application source [97dda77](https://github.com/ljonespwc/one-change/commit/97dda779cad75b56cd6c2001f4e849f76546594f) changes only src/homepage.css and its SPEC/QA records. The release is based on fd1dd5e and preserves the already released human-voting protection. Premium AI/Stripe source, dependencies, bindings and migrations remain excluded.

At 1100px and below, the hero question uses the full card width because the existing top padding clears the promise seal. Above 1100px it retains the badge reservation. Balanced wrapping avoids an isolated final word. Copy, fonts, photos and interactions are unchanged.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `e53d4a6a-6034-4616-9fd5-5953f507401a` | `eb31f540-28af-4e42-8af8-9802c97a3660` |
| Production | `28b334e2-65f1-4035-a329-6c1abb4b1820` | `b4fa61cd-6a3a-44e4-ab6b-c020151ec07b` |

Both versions are active at 100%. All 71 unit/configuration checks, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/46232514422), including ten disposable HTTP suites, passed. All 62 built assets match each host byte-for-byte and the environment manifests match. Runtime settings (including human verification), migration ledgers and public comparison records are preserved: 110 staging / 111 production. Deployment used --keep-vars, with no migration or hosted data write.

The five homepage examples passed 55 local checks across 11 widths and 35 production checks across seven widths from 320 to 1440px, including the reported 1086px size and the 1100px boundary. No horizontal overflow, heading overflow, badge overlap, missing pair image or captured console error. The live Mike heading was visually inspected at 1086px. Browser viewport overrides were reset. The separate local-preview runtime failure was cleared by restarting Vite; no application code change was needed.

Private snapshots, manifests, protected-file hashes and receipts are in `.wrangler/release-checkpoints/2026-11-28-homepage-wrap/`. The other agent reconciled its released human-voting work into the canonical checkout during this release; a fresh preservation snapshot protects that baseline and unfinished premium work. This release changes no other canonical application files, and the separate human-voting checkout was not modified. The previous Worker versions above retain human-voting protection and are code rollback points; no database restore is needed. This documentation follow-up changes no deployed application source.

## Human voting protection — released, 28 November 2026

Lance authorized all three layers, with Turnstile visible only when interaction is needed and thorough checks for human voting. Application source [076e323](https://github.com/ljonespwc/one-change/commit/076e3231a72f23d76beab49594ef69b32aafa953) is released from the isolated human-voting checkout, based on released main c804337. The release preserves the shared-link fix and excludes concurrent premium AI/Stripe work, dependencies and migrations.

| Environment | Released Worker | Previous Worker with newly stored secret |
| --- | --- | --- |
| Staging | `eb31f540-28af-4e42-8af8-9802c97a3660` | `bba7d1f3-0719-480b-9892-434a9ff79084` |
| Production | `b4fa61cd-6a3a-44e4-ab6b-c020151ec07b` | `68b8f779-7155-412d-afeb-ba8e54e60258` |

Both final versions are active at 100%. The previous entries contain the preceding application source plus the encrypted Turnstile secret binding; the earlier shared-link application versions were ce527fe5 and 9853d0dd respectively. Deployment used `--keep-vars`. All existing runtime bindings, including analytics/email settings, match their before snapshots. Each environment adds its own public key, `HUMAN_CHECK_ENABLED=true`, and its encrypted secret. Managed widgets are restricted to their respective hostnames and do not use pre-clearance. Cloudflare Agents and every supported Personal Agent are set to Block; Search and Training remain Allow as before. Bot Fight Mode and Under Attack Mode were not enabled.

The server protects sign-in email requests, standard votes, edits and first-opinion claims with Siteverify, exact host/action/freshness checks, atomic single-use claims and shared burst limits. It reuses existing tables and the five-minute schedule. No migration, dependency, public bypass or new integration is included. Normal checks occupy zero space; the compact sign-in prompt fits narrow dialogs and the flexible voting prompt appears when required. Failures retain the user's choice; outdated tabs receive a refresh instruction. Limits are 30 vote-saving attempts/minute/account and 300/minute/network, with a separate 30/minute sign-in network ceiling. Reads and skips are unaffected.

All 71 unit/configuration checks, ten HTTP suites and both environment builds pass. [Branch CI](https://github.com/ljonespwc/one-change/actions/runs/46231990737) and [main CI](https://github.com/ljonespwc/one-change/actions/runs/46232207094) both passed for the exact application commit. Chrome tests cover silent and prompted checks, OTP/magic-link returns, retained guest choice, edits, retries, expiry, provider/widget failures, timeout, keyboard interaction, small-screen fit and cancellation. Real staging Siteverify succeeded before the deliberately invalid-email validator, sending no mail. A blocked real script produced a recoverable message and retry succeeded after unblocking without refreshing. Production voting generated a real proof invisibly, with loaded photos and no captured console errors; no production vote was submitted. Forced challenge paths use local deterministic fixtures, and physical Safari/iOS devices were not tested. Actual detection and false-positive rates cannot be established from these checks.

All 62 served client assets match each built release byte-for-byte. Durable table hashes, migration ledgers, 110 staging and 111 production comparisons, existing votes (11 production at verification), accounts/profiles, participation, reports and completion-email records are unchanged. Transient verification/rate-limit records may reflect the checks and scheduled pruning. No hosted synthetic account, vote, upload or email was created. Production test requests without proofs were rejected before mail delivery.

Private before/after hashes, deployment logs and verification receipts are in `.wrangler/release-checkpoints/human-voting/` in the release checkout. The previous Worker versions above are code rollback points; no database restore is needed. Rolling back removes application verification and rate limits while the separate Cloudflare Agent policy stays in place, so prefer a scoped forward fix. Do not restore old data over genuine new participation. This release-record follow-up changes no deployed application source.

## Shared-link homepage return — released, 28 November 2026

Lance authorized committing, pushing and deploying only the shared-link return fix. Application source [6078bdf](https://github.com/ljonespwc/one-change/commit/6078bdfc30c92318f482a230983bb2d23533f0be) preserves the original comparison when visitors follow Meet OneChange from SMS/social-tracked URLs, including public results. Return navigation retains view=results and removes unrelated tracking parameters; external and unrelated paths remain rejected.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `ce527fe5-dc26-40e6-94e1-34cff314d18c` | `c05b2ee9-a957-4c14-9fac-164b746be0fd` |
| Production | `9853d0dd-7f70-486a-b1ac-a719fcd9b2be` | `eb48fa24-e9f2-4cbc-b848-758f89e7ad40` |

Both versions are verified active at 100%. All 68 isolated-release tests, both builds and [exact-source CI](https://github.com/ljonespwc/one-change/actions/runs/46228596067) passed, including nine disposable HTTP suites. Both hosts serve all 62 built assets byte-for-byte. Runtime settings, migration ledgers and all public comparison records/counts are unchanged (110 staging, 111 production). Deployment used --keep-vars; no migration or hosted data write was performed. PUBLISH_EMAILS and the separate posting/UI finding remain unchanged.

Live production checks in fresh Chrome Incognito sessions passed tracked comparison → homepage → same comparison, tracked public results → homepage → same results, and a plain-link control. Both homepage return buttons were exercised; the final results images loaded and no console errors were captured. No votes, accounts, email or uploads were submitted during this release. Premium AI/Stripe application code, dependencies, configuration and migrations are excluded; canonical unfinished work is preserved.

Private snapshots, manifests and receipts are in `.wrangler/release-checkpoints/2026-11-28-shared-return/`. Previous Worker versions above are code rollback points; no database restore is needed. This documentation follow-up does not change deployed application source.


## Response labels and seed starter counts — released, 28 November 2026

Lance authorized publishing the approved labels, verifying production, then adding varied 10–20 starter votes to each of the 110 seeds. Application source [062239b](https://github.com/ljonespwc/one-change/commit/062239b23ad566381ff2b950b3a3dfedbc4d6939) updates the shared five labels, social-image renderer/asset, Open Graph/Twitter alternative text and cache-busted image URL, plus verification and documentation. Premium AI/Stripe source, dependencies, bindings and migrations are excluded.

The exact response order remains -2 through +2: **Don't do it! / Hmm, not quite / Maybe, maybe not / Sure, looks good / Go for it!** Existing stored numeric votes are unchanged. Default social metadata uses `/brand/homepage-social-20261128.jpg?v=responses-20261128` to refresh the rendered positive label.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `c05b2ee9-a957-4c14-9fac-164b746be0fd` | `15c6331f-64ed-4e0a-95b7-4dc71400e295` |
| Production | `eb48fa24-e9f2-4cbc-b848-758f89e7ad40` | `2a7e5ac0-66b1-4aa2-bfe0-886dd33b8e11` |

Both versions are verified active at 100%. All 65 isolated-release tests, staging/production builds and [exact-source clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/46205168790), including nine disposable HTTP suites, passed. All 62 built assets match each host byte-for-byte and both manifests match. Runtime settings, migration ledgers and existing content/framing/image references were preserved. Deployment used --keep-vars and no migrations. Browser checks verified the new labels in the live homepage chart and voting controls, correct social metadata, Escape/focus restoration and the production 390px voting layout without overflow or captured console errors. No hosted vote, account, upload or email was created by release verification.

### Authorized starter-count operation

Only after production verification, a separately recorded data operation updated `comparisons.baseline` for the exact 110 ownerless, tagged `launch-2026-11-27` seeds. Staging passed before production. All 110 original/edit pairs were reviewed to choose hypothetical favourable, undecided, negative and divided distributions; the five homepage examples keep the same general sentiment as their preview charts. There are **1,642 illustrative counts**, **10–20 per change**, and 98 distinct five-value distributions. They are not survey evidence or real participation. Lance will tell initial testers; no public notices, labels or additional public metadata were added.

The single guarded statement requires every expected ID, source ID, batch, ownerless state, original baseline, provenance, live/visible status and 100-vote limit to match, with exactly 110 distinct targets. Disposable SQLite checks covered a conflicting row, missing target, all-or-none application, repeat protection and preserving Tina. Public APIs verified every result on staging (110) and production (111). Every other comparison field, Tina's whole row, actual votes, participation records, account counts, email counts and migration ledger remained identical. Real vote rows were zero before and after this operation. All seeds remain eligible; the anonymous production feed puts Tina before them. A live results-page browser check displayed the new counts and all five response labels without errors. Re-running the completed operator verifies the existing values without adding them again.

Private operational records are in the canonical checkout's `private/seed-starter-votes-20261128/`: `plan.json`, `inventory.csv`, contact sheets, before/after snapshots, recovery bookmarks, guarded SQL, operator and verification receipts. These files and participant media stay out of Git. The private operator's `verify staging` / `verify production` checks expect the immediate-operation vote/account snapshot; later genuine activity can legitimately change those records and must be reviewed, never overwritten. The initial launch-import manifests retain their historical zero baselines; their exact-match import/verify modes will now correctly refuse the changed baseline. Use the starter-count inventory to reconcile current baselines, and do not reapply an old zero-count manifest.

To remove the illustrative counts later, restore only the 110 baseline fields from the private before snapshot, guarded by matching IDs, seed flags and currently expected baseline values. Preserve every row in `votes`; never restore the entire database to remove starter counts. No removal has been performed. Baselines add to real votes for the existing 100-vote feed threshold; no fake voters, unlock credits or demographic profiles were created. Ownerless seeds cannot queue completion emails. Member uploads retain priority regardless of either type of count.

Application rollback uses the previous Worker versions above; it does not change the starter baselines. The label-release receipts are in `.wrangler/release-checkpoints/2026-11-28-response-labels/`. This documentation follow-up changes no deployed application source.

## Homepage results previews — released, 28 November 2026

Lance approved the local preview and authorized commit, push and production deployment. Application source [5198666](https://github.com/ljonespwc/one-change/commit/51986668cb32367e5964cc9012d109135e448246) changes only Homepage.tsx, homepage.css and its SPEC/QA records, isolated from main 912024a. Existing premium AI/Stripe source, dependencies, bindings and migrations are excluded.

The selected homepage hero has a See results action. Its compact modal shows What 100 opinions can look like, the selected question and tiny photo pair, then the existing five-reaction chart. All five examples have different static distributions totalling 100; no votes are inserted into any comparison or account.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `15c6331f-64ed-4e0a-95b7-4dc71400e295` | `d86247cc-8f50-4c1e-ac87-d0adc1b37036` |
| Production | `2a7e5ac0-66b1-4aa2-bfe0-886dd33b8e11` | `9ecaa4e3-32e8-4d1b-892f-cdfd4bc33759` |

Both versions are verified active at 100%. All 65 isolated-release tests, both environment builds and [exact-source clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/46201541945), including nine disposable HTTP suites, passed. All 62 built assets match each host byte-for-byte, and staging/production manifests match. Runtime settings, migration ledgers and existing public content/framing/image references are preserved; public inventory remains 110 staging / 111 production. Deployment used --keep-vars, with no migrations or hosted test votes, accounts, uploads or emails.

Browser checks opened all five previews on both hosts: selected questions, loaded thumbnails, counts and percentages match the approved local version. Close/Back to the photos and Escape preserve the selected example and restore trigger focus. The production 390px modal fits all rows and the return action without horizontal overflow; local 320px scrolling was verified before release. No captured console errors. Analytics test markers were used and viewport overrides were reset. Physical-device testing is not claimed.

Private snapshots, manifests and receipts are in `.wrangler/release-checkpoints/2026-11-28-homepage-results/`. The previous Worker versions above are code rollback points; no database restore is needed. This documentation follow-up changes no deployed application source.

## Homepage ideas, portrait crops and voting reminder — released, 28 November 2026

Lance approved all reviewed homepage changes and the sincere change-page reminder, then explicitly authorized committing, pushing and deploying through production. Application source [d41c706](https://github.com/ljonespwc/one-change/commit/d41c706d4d845ca039439f11495d5391ac8a4843) is isolated from released main feee08b. Premium/AI/Stripe source, dependencies, bindings and migrations are excluded.

The homepage now includes all 30 approved pastel question tags under “Or maybe…”, with opposite-angle desktop hover movement and a 12-question phone view that expands to all 30. The purple invitation uses the community copy and “Help someone decide” action. Alex and Lou use matched 768 × 1024 portrait crops in the cards and hero. The voting page adds the approved sincere reminder in muted 15px text between the question and choices, inside the existing controls pane so it disappears with results and returns when editing a vote.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `d86247cc-8f50-4c1e-ac87-d0adc1b37036` | `efece8b4-7ade-4645-9c35-64919d1c3db2` |
| Production | `9ecaa4e3-32e8-4d1b-892f-cdfd4bc33759` | `326f9d1f-c4dd-4a62-8260-27434a19ae7c` |

Both versions are verified active at 100%. All 65 isolated-release tests, both environment builds and [exact-source clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/46200086897), including all nine disposable HTTP suites, pass. All 62 built client assets match each host byte-for-byte; staging and production manifests are identical. Runtime settings and migration ledgers are unchanged. Deployment used --keep-vars and applied no migrations. Public inventory remains 110 staging / 111 production, with existing copy, framing, image references and vote totals preserved.

Hosted desktop/390px checks verified both portrait selections, loaded images, all 30 desktop tags, 12/30 phone expansion and collapse, community copy/action and the exact readable reminder without horizontal overflow or console warnings/errors. The desktop tag moved to the opposite angle on hover. Local browser verification covered the reminder disappearing with the real results transition and returning when editing; no hosted vote, account, report, email or upload was created. Smoke visits carried the analytics test marker, and viewport overrides were restored.

Private receipts, snapshots, manifests and gates are in `.wrangler/release-checkpoints/2026-11-28-homepage-reminder/`. Previous Worker versions above are code rollback points; no database restore is needed. This release-record follow-up changes no deployed application source.

## Homepage refinements and paired-photo loading — released, 28 November 2026

Lance authorized committing, pushing and deploying the reviewed homepage tweaks and slow-photo fix through staging to production. Application source [ad9f8ba](https://github.com/ljonespwc/one-change/commit/ad9f8ba4487239b6920f9d73f2bd58fe9c2b7a73) was isolated from released main 2b8d7d0 in the existing release checkout. Premium/AI/Stripe code, dependencies, bindings and migrations are excluded; canonical unfinished work is preserved.

The homepage removes all floating reaction stickers, tightens the examples gap, enlarges the two section headings, begins its supporting paragraph with “Weigh in on a few changes, then share your change.” and uses the uppercase GIVE YOUR OPINION CTA. Next/Skip now wait for both actual incoming image elements to decode, then move those same nodes into view. The existing 190ms outgoing and 520ms incoming/height animations remain. A slow, failed or timed-out load keeps the old pair and supports retry.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `efece8b4-7ade-4645-9c35-64919d1c3db2` | `a660b9a8-e3e9-4eee-8317-eb363c396a70` |
| Production | `326f9d1f-c4dd-4a62-8260-27434a19ae7c` | `5ba04e92-2a85-4d49-926a-563e565509b4` |

Both versions are verified active at 100%. All 65 isolated-release tests, nine disposable HTTP suites, environment builds and [exact-source clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/46196564321) pass. All 62 client assets match each host byte-for-byte; staging/production manifests match. Runtime settings and migration ledgers are unchanged; deployment used --keep-vars and applied no migrations. Public inventory/content remain 110 staging / 111 production changes, and saved vote totals did not decrease. Health, private-mail and missing-change boundaries pass.

Local deterministic browser checks delayed each photo independently by three seconds and covered failure/retry, timeout, cancellation, reduced motion and mobile after a preview vote. Hosted staging reproduced timeout/retry under throttling; production repeated a slow transition at 390px. Both probes confirmed identical prepared/displayed nodes, both photos ready before the existing animation, no visible mixed/unready pair and correct heading focus. Homepage desktop/phone checks confirmed copy, type, spacing, removed stickers, loaded photos and no horizontal overflow. No captured console warnings/errors. Browser overrides were restored; no hosted vote, account, email, report or upload was created. Test page views were tagged. Physical-device performance was not separately tested.

Private receipts, snapshots, manifests, gates and browser evidence are in the release checkout's ignored `.wrangler/release-checkpoints/2026-11-28-photo-homepage/`. Code rollback can use the previous Worker versions above; no database restore is needed. This release-record follow-up changes no deployed application source.

## Marketing photos, supporting copy and legacy cleanup — released, 28 November 2026

Lance approved the reviewed homepage, seven real-original/approved-edit pairs, both generic sharing cards and both empty-feed copy states, and explicitly requested removal of the older fully AI-generated examples. Application source [3c9b25f](https://github.com/ljonespwc/one-change/commit/3c9b25f29b814368ac5552e357a9ec37f0d1ca9a) was isolated from current released main cfa4e4d. AI generation, Stripe, premium services, package changes, new bindings and schema migrations are excluded. Concurrent canonical work remains intact.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `a660b9a8-e3e9-4eee-8317-eb363c396a70` | `0700855c-b142-4165-8617-325698583946` |
| Production | `5ba04e92-2a85-4d49-926a-563e565509b4` | `9e42595e-8b87-4122-82c8-a7dbd9a8b15a` |

Both versions are verified active at 100%. All runtime settings/bindings match their before snapshots using --keep-vars. Both environments serve all 62 built assets byte-for-byte, with identical client manifests. [Exact application-source CI](https://github.com/ljonespwc/one-change/actions/runs/46192532911), all 65 tests, TypeScript/Vite builds and all nine existing HTTP suites pass.

Homepage placements are Maya copper curls (default), Alex beard removal, Lou fuller lips, Mike slimmer shape and Dalia without makeup, with the explicitly approved reactions. “Got someone in mind?” and section spacing are live, and square thumbnail letterboxing/separators match the card colour. Nat curtain bangs appears in both empty-feed states. Lena dark red lipstick appears in the square invitation card and wide Open Graph/Twitter preview; both lead with “A new look. A big decision.” Default title/description metadata matches the approved copy. Individual change previews remain tied to their own question/photo.

Production now has **111 comparisons: Tina plus all 110 approved pairs**. Exactly five legacy unowned rows were deleted: maya-fringe, marcus-clean-shave, priya-round-frames, owen-green-jacket and elena-hoop-earrings, together with their five attached votes. There were no attached reports, moderation actions or completion emails. Staging already contained no legacy rows and remains at 110. The cleanup used an explicit ID/image/unowned/non-seed guard and one atomic D1 batch; a disposable check proved preservation and full refusal if a target becomes owned. Tina and all 110 approved rows are identical in every field before/after. The 220 staging and 222 production original/edit image hashes match. Accounts, profiles, participation/unlock/spent-credit records, email state, schema and migration ledgers are unchanged. Removing the five old opinions removes those opinions from the displayed vote count but retains existing upload access.

All 22 obsolete static photo files are removed from the public source/build: 11 fictional diptychs, ten previous homepage derivatives, and the old Nov 26 social JPEG. Every old asset URL was checked and no longer serves an image. All five former comparison APIs/image routes return 404; a browser visit to an old change shows the normal unavailable message. A full public feed walk reaches 111 production changes without repeats, with Tina first and approved seeds following. The current local database's eleven original unowned fixtures and their eight associated votes were also removed after a SQLite backup; all 26 other local changes, owned uploads and account/participation tables remain intact. Tests use a neutral upload image outside public assets. Historical test migration fixtures and private recovery evidence are not hosted content.

Production browser checks verify all five homepage questions/reactions, loaded images, desktop/390px layouts, the Lena sharing dialog and dismissal/focus, and Tina's original/proposed photos. Staging homepage/sharing checks also pass. No captured console warnings/errors or horizontal overflow. The previously approved fresh/caught-up empty layouts were visually checked locally; exact deployed component/asset hashes match. No synthetic live vote, account, upload, email or share was sent. Browser checks use the analytics test marker. Third-party social-platform cache refresh was not forced.

Recovery bookmarks, complete private row snapshots, the guarded cleanup SQL, source/build/deployment receipts, image hashes and before/after integrity checks are in the isolated checkout's ignored `.wrangler/release-checkpoints/2026-11-28-marketing-cleanup/`. The canonical folder contains the local SQLite recovery copy and cleanup receipt. Prefer a forward fix: rolling back to the preceding Worker would restore the obsolete bundled marketing images. Do not restore an entire old database merely to undo code or recover a legacy example and overwrite newer participation. This release-record follow-up changes no deployed application source.


## Launch inventory, member-first feed and commentary — released, 28 November 2026

All 110 approved pairs are live in production and staging with Lance's final export #11 copy, 59 contexts, exact approved framing/media and internal seed/provenance fields. Public IDs are ordinary random UUIDs; seed identity is not exposed in URLs, public APIs or metadata. The approved Original photo label, prominent creator commentary, member-first feed and expanded category matching are released as application source b733a8d. Production contains 116 changes: these 110 plus Tina and the five existing examples, with the five pre-existing votes preserved. Seeds started with zero votes. Billing, AI generation, premium services, removal of older examples and homepage replacement are excluded. Review: https://onechange.me/c/f9ecdaf8-e09d-4595-8260-59204e81ffb2.

Lance explicitly authorized this release and then requested removing the public seed prefix. Application source [b733a8d](https://github.com/ljonespwc/one-change/commit/b733a8d5763d1989b7df6c5f85980668b560a3cf) was isolated from released main 46971b5. The application delta is confined to worker/feed.ts, src/styles.css and the voting-page photo label in src/App.tsx. All existing released homepage/contact/analytics/email code is preserved. Only additive migration 0023 was applied to production; staging already had it. Migrations 0016–0021 and all concurrent payment/generation source remain excluded.

| Environment | Released Worker | Previous Worker |
| --- | --- | --- |
| Staging | `0700855c-b142-4165-8617-325698583946` | `39fad942-0e1c-4f8f-970e-3a710a09def9` |
| Production | `9e42595e-8b87-4122-82c8-a7dbd9a8b15a` | `c03ef5d7-a849-4b9e-b22c-ff19dba03154` |

Both are verified active at 100% traffic, with unchanged runtime bindings/settings using --keep-vars. The isolated release passed 65 unit/schema checks, all nine disposable HTTP suites, TypeScript/Vite builds and [exact-source clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/46177277911). All 69 built client assets match both hosts. Desktop and phone browser checks verify commentary, labels, loaded photos, no horizontal overflow and sharing preview/dismissal. No synthetic hosted votes, accounts or emails were created.

Every production seed's final copy, framing, flags and all 220 served image hashes match the approved manifest. Originals are the approved real photos; selected edits are the approved lossless delivery files. The import transferred no staging accounts, sessions or votes. Seed owners remain null and baselines zero; feed limit is 100. Real member uploads stay ahead regardless of seed votes. A seed reaching its limit leaves the feed but retains its direct link/results and never sends a completion email. Eligibility and urgency weights are preserved. The six older untagged rows retain normal priority until the separately requested cleanup; they are not all real member uploads.

The initial descriptive public IDs were corrected before any seed votes existed. An atomic update on each database replaced only the 110 seed IDs with matching random UUIDs, guarded against votes/reports/email or moderation references. Every non-ID field, all six existing production rows and foreign-key integrity were verified unchanged. Current change/share/results/image links and canonical/social metadata use opaque IDs. Old seed-prefixed links no longer resolve; the private review index and environment manifests use the new IDs. This was a data-only correction; no new routing or alias system was added. Internal batch/source/provenance flags remain available for later retirement; public seed presentation remains undecided.

Private release evidence is in `.wrangler/release-checkpoints/2026-11-28-launch-seeds/`. Import manifests, exact copy SHA, upload/readback verification, recovery bookmarks and the old-to-new ID map are in `private/launch-photo-review-2026-11-27/production-import-2026-11-28/`; staging has its corresponding folder. The initial manifests and receipts are archived under before-public-id-fix. Code can roll back to the prior Worker versions while retaining the additive schema, current IDs, images and vote data. Do not restore an older database to undo code, and do not remove the older examples or alter homepage selection as part of this release.


Lance authorized independent Cloudflare staging/production, real account email, GitHub and GoDaddy connection on 24 November 2026. Paid generation and billing remain unconnected. This file records infrastructure; SPEC.md remains the product source of truth.


## Founder completion emails — released, 28 November 2026

Lance approved the three inbox previews and explicitly requested committing, pushing and deploying the connected email feature. Application source [050f81c](https://github.com/ljonespwc/one-change/commit/050f81cc870e11fe9bfa8bb1c95fc29212fcbe18) was isolated from released main `192ec88`. It adds completion queuing, the approved HTML/plain-text templates, stable-account first/second/later version selection, exact private results links, send history in Admin, notification preferences and a scanner-safe opt-out page. Billing, generation, uploader changes and their migrations 0016–0021 are excluded; existing released homepage, analytics and contact code are preserved.

| Environment | Released Worker version | Previous version |
| --- | --- | --- |
| Staging | `39fad942-0e1c-4f8f-970e-3a710a09def9` | `30c349de-faf8-444f-95e2-a73c511ab498` |
| Production | `c03ef5d7-a849-4b9e-b22c-ff19dba03154` | `a6d3ea87-fc78-4d95-bc22-1ffebb9cdd75` |

Both versions are verified active at 100% traffic. The isolated release passed 58 unit/schema/contact/analytics checks, TypeScript/Vite builds, all eight disposable HTTP suites and [exact-source clean-install GitHub CI](https://github.com/ljonespwc/one-change/actions/runs/46157222625). The larger canonical working tree's earlier 77-test result includes separate unreleased billing checks. Each host matches all 69 reviewed client assets byte-for-byte, and staged/production client manifests match.

Only additive migration `0022_completion_emails.sql` was applied after the released 0015 schema. Recovery bookmarks were retained before migration. Historical completions are recorded as skipped, preventing a launch backlog. Existing data, schema guards, photo hashes and runtime bindings/settings are preserved, with only the intended `COMPLETION_EMAIL_ENABLED=true` variable and `/email-preferences/*` routing addition. Production still has six comparisons, five votes and one account/profile; staging remains empty. Foreign keys pass. Neither environment had an eligible completion or queued email at verification.

The existing `*/5 * * * *` schedule is active. A real scheduled invocation on each released Worker completed with outcome `ok` and no exceptions. Automatic sending is enabled for future eligible completions. Tests exercise the actual vote → scheduled Worker → local email flow, all three versions, duplicate protection, retries and unknown send outcomes. No synthetic production votes, completions or email messages were created. The previous inbox previews established actual delivery of the approved templates; this release does not claim a new natural production-completion email has arrived.

The private button targets `/your-comparisons/{id}`, with normal account authorization. Disposable integration tests verify signed-out magic-link return to that exact change, the owner receiving its results and other accounts being denied. Live checks verify unauthenticated private results/preferences/admin history denial, staging account entry and the production private-link sign-in dialog without changing its destination. Browser smoke checks used the analytics test marker and captured no warnings/errors. Account/preferences/history rendering and mobile behavior were verified with disposable local data in design-qa.md; no fresh hosted login or preference change was submitted.

Private release evidence is in `.wrangler/release-checkpoints/2026-11-28-founder-emails/`; the production sign-in screenshot is in the chat workspace's `outputs/founder-emails-2026-11-28/release/` folder. To pause new sends, explicitly set `COMPLETION_EMAIL_ENABLED=false`. Code can be rolled back to the previous versions above while retaining the additive schema and send ledger. Never restore an older database merely to undo code, and never automatically resend `uncertain` records. This documentation follow-up changes no deployed application source.

## Homepage copy and three use cases — released, 28 November 2026

Lance approved the homepage preview and explicitly requested committing, pushing and deploying only the homepage changes. Source [37588d9](https://github.com/ljonespwc/one-change/commit/37588d9d587c68b80713075893ca53c1f2de6353), including [97510f1](https://github.com/ljonespwc/one-change/commit/97510f10e2790775ec4d6d4a9458fef278fc301b), was isolated from released main `181ffc2`. The application delta consists only of `src/Homepage.tsx`, `src/homepage.css` and three SVGs under `public/brand/icons/`: the approved hero copy, For you / For a friend / For your partner row, closer peach-panel spacing and the final supporting-paragraph width refinement. Existing analytics, contact/footer, submission flows and other application behavior are preserved. Concurrent billing, generation and upload work is excluded.

| Environment | Final released Worker version | Version before this homepage release |
| --- | --- | --- |
| Staging | `30c349de-faf8-444f-95e2-a73c511ab498` | `e89611fa-a67a-4fd5-aa57-76a88d6d8d61` |
| Production | `a6d3ea87-fc78-4d95-bc22-1ffebb9cdd75` | `41e22c33-7371-4026-8952-3e3229dee479` |

Both final versions were verified active at 100%. The initial homepage deployment used staging `c74284af-b514-49c9-8414-ad384926aa74` and production `22173338-9d39-4e65-ad64-9f97e8c8bb54`; the final versions above also remove the smaller paragraph's 430px desktop cap. At a 1280px viewport, both supporting text blocks measure 564px, with no horizontal overflow. The existing phone width rule remains.

Clean installation, all 45 unit/schema/contact/analytics tests and TypeScript/Vite builds passed. [Exact-source GitHub CI](https://github.com/ljonespwc/one-change/actions/runs/46118916111) also passed migration parity and all seven disposable HTTP suites. Staging passed before production; each final host matches all 69 built assets and the staging/production client manifests are identical. Desktop and 390/320px browser checks confirmed the approved copy, icons, example selection, peach-panel spacing and Get started navigation. Final desktop browser checks confirmed the wider paragraph on both hosts. Smoke visits used the analytics test marker; no live vote, account, upload or email was created.

Deployment gates checked the exact remote source commit, clean release tree, five-file application scope, expected active version and target resources. Deployments used `--keep-vars`. Before/after snapshots confirm unchanged runtime bindings/settings, aggregate data and schema. Production retains six comparisons, five votes, one account/profile and seven identical photo hashes; staging remains empty. No hosted migration was applied; ledgers remain through 0015. The versions before this release are code rollback points; no database restore is needed.

Private evidence is retained in the ignored `.wrangler/release-checkpoints/2026-11-27-homepage-copy/` and `2026-11-27-homepage-copy-width/` directories. Browser screenshots are in `/Users/lancejones/Documents/ChatGPT/One Change Comparison App/outputs/homepage-release-2026-11-27/`, including `production-final-hero.jpg` and `production-final-page.jpg`. This documentation follow-up changes no deployed application source.

## Footer font reduction — released, 27 November 2026

Lance approved the local preview and explicitly requested an isolated commit, push and deployment. Source [2a22ed5](https://github.com/ljonespwc/one-change/commit/2a22ed56a22f5a7b849a5e327a13b1ae0fa97865) is based on the latest released main, 1ee0ae8. The only application delta is twelve font-size declarations in `src/creator.css`: both footer introductions and links move from 18 to 17px on desktop, 16 to 15px at the medium breakpoint, and 15 to 14px on phones. Existing analytics, contact flow, spacing, artwork and behavior are preserved. Unfinished billing/upload work is excluded.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `e89611fa-a67a-4fd5-aa57-76a88d6d8d61` | `7e818992-5714-482e-8846-69f210a6ba12` |
| Production | `41e22c33-7371-4026-8952-3e3229dee479` | `6597aa9d-9334-411e-b772-53e13a79e024` |

Both released versions were verified active at 100%. Clean installation, all 45 unit/schema/contact/analytics tests and TypeScript/Vite builds pass; [CI](https://github.com/ljonespwc/one-change/actions/runs/46115561046) also passes all seven disposable HTTP suites and migration parity. The source delta was independently checked against the preceding main: no other application/configuration/dependency/schema changes. Each deployment was gated on the expected live version, exact remote commit, clean working tree and correct build target; any failed gate stops deployment.

Staging passed before production. All 66 directly served assets match their builds on both hosts; staging and production client manifests match exactly. Browser checks at 1280, 1024, 390 and 320px confirm all four footer text elements use the intended sizes, exactly aligned desktop rows, one footer and no horizontal overflow. Production homepage/footer and the sharing dialog, Escape and restored focus also pass; no captured console errors. Smoke visits used the existing analytics test marker so they are excluded from launch reporting. No new production account, vote, upload or email was created.

Deployments used `--keep-vars`. Before/after comparisons confirm identical runtime bindings, runtime settings, existing aggregate data and schema. Production retains six comparisons, five votes, one account/profile and seven identical photo hashes; staging remains empty. No migration was applied; both ledgers remain through 0015. Private verification evidence and the production footer screenshot are in this checkout's ignored `.wrangler/release-checkpoints/2026-11-27-footer-font/`. Previous Worker versions above are code rollback points; no database restore is needed. This release-record follow-up changes no deployed application source.

## PostHog analytics — released, 27 November 2026

Lance explicitly authorized preserving the deployed contact/footer release and taking analytics through production. Source [d4d1624](https://github.com/ljonespwc/one-change/commit/d4d1624e860334c3a24bda3271c3a4a04def32e3) reconciles analytics source 5a678a0 with the contact release 38d507e and its release record 04e0cfd. Relative to that production baseline, the change is analytics only. Unfinished premium/billing/upload work and migrations 0016/0017 remain excluded; the canonical dirty checkout was untouched.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `7e818992-5714-482e-8846-69f210a6ba12` | `785b1570-c0fd-4e3f-81b1-990b7d9f4cbe` |
| Production | `6597aa9d-9334-411e-b772-53e13a79e024` | `ef37146e-cb3c-4a99-ab44-bd6a0ada1e8c` |

The production version is verified active at 100%. Staging passed before production; both use the same reviewed client assets. [Final-source clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/46066574295) passed all 45 unit/schema/contact/analytics checks, TypeScript/Vite build and seven disposable HTTP suites. The merged source also passed local tests/build. No schema migration was needed or applied.

Hosted checks verify database/email health, analytics configuration, private inbox denial, and byte-for-byte matches for all five JavaScript/CSS bundles and six contact artwork files. Browser checks confirm homepage entry, contact navigation, preserved footer and sharing dialog, and production voting/public-results pages without captured console errors. Production still serves six feed items. No hosted account, vote, upload or contact email was created in this analytics release. Existing runtime bindings, including pilot/email settings, were compared and preserved with `--keep-vars`; only the two analytics variables were added to production. The deployment script asserts the expected active version before writing, and stops if another release appears.

MCP independently verified receipt of real production browser events for home, voting, contact, public results and homepage_started. All smoke visits carry `environment=production`, `is_test=true` and the named test run, and contain no stored IP address, email or page title. The five saved [launch dashboard](https://us.posthog.com/project/772698/dashboard/2422874) reports exclude test traffic and execute successfully. The [initial analytics CI](https://github.com/ljonespwc/one-change/actions/runs/46063035894) and disposable browser journeys also verify guest-to-sign-in identity continuity, first-opinion claim, profile completion, ten-vote unlock, all upload steps/publication, results, sharing, sign-out, and vote-edit attribution. Both homepage-to-saved-opinion and upload-to-publication test funnels converted through every step. Voting still saves when analytics/config requests are blocked. See ANALYTICS.md for definitions and browser-capture limits.

The initial analytics-only staging version 8a448c69 preceded the separate contact rollout and is superseded above. The earlier release collision was resolved with Lance's explicit approval. Runtime credentials and verification receipts remain outside Git. To stop capture without changing product behavior, remove/disable POSTHOG_PROJECT_TOKEN. The previous production Worker version above is the code rollback point and preserves contact/footer; no database rollback is needed. This release record follow-up changes no application source.


## Contact postcard and shared footer — 27 November 2026

Lance approved committing, pushing and deploying the contact page and standardizing the reviewed footer across the site. Source [38d507e](https://github.com/ljonespwc/one-change/commit/38d507e2a7fcd3e57c2891cd3998d95edfb768a9) was isolated from remote main in `codex/contact-footer-release`. Billing, Stripe, credits, the upload prototype, analytics source and migrations 0016/0017 are excluded. Their original working files remain intact.

The live [contact postcard](https://onechange.me/contact) uses the approved introduction, artwork and form. The shared footer has a faint dotted divider, orange P.S., Know someone with strong opinions? / Invite them and A question for the human behind this? / Contact us. Desktop introductions and links occupy aligned separate rows; phone groups stack. Invite them preserves the existing site-sharing dialog.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `785b1570-c0fd-4e3f-81b1-990b7d9f4cbe` | `8a448c69-5ab5-4e92-8310-56911299f5d8` |
| Production | `ef37146e-cb3c-4a99-ab44-bd6a0ada1e8c` | `cc336d00-4e7c-410e-82d2-1d05934c9f8d` |

Both released versions were verified active at 100%. [Clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/46063352983) passed all 41 unit/schema/contact checks, TypeScript/Vite build and seven disposable HTTP suites. The isolated local checks also passed. Eight local routes each render exactly one footer; eight viewport widths from 320 to 1440 px passed. Staging and production browser checks cover contact, shared-footer navigation, sharing dismissal/focus and narrow layouts, with no captured errors, broken images or horizontal overflow. Physical devices were not tested.

All 65 served assets match each environment's build, and the full staged/production client manifests match. Health/email readiness, contact metadata/canonical routing and private endpoint denial pass. Production retains six comparisons, five votes, one account/profile and seven identical photo hashes. Existing aggregate data and schema snapshots match; no migration was applied, and both ledgers remain through 0015. `--keep-vars` preserved existing runtime bindings; the expected runtime routing change adds `/contact`.

`POST /api/contact` sends to the fixed `lancecj@gmail.com` recipient through the existing Cloudflare email binding, from `hello@onechange.me`, with the visitor as Reply-To. No contact text is stored in D1. Same-origin, field/size, honeypot and existing-table rate limits protect delivery. A real production browser submission reached the success state and was independently confirmed in Lance's Gmail Inbox at 20:28:43 UTC on 27 November. This intentionally sent one release-test email and created contact rate-limit records; no live vote, account, report or comparison was created.

A concurrent analytics release reached staging during preparation. The predeployment assertion detected it, but a newline-separated shell sequence continued into deployment after the assertion failed. The overlap was reviewed before production: analytics source remains separate and production was still on the prior admin release. The preceding staging analytics bindings were preserved. The last staging admin-only version was `8549b019-8d82-4927-9ade-ac7806aa587a`. Future gated release commands must stop on a failed assertion rather than continue to a deploy.

Private snapshots and verification receipts are retained in the canonical checkout's ignored `.wrangler/release-checkpoints/2026-11-27-contact-footer/`. Browser screenshots are in the attached chat workspace's `outputs/contact-release-2026-11-27/`. The previous production Worker version is the code rollback point; no database restore is needed. This documentation follow-up changes no deployed application source.

## Admin reports and manual moderation — 26 November 2026

Lance authorized committing, pushing and deploying the tested dashboard. Source [42f2aa7](https://github.com/ljonespwc/one-change/commit/42f2aa7d6a1a521adc09844ddc3a95083a5140c8) adds `/admin`, restricted on every API request to the authenticated, verified exact `lancecj@gmail.com` account. Reports enter the grouped Needs review queue without changing public visibility. Dismiss resolves reports; confirmed Remove hides public access; Restore respects creator closure and feed limits. Saved photos, votes, participation credit and posting usage are preserved.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `8549b019-8d82-4927-9ade-ac7806aa587a` | `ba13cd26-4c9f-4144-8aed-cc6b4472e6e8` |
| Production | `cc336d00-4e7c-410e-82d2-1d05934c9f8d` | `3d016026-b299-4c19-805e-1765ed587a9e` |

Both versions are verified active at 100%. [GitHub clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/45946329711) passed all 33 unit/schema checks, TypeScript/Vite builds and seven disposable HTTP suites. The new admin suite verifies exact verified-email access, actual email-change revocation, origin checks, report intake, visibility, dismissal, newer-report preservation, stale-tab conflicts, removal/restoration, uploaded-image privacy, concurrent vote/extension guards, pagination and history. Existing six suites cover milestones, onboarding, creator context, participation, account and hosted behavior.

Real disposable browser flows cover guest reporting, email-code admin login, review, cancel/remove/restore, history, dismissal, ordinary-account denial and empty/resolved views. Eight widths from 320–1440 px, reduced motion and Escape pass; fresh non-admin-route header checks additionally pass at 1001/1024/1100/1180 px. Hosted checks on both environments cover the admin sign-in screen/modal, Escape and private API denial at 1440/390/320 px, plus the homepage. No recorded page errors. Authenticated moderation was tested with real disposable Worker/D1 accounts; hosted checks did not send email, sign in or mutate live reports. Physical devices were not tested.

The isolated release export matches all 194 committed source files; all 59 directly served assets match their built bytes on both hosts and the staged/production client assets match. An initial production check briefly received the previous HTML during deployment propagation; fresh checks and browser reruns passed. Existing runtime bindings and launch settings are preserved with `--keep-vars` and before/after metadata comparison.

Recovery bookmarks were recorded before applying the generated, fixture-free migration `0015_report_review.sql` to staging then production. Existing comparison fields, reports, votes and seven production photo hashes match before/after; foreign keys pass. New moderation fields default to visible, existing reports default to open. Production retains six comparisons, five votes and one account/profile; staging remains empty. No live test content, opinion, report, account or email was created.

Private evidence: `.wrangler/release-checkpoints/2026-11-26-admin-reports/`. Browser evidence: the chat workspace's `outputs/admin-reports-2026-11-26/`. The preceding Worker versions predate moderation: **once a change has been removed, rolling back to those versions would expose it again.** Prefer a forward fix, or preserve moderation checks in any rollback build. The additive schema can remain; never restore an older database merely to undo code and erase later votes/reviews. This documentation follow-up changes no deployed application source.

## Public-results navigation highlight — 26 November 2026

Lance authorized the fix, tests, commit, push and production deployment. Source [0dbb420](https://github.com/ljonespwc/one-change/commit/0dbb420988ba303804ac8049709ece167475472d) keeps all main-navigation items unselected on public comparison results (`?view=results`). Voting still highlights Give an opinion; private results highlight Your results; uploading highlights Get opinions. The shared header now uses the same results query check as the page router.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `ba13cd26-4c9f-4144-8aed-cc6b4472e6e8` | `6a598b68-221b-4634-a61e-870b2e1c50e3` |
| Production | `3d016026-b299-4c19-805e-1765ed587a9e` | `6104fe8a-1014-43a4-9d50-ea6761dc8d98` |

Both versions are verified active at 100% traffic. All 33 unit/schema checks, TypeScript/Vite build and [clean-install CI with six disposable HTTP suites](https://github.com/ljonespwc/one-change/actions/runs/45944115550) passed. Local browser checks covered public results, reordered/additional query parameters, normal voting, private results, upload and the open 390×844 mobile menu. Production browser checks confirmed the unselected public-results header, normal voting selection and return to results without a highlight; no captured errors/warnings. Physical-device testing was not repeated.

Staging passed before production. The isolated release export matches its commit, the production client exactly matches staged assets, and all 57 directly served assets match the built bytes on both hosts. Health/email readiness, public/account/creator/results entry, missing-change recovery and private endpoint protection pass. --keep-vars preserved all runtime binding definitions and access settings. Production retains six comparisons, five votes, one account/profile and seven unchanged photo hashes; staging remains empty. Existing comparison fields/framing, stored votes, public responses, migration ledgers through 0014 and foreign keys match before/after. No migration or test-data write was performed. The previous Worker versions above are code rollback points.

Private release evidence is in `.wrangler/release-checkpoints/2026-11-26-public-results-nav/`. This documentation follow-up changes no deployed application source.

## Milestone celebrations and results cleanup — 26 November 2026

Lance approved wiring both reviewed celebrations into the real flow, showing each once, testing, committing, pushing and deploying to production. Source [ddc12ba](https://github.com/ljonespwc/one-change/commit/ddc12bae5d93aabaea6585123c0f6115802769fa) includes the milestone implementation in 996b0c9 and his follow-up removal of the bottom Help someone else decide / Give an opinion section from detailed results.

The tenth distinct saved qualifying opinion invites first-time eligible creators to **Get opinions on your own change**. Completion uses the change’s actual current feed target and total, with **See your results** primary and **Try another change** secondary when posting is available. The existing ready-to-post banner remains, as does the next-change card in completed private results and the results library. Existing posting limits, pilot access and replacement confirmation apply. No button periods, email reminders or notification subscription were added.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `6a598b68-221b-4634-a61e-870b2e1c50e3` | `dd8f7c5a-8b92-42de-b778-73b7255e341a` |
| Production | `6104fe8a-1014-43a4-9d50-ea6761dc8d98` | `2410fbbf-293e-444a-8066-331af6b80e00` |

Both released versions are verified active at 100% traffic. [Clean-install GitHub CI passed](https://github.com/ljonespwc/one-change/actions/runs/45943052855): 33 unit/schema tests, TypeScript/Vite build and all six disposable HTTP suites. New milestone tests cover ninth/tenth vote, edits/invalid saves, concurrent devices, ownership/origin/authentication, 100/120/200 targets, later visits/shared votes/extensions, new changes, posting allowance and closed-change suppression. The separate preview TypeScript check passed. React review verified cleaned listeners/timers, one in-flight claim and account-scoped delivery.

Database migration 0014 adds nullable delivery markers on participation and comparisons. A guarded UPDATE/RETURNING claims each once across devices; later dismissals, refreshes or shared votes do not replay it. The claim marks delivery rather than dismissal, so a lost successful response can miss the dialog; persistent banner/results entry points remain. Visible eligible pages check on entry/focus and every 30 seconds, outside existing dialogs/upload/vote feedback. Closed changes do not trigger completion. Existing creators do not receive a first-upload invitation.

A complete local database backup and hosted D1 recovery bookmarks were recorded before migration. Migration 0014 was applied locally, to staging, then production through the generated fixture-free hosted pipeline. Every pre-existing local table row is unchanged. Hosted counts, existing comparison fields/framing, votes, public responses and seven production photo hashes match before/after; foreign keys pass. Production retains six comparisons, five votes and one account/profile; staging remains empty. No test votes, uploads, accounts or email were written to either hosted environment. --keep-vars preserved runtime bindings, secrets and launch settings.

An isolated export of the final source was checked byte-for-byte against its commit. All 57 served assets match the built files on both hosts, and the production client exactly matches verified staging. Health/email readiness, public/account/creator/results entry, missing-change recovery, private inbox/results protection and anonymous milestone-claim denial pass. Browser tests used real built code with disposable local data: automatic tenth-vote celebration, upload destination, persistent banner, no premature completion at 119, automatic completion at 120, results/next-change buttons, replacement warning, refresh and second-tab non-replay, 390×844 layout, and absence of the removed bottom call to action. Earlier approved visual checks cover 320×568 scrolling, Escape and reduced motion. Hosted browser checks cover staged results access and production public results; physical iPad/Safari and fresh hosted sign-in/email were not repeated.

Private evidence is in `.wrangler/release-checkpoints/2026-11-26-milestones/`. The previous Worker versions above are code rollback points. The additive nullable columns can remain during code rollback; do not restore a database and erase newer votes just to undo UI code. This documentation follow-up changes no deployed application source and preserves the concurrent approved SPEC planning edits.

## Homepage reassurance panel — 26 November 2026

Lance approved the single reassurance message and explicitly authorized a homepage-only commit, push and production deployment, excluding concurrent milestone celebrations. Source [1b874bd](https://github.com/ljonespwc/one-change/commit/1b874bd253193c550a48fd394bb9971db2cf5adb) changes only `src/Homepage.tsx` and `src/homepage.css`: **An outside opinion, without the pressure**, followed by “People choose from five simple reactions to the change you’re considering. You see the overall response, without a comment section or anyone scoring your appearance.” A softly shaded peach panel replaces the three separate fragments and separators.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `dd8f7c5a-8b92-42de-b778-73b7255e341a` | `2fabd49b-9f37-412e-bac8-efae25cb96a4` |
| Production | `2410fbbf-293e-444a-8066-331af6b80e00` | `5e49b930-ca8a-4345-8b30-a2e44083a852` |

Both versions are active at 100% traffic. An isolated export of the preceding released commit plus the two homepage files passed clean installation, all 33 unit/schema checks, TypeScript/Vite builds and all five disposable HTTP suites. [GitHub CI passed](https://github.com/ljonespwc/one-change/actions/runs/45938893729). Staging passed before production; all 57 directly served assets match their builds and the complete client manifests match. The celebration components, preview server, package changes and App wiring were absent from the release export. Concurrent documentation changes were excluded from the release commits through selective staging.

Browser checks cover local widths 1440, 1024, 768, 700, 390 and 320 px, staged desktop, and production desktop/390/320 px: the approved message is visible, wraps within the panel and causes no horizontal overflow. No broken images or captured browser errors. Production retains all six public comparisons, five votes, saved public fields/framing and seven identical photo hashes. Health/email readiness, public entry routes, shared-link metadata and private inbox denial pass. Runtime bindings/settings match the previous versions; deployment used `--keep-vars`. No migration or live test-data write was performed.

Private release evidence is in `.wrangler/release-checkpoints/2026-11-26-homepage-reassurance/`. Previous Worker versions above are code rollback points; no database restore is needed. This documentation follow-up changes no deployed application source.

## Account opinions badge and response card — 26 November 2026

Lance approved the lavender account count, commit, staging deployment and promotion after checks, then expanded the release to include a personal response breakdown. Source [742ca2e](https://github.com/ljonespwc/one-change/commit/742ca2eb7f3f72a8a35916b1c17ed473acf97773) includes both changes and the hover Escape-key fix. Your account remains a separate link; the number opens a card with the five response labels, characters and exact counts on hover, keyboard focus or mobile tap. The existing participation response now includes counts from the same qualifying-vote rows as the total; edits move one opinion between categories. No schema change.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `2fabd49b-9f37-412e-bac8-efae25cb96a4` | `0f0536d3-6b19-474d-ac1a-3cc58202fbe0` |
| Production | `5e49b930-ca8a-4345-8b30-a2e44083a852` | `0c9f8ce3-87d5-44da-bc91-bdb55dd1567d` |

Both versions are verified active at 100% traffic. Clean installation, all 33 unit/schema checks, TypeScript/Vite builds, all five disposable HTTP suites and [GitHub CI](https://github.com/ljonespwc/one-change/actions/runs/45932370724) pass. Expanded integration checks cover all five counts, zero history, edits, first-vote claim/retry, another account's isolation, second-device totals, owner self-vote exclusion and retained opinions on closed changes. Ten browser cases cover real disposable saves and edits, seven widths from 320–1440 px, hover into/away from the card, Escape with/without trigger focus, keyboard navigation and mobile taps. Staging passed before production; all 57 directly served assets match each build and the client manifests are identical.

Hosted health/email readiness, homepage/account/creator/results entry, exact change/results metadata, private inbox/results denial and anonymous-session privacy pass. Both hosts were browser-checked at desktop, 390 and 320 px for the deployed card, dismissal and account navigation, with no page errors or horizontal overflow. The signed-in hosted UI used a browser-only session fixture; real authentication and saved-count behavior were verified on disposable Worker/D1 data. No live sign-in email, account, opinion, upload or profile mutation was created for verification. Physical devices were not tested.

Runtime binding definitions, secrets and access settings are preserved through --keep-vars and before/after metadata checks. No migration was applied; both ledgers remain through 0013 with valid foreign keys. Production's six comparisons, five votes, account/profile/participation aggregates, public fields, framing and seven photo hashes are unchanged; staging remains empty. Private release evidence is in `.wrangler/release-checkpoints/2026-11-26-account-opinions/`. Previous Worker versions above are code rollback points; no database restore is needed. The following documentation commit changes no deployed application source.

## Homepage promise seal — 26 November 2026

Lance approved the final upper-right corner placement and requested commit, push and full production deployment. Source [b6c0b8b](https://github.com/ljonespwc/one-change/commit/b6c0b8b3a4c512e2bcc70c6324ddfe895270e814) adds the orange SVG promise seal reading **100 opinions within 72 hours**, with refined letter spacing, a raised number, and responsive clearance around the card heading, photos and header. The preceding Check again release was confirmed complete before this deployment began.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `0f0536d3-6b19-474d-ac1a-3cc58202fbe0` | `61716363-281e-401f-a4c3-343c1f05fe66` |
| Production | `0c9f8ce3-87d5-44da-bc91-bdb55dd1567d` | `b841012d-5474-4cfd-920d-8252ab78f7a2` |

Both versions are verified active at 100% traffic. An isolated export of the source commit passed a clean install, all 33 unit/schema tests, TypeScript/Vite build and all five disposable HTTP suites. [GitHub CI passed](https://github.com/ljonespwc/one-change/actions/runs/45923612638). Staging passed before production; every one of the 57 directly served assets matches its build byte-for-byte, and both client manifests are identical. Environment database/bucket/origin targets were checked before deployment. --keep-vars retained all runtime binding definitions, secrets and access settings, confirmed by before/after version metadata.

Local browser checks covered ten widths from 320 to 1440 px and all five example headings at five representative widths (25 non-overlap checks). Live staging verified the loaded seal at the card corner. Live production verified desktop, 390 and 320 px layouts, no horizontal overflow, loaded artwork, and switching examples with the matching reaction label. No captured browser errors; viewport overrides reset. The production screenshot is in the attached Codex project at `outputs/promise-seal-review/production-desktop.jpg`.

Health/email readiness, public/account/creator/results entry, homepage social metadata, exact comparison/results metadata, private inbox denial and missing-change recovery pass. Staging remains empty. Production retains six comparisons, five votes and seven byte-identical photo files; pre-existing public fields and framing are unchanged. No migration, live vote, upload, report, account change or email was submitted. This release adds presentation; operational guarantee work remains under SPEC N03. Fresh hosted email delivery and physical-device/native-sharing acceptance were not repeated.

Private evidence is in `.wrangler/release-checkpoints/2026-11-26-promise-seal/`. The preceding Worker versions above are code rollback points; no database restore is needed. This documentation follow-up changes no deployed application source.

## Consistent Check again refresh — 26 November 2026

Lance approved fixing and releasing the empty-feed refresh while retaining the header logo’s explicit homepage destination. Source [f859d47](https://github.com/ljonespwc/one-change/commit/f859d474635e82a6a6fd88d581820d32b5baac9f) makes Check again use the same current-visit seen exclusions as normal feed navigation. It stays empty when no new eligible unseen change exists and discovers genuinely new changes without restarting the visit. A later visit can still show unvoted changes.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `61716363-281e-401f-a4c3-343c1f05fe66` | `49cbeb35-ab0a-4788-9368-afb5794148ef` |
| Production | `b841012d-5474-4cfd-920d-8252ab78f7a2` | `8625c6bf-44a0-4e13-b33d-35093d9623d0` |

Both versions are verified active at 100% traffic. An isolated source export excluded concurrent homepage artwork; all 149 application/build/test files matched the source commit. All 33 unit/schema tests, TypeScript/Vite builds, five disposable HTTP suites and [GitHub clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/45922990534) passed. Staging passed first; the production client exactly matches staging, with all 56 served assets verified byte-for-byte on both hosts. Health/email readiness, public/creator/account/results entry, private inbox/results denial and missing-change recovery passed. Builds target the intended resources, and --keep-vars retained all runtime binding definitions and access settings.

The actual browser regression used disposable D1/R2 and a local-email account at 1024 × 1366. With two saved opinions and one viewed-but-unvoted look, repeated Check again clicks stayed empty and preserved the same seen list. Adding a new test-only ID made that ID available without resurfacing old content. Skipping it and refreshing stayed empty; a full reload returned the unvoted looks. Captured browser errors/warnings were empty. Physical iPad Safari and authenticated hosted voting were not repeated; exact deployed assets cover the tested client behavior without creating live test data.

No migration was needed or applied. Hosted ledgers remain through 0013, with valid foreign keys. Production retains six unchanged comparisons, five votes, one account/profile and seven matching photo hashes; staging remains empty. Verification wrote no production vote, post, report, profile or email. Private release/request evidence is in `.wrangler/release-checkpoints/2026-11-26-check-again/`. The preceding Worker versions above are code rollback points; no database restore is needed. This documentation follow-up changes no deployed application source.

## Progressive onboarding — 26 November 2026

Lance approved committing, pushing, deploying to staging and promoting to production after reviewing the completed local onboarding and modal. Source [67a949b](https://github.com/ljonespwc/one-change/commit/67a949b70c4770db6bcfe223994bf63156592fb4) gives guests one complete turn before the sign-in invitation on Next, claims their first opinion once after email verification, asks for profile answers after three credited votes, and removes the extra vote-confirmation screen. Explicit account/results sign-in retains its wording and destination. The new disposable onboarding integration suite is included in GitHub CI.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `49cbeb35-ab0a-4788-9368-afb5794148ef` | `657f8697-9c8c-4c58-bf95-c63f3b822942` |
| Production | `8625c6bf-44a0-4e13-b33d-35093d9623d0` | `951a0d19-d2e4-4144-a308-7ca47ee3a6ee` |

Both versions are verified active at 100% traffic. A fixed export of the source passed a clean dependency installation, all 33 unit/schema tests, TypeScript/Vite build, and all five disposable HTTP suites. [GitHub CI passed](https://github.com/ljonespwc/one-change/actions/runs/45916100585). Staging passed before production, whose complete client manifest matches staging. All 56 directly served assets match each build byte-for-byte. Health/email readiness, public/account/creator/results routes, private inbox/results protection and the new onboarding endpoints pass. Production token signing was exercised without sending email or saving a vote. Environment database, bucket, origin, email and access settings were checked; deployment used --keep-vars, and runtime binding definitions match their preceding versions.

D1 recovery bookmarks were saved before applying only generated hosted migration 0013 to staging, then production. It removes profile existence from earned-credit qualification and adds the atomic fourth-distinct-vote profile guard. Both migration ledgers are current, and foreign keys pass. Before/after aggregate checks match: production has six live comparisons, five votes with the same rating distribution, one account/profile, and unchanged participation totals/unlock/spent credit. All public comparison fields, framing and seven photo hashes match. Staging remains empty. No individual private account/profile/vote rows were exported; no local fixtures or synthetic votes were copied.

Live Chrome browser checks at 1440, 390 and 320 px verified staging homepage/empty-feed/account entry and production's full guest reaction/results, sign-in invitation on Next, absence of extra confirmation, close/reload/reopen continuity, and responsive dialog bounds. No uncaught browser errors or application POST writes occurred. Standard Cloudflare analytics beacons were allowed. Staging has no comparison inventory, so it could not exercise a genuine guest comparison there. Complete verified-email/profile/vote-credit journeys, new-tab/separate-browser return, concurrent fourth-vote rejection, invalid-link recovery and retry behavior passed using the real built Worker and disposable local databases. Fresh external mailbox delivery, authenticated hosted voting/profile changes and physical devices were not repeated for this release.

Private evidence is in `.wrangler/release-checkpoints/2026-11-26-progressive-onboarding/`. The previous Worker versions above are code rollback points. Migration 0013 can remain during code rollback: older code requires a completed profile earlier, and existing votes/credit remain intact. Do not restore the database just to roll back code, since that could erase subsequent votes. This documentation follow-up changes no deployed application source.

## Voting context readability — 26 November 2026

Lance approved committing, pushing and deploying the darker, slightly larger optional context on the voting page. Source [03fe968](https://github.com/ljonespwc/one-change/commit/03fe9681d2eee4b14924baed9270d6a3f0ea8185) scopes the text to #35415f at 17px, keeping the question, photo layout and response controls unchanged.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `657f8697-9c8c-4c58-bf95-c63f3b822942` | `74701293-cab9-4a17-9c51-f4c8edae6806` |
| Production | `951a0d19-d2e4-4144-a308-7ca47ee3a6ee` | `59c5f8b5-651f-47dc-9259-53df80348e7a` |

Both versions are verified active at 100% traffic. TypeScript/Vite builds, all 30 unit/schema tests, all four disposable HTTP suites and [GitHub clean-install CI](https://github.com/ljonespwc/one-change/actions/runs/45913012040) passed. Staging passed before production; all 56 served assets match each reviewed build byte-for-byte, and the production client matches staging. Health/email readiness, homepage/creator/account/results entry, missing-change recovery, private inbox denial and unauthenticated private-results denial pass. Both builds target the intended database, bucket, origin and email binding; deployment used --keep-vars and runtime binding definitions match their preceding versions.

No migration was needed or applied. The hosted migration ledgers remain through 0012 with valid foreign keys. Production retains six unchanged comparisons, three votes, one account/profile and seven matching photo hashes; staging remains empty. No upload, vote, report, email or profile edit was submitted for verification. The actual optional-context voting view was visually checked using disposable local data, including computed colour/size and desktop overflow; fresh hosted authentication, mobile/physical-device testing and a hosted context-bearing post were not repeated for this CSS-only change. Existing production posts have empty context; exact deployed CSS verification covers their future context display without modifying those posts.

Private evidence is in `.wrangler/release-checkpoints/2026-11-26-context-readability/`. The previous Worker versions above are code rollback points; no database restore is needed. This documentation follow-up changes no deployed application source.

## Creator questions and optional context — 26 November 2026

Lance approved committing, pushing and deploying the locally verified upload refinement. Source [c0fc94e](https://github.com/ljonespwc/one-change/commit/c0fc94e4ad71da1dca88d41e8cfbc8eda3a3554d) replaces the separate What changed? field with optional public context, keeps suggestion-to-question carry-forward until manual editing, displays context beneath the question in preview/voting/results/history, and gives the disabled Preview button a not-allowed cursor. New posts derive their internal change value from the final question; existing labels remain intact. The new disposable creator-context regression suite now runs in GitHub CI.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `74701293-cab9-4a17-9c51-f4c8edae6806` | `83daf66f-05f4-4320-a6d4-a62aa0ddcc53` |
| Production | `59c5f8b5-651f-47dc-9259-53df80348e7a` | `0193deb7-aad6-43b5-81ca-5a411081d839` |

Both versions are verified active at 100% traffic. Clean dependency installation, all 30 unit/schema tests, TypeScript/Vite builds, all four disposable HTTP suites and [GitHub CI](https://github.com/ljonespwc/one-change/actions/runs/45910068643) passed. Staging passed before production. Both environment builds were checked against their intended database, bucket, origin and email bindings; deployment used `--keep-vars`. All runtime binding definitions, access flags and secret bindings match the pre-release snapshots. Staging and production serve identical client assets, with all 56 directly served files verified byte-for-byte on each host. Health/email readiness, creator/account/results entry, missing-change recovery, private inbox denial and unauthenticated private-results denial pass.

Recovery bookmarks were recorded before applying only the generated hosted migration `0012_comparison_context.sql` to staging and then production. The added context column defaults to empty and enforces a 250-character limit. Both migration ledgers are current through 0012 and foreign keys are valid. All pre-existing comparison columns, vote records and public data remain identical; all six production comparisons have empty context. Production retains six comparisons, three votes, one account/profile and seven unchanged photo hashes. Staging remains empty. No local fixtures, accounts, photos or votes were copied, and verification submitted no live upload, vote, report, email or profile edit.

Live browser checks confirmed staging’s creator entry, production’s existing Tina question/photo pair with its original image description and no empty context block, and the production upload-unlock modal. Photos loaded, desktop layout had no horizontal overflow, and captured console warnings/errors were empty. The complete new upload flow, including publication with/without context, manual-question protection, reload and replacement history, was verified locally on disposable data as recorded in design-qa.md; authenticated hosted uploads, fresh hosted email and physical-device testing were not repeated. Exact deployed assets and remote schema/API checks cover the release without adding test posts to production.

Private evidence is in `.wrangler/release-checkpoints/2026-11-26-upload-context/`. The previous Worker versions above are code rollback points. The additive context column can remain during code rollback; old code ignores it, and existing context stays stored. Do not restore the database merely to roll back code, as that could erase later user work. This documentation follow-up changes no deployed application source.

## First-visit homepage and social previews — 26 November 2026

Lance approved committing, pushing and deploying the completed homepage and sharing card. Source [8e28eb3](https://github.com/ljonespwc/one-change/commit/8e28eb3ada6211817213e1df30fba48bcc6a2f28) adds the first-visit homepage, five selectable examples with ten varied-setting photos, a remembered introduction, exact-link welcome/return behavior, custom value icons and the approved copy. A new 1200 × 630 sharing card and server-rendered Open Graph/X fields cover the homepage; shared changes/results retain their own question and proposed photo. `/welcome` now receives Worker metadata in every environment, and social-preview crawlers can retrieve public pages/assets under the existing general indexing policy.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `83daf66f-05f4-4320-a6d4-a62aa0ddcc53` | `6e6ce60c-f253-4c5e-bc03-e23776457f42` |
| Production | `0193deb7-aad6-43b5-81ca-5a411081d839` | `e7e829f0-c050-49e7-a3ec-384b63b04a8a` |

Both versions are verified active at 100% traffic. Clean dependency installation, all 29 tests, TypeScript/Vite builds, all three disposable HTTP suites, and [GitHub CI](https://github.com/ljonespwc/one-change/actions/runs/45905664830) passed. Staging passed before production; both environment bindings were checked before deployment. Staging and production serve the identical 57-file client build, with all 56 directly served assets verified byte-for-byte on each host. Initial-HTML metadata passed four social/browser user agents across root/welcome/query-bearing URLs; all six production changes and their results links retain exact comparison metadata and accessible preview photos. Health/email readiness, private inbox denial, missing-change recovery and account/creator/results entry passed.

Live browser checks confirmed staging's first visit and persisted introduction after Get started/reload. Production checks confirmed the new-guest homepage, inline introduction on exact shared results, Meet OneChange and return to the same query-bearing results URL, removal of the introduction after continuing, direct feed entry on the next root visit, and reopening the homepage through the logo. The copper/tattoo examples and matching reactions work; tattoo images load at 816 × 1088, with no horizontal overflow at the existing 1280px viewport. Earlier local 390/320px checks remain recorded in design-qa.md. These are browser/crawler-response checks, not a claim of rendering inside Facebook, LinkedIn, X or Apple Messages; native/platform cache acceptance remains under N07.

No migration was needed or applied. Both hosted ledgers match through 0011 and foreign keys are valid. Staging remains empty. Production retains six comparison records (including saved framing), three votes with identical distribution, one account/profile and seven unchanged photo hashes. The deployment used `--keep-vars` to preserve runtime settings/secrets. Verification submitted no live vote, report, email, profile or upload. Private evidence is under `.wrangler/release-checkpoints/2026-11-26-homepage/`. Previous versions above are code rollback points; no database restore is needed. The documentation follow-up does not change deployed application source.

## Creator screenshot review release — 26 November 2026

Lance approved committing, pushing and deploying the completed C01–C32 feedback after finishing all screenshot categories. Source [9b381c9](https://github.com/ljonespwc/one-change/commit/9b381c92a69d58509517f08570738530d97a069e) removes forward button arrows, uses **Give an opinion** on creator unlock entry and its modal, expands the idea chips to eight approved suggestions, renames **Change photo** and **Edit photos**, and underlines the allowance-error retry action. Left-facing back arrows remain. Idea selection still fills the change and suggested question; the copied ChatGPT prompt remains a blank template. **N20** records eventual removal of the pilot posting allowlist; that task is not started and the restriction remains active.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `6e6ce60c-f253-4c5e-bc03-e23776457f42` | `d63d0777-5658-4813-ac57-92a4aae75587` |
| Production | `e7e829f0-c050-49e7-a3ec-384b63b04a8a` | `107feb1a-bc82-4d73-9a78-5fefcb93db8c` |

Both versions are verified active at 100% traffic. Clean dependency installation, all 29 unit/schema tests, TypeScript/Vite build, and the participation/account/hosted disposable HTTP suites passed. [GitHub CI passed](https://github.com/ljonespwc/one-change/actions/runs/45888290583). Staging passed before production, including explicit binding checks. Both builds have identical 43-file client manifests; all 42 directly served assets match on each host. Health/email readiness, creator/account/results entry, private endpoint denial and missing-change recovery passed.

No migration was needed or applied; both hosted ledgers match through 0011 and foreign keys are valid. Production retains six comparisons, three votes with identical distribution, one account/profile and unchanged public content/framing and photo hashes. Staging remains empty. Deployment preserved runtime settings and secrets with `--keep-vars`; no upload gate, indexing, resource, billing or database configuration was changed. Verification submitted no live vote, report, email, profile or upload.

Isolated local browser checks confirmed all eight suggestions, selection of Fuller lips populating the change and suggested question, an unchanged blank prompt, both Change photo buttons, arrow-free forward actions, retained left arrows on Edit photos/Edit question, draft-photo preservation on return, and the 1px retry underline with a 4px offset. Live staging and production browser checks confirmed the creator entry’s Give an opinion button without an arrow; production has no horizontal overflow at the existing desktop viewport. Authenticated creator states were checked on isolated fixtures and verified through exact deployed assets; fresh hosted sign-in/email and physical-device tests were not repeated.

The gallery now displays **All screens reviewed**, with zero active screens and no category entries. Existing screenshot files/manifests are retained as an archive. No screenshots were regenerated for these feedback changes. Private release evidence: `.wrangler/release-checkpoints/2026-11-26-creator-review/`. The previous versions above are code rollback points; this release needs no database restore. The documentation follow-up does not change deployed application source.

## Feed, voting, sharing and results review release — 26 November 2026

Lance approved committing, pushing and releasing the completed F/P/V/S/R review batch before starting the C screenshot category. Source [ff561c7](https://github.com/ljonespwc/one-change/commit/ff561c7b0c40a71edc6e6aa73a54bced32e65410) fixes initial feed-error recovery, removes reviewed action arrows, clarifies earned votes and vote editing, simplifies sharing while retaining card previews, and improves results status/recovery copy and error-card layout. X review required no application changes. The local review gallery now contains only C01–C32; it remains outside the application repository and its screenshots are unchanged.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `d63d0777-5658-4813-ac57-92a4aae75587` | `92ecbbb4-bed1-4c31-9887-1cd2cef53b10` |
| Production | `107feb1a-bc82-4d73-9a78-5fefcb93db8c` | `e7259409-6cb8-442c-914f-bd23b1601490` |

Both versions are verified active at 100% traffic. All 29 unit/schema tests, TypeScript/Vite builds and disposable participation/account/hosted HTTP suites passed. [GitHub clean-install CI passed](https://github.com/ljonespwc/one-change/actions/runs/45881684941). Staging passed before the same clean source was built and deployed to production. Intended database/bucket/origin/email bindings and publication/indexing flags were verified. Both hosts serve identical 43-file client manifests; all 42 directly served assets match on each host, and live HTML references the new client build.

No migration was needed or applied. Both hosted ledgers match all generated migrations through 0011 and have valid foreign keys. Production retains six comparisons, three votes with the same rating distribution, one account/profile and unchanged public content/framing and image hashes. Staging remains empty. Verification submitted no live vote, report, email, profile or upload. Runtime secrets and access flags were preserved.

Live browser checks confirmed staging’s empty feed, site-sharing card and signed-out results entry. Production checks confirmed Get opinions / Share results tabs, the approved friend-copy, retained image previews and View link disclosure, removal of Save image, arrow-free public-results actions, loaded images without horizontal overflow, and the revised R33 recovery message. The preceding local checks verified F08/F09 recovery and the R31 layout/retry behavior. Authenticated private-result states were covered by source review, exact deployed assets and isolated integration checks; fresh hosted sign-in/email delivery and physical-device sharing were not repeated. Review screenshots were not regenerated.

Private evidence: `.wrangler/release-checkpoints/2026-11-26-results-review/`. Previous Worker versions above are code rollback points; no database restore is needed for this UI release. The documentation follow-up records verification without changing deployed application source. The C screenshot category was subsequently reviewed and released in the creator entry above.

## Account, email and report review release — 26 November 2026

Lance approved committing, pushing and releasing the completed A/Q/L/E review batch, including migration 0011. Source [9908de2](https://github.com/ljonespwc/one-change/commit/9908de218a751641fa3cb222f54b0f7cd52c402a) includes clearer sign-in email retry copy, **Your email is never shared.** in the shared profile form, removal of right-facing arrows in the reviewed profile/report/account-email actions, removal of the extra all-caps brand line in local email views, and **Too many changes** in the report form and API. Delivered HTML email templates already omitted the extra brand line; the development inbox remains local-only.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `92ecbbb4-bed1-4c31-9887-1cd2cef53b10` | `74d5be60-c352-49b9-ade6-14917ed5e733` |
| Production | `e7259409-6cb8-442c-914f-bd23b1601490` | `f548f1a1-e101-437a-a293-a4274bcdc97c` |

Both versions are verified active at 100% traffic. All 29 tests, TypeScript/Vite builds and three disposable HTTP suites passed, including report acceptance/validation and account-email flows. [GitHub clean-install CI passed](https://github.com/ljonespwc/one-change/actions/runs/45862180474). Staging passed before production. The clean source commit and intended environment bindings were checked before production deployment. Both client builds have identical 43-file manifests; all 42 directly served assets match on each host. Live account HTML references the new JavaScript/CSS. Health/email readiness, account/create/results entry, private inbox/results denial and missing-change recovery pass.

Migration 0011 only renames stored More than one change report reasons to Too many changes. Locally it renamed three reports while retaining all fields and history. Recovery bookmarks were saved before applying the generated hosted migration to staging and then production. Neither hosted database had reports to rename. Both ledgers include 0011, have no pending migrations and pass foreign-key checks. Production retains six comparisons, three votes with the same rating distribution, one account/profile and unchanged public data/framing. Staging remains empty. Verification submitted no live vote, report, email, profile or upload, and preserved runtime secrets/access flags.

Automatic approval review rejected the browser tool's documentation-refresh step. This release's live checks used HTTP, database aggregates, deployment metadata and exact asset comparisons; no fresh rendered-browser or physical-device/mail-client acceptance is claimed. Prior local review and disposable integration checks cover the interactions. Screenshots were not regenerated. Subsequent categories remain local until Lance approves another batch release.

Private evidence: `.wrangler/release-checkpoints/2026-11-26-review-batch/`. The previous versions above are code rollback points. The reason rename can remain during code rollback; do not restore the database merely to roll back the UI, since that could erase later user work. The documentation follow-up does not change deployed application source.

## Resources

Account: `d797a92605515e2f17988d4ce8ced066` (Lance’s existing account).

| Environment | Worker | D1 database ID | Private R2 bucket |
| --- | --- | --- | --- |
| Local | one-change-local | local placeholder | one-change-local-images (emulated) |
| Staging | one-change-staging | fb313b39-17cf-4f9a-a1bb-609f305fe6e9 | one-change-staging-images |
| Production | one-change-production | 0385e20c-90bd-480a-bad4-4383d3004413 | one-change-production-images |

The hosted resources were created independently. Wanderlust was read as a reference only; none of its credentials, databases, storage, deployments or email identity is reused. Each hosted environment has its own random `AUTH_SECRET` stored directly in Cloudflare. Secret values never belong in this repository.

Staging: https://one-change-staging.lancecj-github.workers.dev
Production: https://onechange.me
Zone: `19fa428e3978883dc88688b8bf44c1d0` (Free domain plan).

## Refined lettering and human subtitle — 26 November 2026

Lance approved the smoother, slightly heavier SVG wordmark and **For a change, ask a human.**, then requested applying them everywhere, committing/pushing, and releasing through staging to production. Source [`826b84f`](https://github.com/ljonespwc/one-change/commit/826b84fc455bff90af00ab266b2586109483a132) covers the shared header, combined logo, email PNG, social image, share-dialog cards/native copy, page metadata, HTML email alt text and plain-text email branding. Butterfly/favicons, site footer and photo-framing protection remain intact.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `74d5be60-c352-49b9-ade6-14917ed5e733` | `52c0489b-cb7f-4d99-9df2-049279de46a2` |
| Production | `f548f1a1-e101-437a-a293-a4274bcdc97c` | `cc067aab-95b6-4da3-8f05-7d17ce2078f4` |

Both versions are independently verified active at 100% traffic. A fixed export of the exact source passed npm ci, hosted-schema generation, all 28 unit/schema tests, TypeScript/Vite builds and all three disposable HTTP suites. [GitHub CI passed](https://github.com/ljonespwc/one-change/actions/runs/45777077149) before production. Staging passed first; both builds have identical 43-file client manifests, and all 42 directly served static assets match each host. One initial production logo response was briefly stale immediately after deployment; subsequent custom-domain/origin checks and the complete asset audit passed. Email/social image references carry a revision query for the new artwork.

Health/email readiness, account/create/results entry, missing-change recovery and private endpoints pass on both environments. No pending migrations and none applied. Production retains six changes, three votes, exact saved framing and all seven photo hashes; staging remains empty. No runtime secret, upload gate, resource, billing, profile, account or database change.

Browser checks confirmed staging account/header and sign-in dialog; production header, default/social metadata, loaded artwork, 320px single-line subtitle/menu, and the updated invitation sharing dialog/card. Tina’s saved portrait crop offsets match the stored percentages and border offsets. Repeating the image click leaves both scroll positions at zero; newly loaded feed photos also retain overflow:clip and zero scroll. No captured browser errors; viewport override reset. The three real email renderers were exercised with dummy content and the code-email preview inspected locally; no live email, vote or profile was submitted. Physical mail-client/device and third-party social-cache refresh behavior remain outside this verification.

Private evidence is retained in `.wrangler/release-checkpoints/2026-11-26-wordmark/`. Previous Worker versions above are rollback points; no database restore is needed. The follow-up documentation commit records the release without changing deployed application source.

## Butterfly identity, mobile menu and photo framing — 26 November 2026

Lance explicitly requested committing, pushing and releasing all reviewed changes, with an independent live check of the photo-framing fix. Source commit [`90e78e7`](https://github.com/ljonespwc/one-change/commit/90e78e70902ea812753a8b73f7c75ab4bcf9af06) contains the editable butterfly identity, favicons/Apple icon, mobile navigation, branded sharing/social assets and HTML emails, plus non-scrollable photo frames (SPEC C43–C44).

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `52c0489b-cb7f-4d99-9df2-049279de46a2` | `9cd40119-ecaf-4da9-8992-e73195030c36` |
| Production | `cc067aab-95b6-4da3-8f05-7d17ce2078f4` | `d94a8ef7-0c7a-4983-8457-343abedb5a82` |

A fixed export of the source commit passed a clean install, all 28 unit/schema checks, the TypeScript/Vite build and all three disposable HTTP suites. [GitHub clean-install CI passed](https://github.com/ljonespwc/one-change/actions/runs/45773045110) before production. Both databases had no pending migrations; none were applied. Staging passed first. Both builds have identical 43-file client manifests; all 42 directly served static assets match their builds on each host, including the CSS containing the photo-window overflow:clip fix. Active Worker versions were verified at 100% traffic after deployment.

Both environments pass health/email readiness, account/create/results entry, missing-comparison handling and private inbox/results protections. Production retains the same six public changes, their saved framing and all seven exact photo hashes; saved totals remain three. Staging remains empty. No photos, crops, votes, accounts, profiles, runtime secrets, upload controls, resources or billing settings were modified by release verification.

The live browser repeated the original image-click failure on Marcus: both frame scroll offsets remained zero, with the images exactly 3px inside their borders. The same check passed at 390px, mobile navigation opened and closed with Escape, and Skip reached another loaded pair without retaining an offset. Tina’s saved 155% portrait zoom and distinct top/left crop percentages were preserved; rendered offsets matched the intended CSS positions plus the border. No captured browser errors. Viewport overrides were cleared. Staging’s account entry and loaded brand images were also checked in-browser.

HTML email code/link/notice payloads and escaping passed mocked tests, and email PNG bytes match production. No live email was sent; inbox-client-specific rendering and physical-device checks remain unverified. No live vote or profile was submitted. The following documentation-only commit records this release without changing its deployed application source. Previous Worker versions above are code rollback points; no database restore is needed. Private release evidence is retained under `.wrangler/release-checkpoints/2026-11-26-butterfly/`.

## Profile dropdown chevrons — 25 November 2026

Lance explicitly requested the usual staging and production release of the reviewed modal dropdown fix. Source commit [`a1f9fde`](https://github.com/ljonespwc/one-change/commit/a1f9fde68de32fadf19a3bc2a8c1f406b7675b3c) shares the account page's inset down-chevron with the three profile-modal selects. Native option menus, labels, keyboard behavior and account styling remain unchanged.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `9cd40119-ecaf-4da9-8992-e73195030c36` | `4a737c9d-0e3f-4d95-9b92-eeb840eb452b` |
| Production | `d94a8ef7-0c7a-4983-8457-343abedb5a82` | `711e86cb-bcc6-439e-9be6-18776a44ab24` |

The release used a fixed source export to keep concurrent work out of the deployed build. A fresh dependency install, all 27 unit/schema checks, TypeScript/Vite builds and all three disposable HTTP suites passed. [GitHub clean-install CI passed](https://github.com/ljonespwc/one-change/actions/runs/45765937516) before production. Both databases reported no pending migrations; none were applied. Production and staging have identical 33-file client manifests, and all 32 directly served static assets on each host match the reviewed builds. Environment bindings and access flags match their intended configuration.

Health/email readiness, account/create/results entry, private inbox and unauthenticated-results protection, and missing-change routes passed on both hosts. Staging remains empty; production retains its six public changes, unchanged public content/framing and matching hashes for all seven photos. The live account entry rendered with the new JavaScript and CSS, with no captured browser errors. The modal and account chevrons were measured locally before release: all six use a 16px icon, 16px right inset, muted colour and 44px text clearance; the native modal menu opened normally. The hosted browser was signed out, so authenticated modal interaction was not repeated. No live votes, profiles, emails or uploads were submitted for verification.

No database, secret, resource, upload-gate or billing change. The previous Worker versions above are code rollback points; no database restore is needed. This documentation follow-up records the release without changing the deployed application source or including the separate logo exploration.

## Personal style, account and branding release — 25 November 2026

Lance explicitly requested publishing all reviewed account changes, including the personal-style database migration. Source commit [`7233143`](https://github.com/ljonespwc/one-change/commit/72331435f01fabb9d5458a8d5ce034c2c0d05894) includes the account layout/button/dropdown refinements, Premium copy, consistent OneChange branding, the server-verified 30-minute email-change shortcut and personal style throughout onboarding/account/results. Premium controls remain disabled and paid targeting remains unbuilt.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `4a737c9d-0e3f-4d95-9b92-eeb840eb452b` | `879fabc6-58bb-49e3-a71b-28dc3c0e8325` |
| Production | `711e86cb-bcc6-439e-9be6-18776a44ab24` | `341f6944-7355-4019-a528-249c4f0f7a9f` |

Migrations `0009_onechange_brand.sql` and `0010_personal_style.sql` were applied to staging, verified, then applied to production. Both databases now have ten migrations. The first updates future account-change notice branding; the second adds a nullable, constrained personal_style column. Existing country data remains unused legacy data, never translated into a style. Returning voters must choose their own style before another saved vote. The old-address notice remains in both email-change paths, and older sessions still require current-mailbox verification.

The release used a fixed export of the source commit to avoid including concurrent edits. A clean dependency install, all 27 unit/schema checks, TypeScript/Vite builds and the participation/account/hosted disposable HTTP suites passed. [GitHub clean-install CI passed](https://github.com/ljonespwc/one-change/actions/runs/45762197708) before production. The 33 client files, including index.html, match between staging and production builds; all 32 directly served static assets match the live hosts. Build configurations match the intended database, bucket, origin and existing access flags.

Before each migration, D1 Time Travel bookmarks were saved privately. Verification used aggregate database checks, not an export of personal records. Production retains six changes, three saved votes with the same response distribution, unchanged profile/account/credit aggregates and valid foreign keys. Its existing profile has an unanswered style field. Public content/framing and all seven underlying photo hashes match their pre-release values. Staging remains empty. No local data was copied into either hosted database; no user profile, email, vote, upload or report was submitted during hosted verification. Runtime secrets, upload allowlists and no-index settings were unchanged.

Hosted health/email readiness, account/create/results entry, private inbox denial, unauthenticated private-results denial and missing-look behavior passed. Browser checks covered staging account/sign-in entry and production account entry, navigation to Tina with both photos and character images loaded, OneChange invitation copy, and a readable 320 px account page with no horizontal overflow. Captured browser errors were empty, viewport overrides were cleared, and the live account page was left open. The release browser was signed out: new hosted email delivery, authenticated profile saving, private result interaction and email-change completion were not repeated. Those behaviors passed the disposable suites and preceding local browser checks; physical-device and full live-mail acceptance remain N07.

Recovery metadata and aggregate check results are stored in ignored `.wrangler/release-checkpoints/2026-11-25-account-style/`. The previous Worker versions above are the code rollback points. The added column and branding trigger can remain during a code rollback; rolling back code does not remove style answers or undo migrations. Do not restore the database merely to roll back this UI, because that could erase later user work. The following documentation-only commit records this release without changing its application source.

## Photo transitions and local Repeat feed release — 25 November 2026

Lance approved the locally reviewed photo-pair transitions and Repeat voting fix, then explicitly requested the usual commit/push and staging/production release. Source commit [`7165d17`](https://github.com/ljonespwc/one-change/commit/7165d17ffbb625aea178bbb9d710b4006f7fba95) contains SPEC C38–C39. The paired-photo effect is live; the owned/previously-rated feed exception remains restricted to local Repeat voting and cannot be enabled on hosted origins.

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `879fabc6-58bb-49e3-a71b-28dc3c0e8325` | `02bdc6e0-f05d-4a27-b950-a5f677316258` |
| Production | `341f6944-7355-4019-a528-249c4f0f7a9f` | `f7926d8b-9484-4dcb-85ff-9b16c286f4b6` |

Source review, 25 unit/schema checks, TypeScript/Vite build and the three isolated participation/account/hosted HTTP suites passed. [Clean-install GitHub CI passed](https://github.com/ljonespwc/one-change/actions/runs/45753842123) before production. Both databases reported no pending migrations; none were applied. Build-time database, bucket, origin and access flags matched their intended environments. All 34 client files matched between staging and production builds, and both hosts serve the expected JavaScript/CSS and all 15 character assets.

Staging health, empty feed and standalone account entry passed. Production health/privacy/routes and live browser navigation passed: Tina's portrait pair eased out, the next pair arrived together with loaded images and a smooth height change; 320 px reduced-motion keyboard navigation switched immediately, kept heading focus and showed no horizontal overflow. The local Repeat switch is absent on production. Captured browser errors were empty.

Production retains all six approved changes, all three pre-release saved votes, the same public content/status/framing, and matching hashes for all seven underlying photo assets. Staging remains empty. No votes, accounts, profiles, photos, sessions, schema, secrets, upload allowlists, no-index settings or billing were changed by release verification. The normal local dev server and ignored participant data remain in place.

The following documentation-only commit records this release and does not change the deployed application source. Saved-vote Next, loading failures/cancellation, both square/portrait directions and local Repeat behavior were covered by the preceding disposable browser checks. Hosted verification did not submit votes, reports, emails or uploads; fresh hosted email sign-in and physical-device acceptance were not repeated. Idea 5 remains deferred.

## Account, reactions and wording release — 25 November 2026

Lance explicitly authorized committing/pushing all pending work, staging then production deployment, and leaving a clean working tree. Source commit [`21b3493`](https://github.com/ljonespwc/one-change/commit/21b3493cb3065440cc0ad35108d37c44f9f873e4) contains the standalone account page, Soft sculpted reaction characters and 15 WebP assets, fixed sharing/post-vote layout, “change” terminology, neutral Proposed change labels and Humans Helping Humans tagline (SPEC C32–C36).

| Environment | Released Worker version | Previous code version |
| --- | --- | --- |
| Staging | `02bdc6e0-f05d-4a27-b950-a5f677316258` | `2dce1d21-e5ee-4e96-a3f5-6494a2747dd4` |
| Production | `f7926d8b-9484-4dcb-85ff-9b16c286f4b6` | `30a4d592-a284-448d-ba8d-d8d57743e5b1` |

All 24 unit/schema checks, the TypeScript/Vite build and the three isolated participation/account/hosted HTTP suites passed. [GitHub’s clean-install checks passed](https://github.com/ljonespwc/one-change/actions/runs/45750343266) before production. Both hosted databases reported no pending migrations, so none were applied. Environment-specific builds were checked against the intended database, bucket and origin before deployment. All 34 client files were byte-identical between staging and production builds; the live JavaScript, CSS and all 15 reaction files matched those hashes on both hosts.

Both health endpoints report database/email readiness. Home, account, creation and results entry routes respond; private mail routes remain 404, and missing comparison APIs remain 404. Staging remains empty. Production retains all six approved changes and all three saved votes present before release, with unchanged public content, status and framing; hashes of the seven underlying photo assets also match. No account, profile, photo, vote or session records were written by release verification. No secrets, upload allowlists, no-index settings, billing, resources or schema changed.

Browser checks verified staging’s empty feed, revised header and account/sign-in entry; production’s five loaded idle characters, mobile labels/controls, reduced-motion static poses, public result faces, generated share preview and standalone account entry. No captured browser errors or broken images. No live vote, report, email or upload was submitted. Authenticated account saves/email changes and vote-success reactions were covered by the isolated suites and the preceding disposable browser QA; fresh hosted email login, physical-device sharing and outside social previews were not repeated.

The following documentation-only commit records this release; it does not change the deployed application source. N18 (vote-to-results motion) followed by N19 (paired-photo transitions) remain next and unstarted. Ignored local state, participant uploads and editable design/Blender sources remain on disk; they were not deleted, reset or force-added to Git.

## Approved comparison import — 25 November 2026

Lance explicitly asked to add a handful of local test comparisons, including Tina, to the live site. Imported Tina (`4b388baf-5eb3-4e04-95eb-d834b700dbf4`), Maya (`maya-fringe`), Marcus (`marcus-clean-shave`), Priya (`priya-round-frames`), Owen (`owen-green-jacket`) and Elena (`elena-hoop-earrings`) into production only. This is a scoped authorized content import, separate from the clean migration pipeline below.

Each look starts with `[0,0,0,0,0]`, a 100-vote feed threshold and the import publication time. No saved local votes, accounts, profiles, sessions or authentication data were copied. Tina’s existing comparison ID, question and portrait framing are preserved, and her owner maps by the matching email to Lance’s existing production account. The local creator’s existing unlock is retained, with no fabricated contribution votes or extension credits. Tina uses one live slot and one monthly publication; the five fictional fixtures are unowned. All five fictional image pairs were already deployed as static assets. Tina’s two exact WebP source files were copied to the production R2 bucket and their new keys saved on her row.

Before writing, production had zero looks/votes and its D1 recovery bookmark was saved privately. A disposable clean-schema import verified the six rows, zero counts, ownership, foreign keys and repeat execution. Live verification passed all six public comparison APIs/pages and anonymous feed membership, exact image SHA-256 matches, zero stored baselines, owner mapping, foreign-key checks and health/email readiness. Browser inspection confirmed Tina’s saved crops and five voting controls. Genuine votes arrived during verification and were preserved. No test votes were cast in production.

No Worker deployment, schema change, new resource, staging write or local-data mutation was needed. `PUBLISH_EMAILS` and `NO_INDEX` remain unchanged. Six comparisons do not provide enough distinct looks for a new user to complete the ten-vote unlock; this requested small inventory does not change that rule or open uploads. The five fictional pairs remain documented test content, not real participants. Historical empty-feed verification below describes the 24 November checkpoints.

## Deployment

Node 22.16+ and npm. Use an authenticated Wrangler session with this account. No remote operation is needed for local development.

```sh
npm ci
npm run migrations:hosted
npm test
npm run build
node tests/onboarding-http.mjs
node tests/creator-context-http.mjs
node tests/participation-http.mjs
node tests/account-http.mjs
node tests/hosted-http.mjs
```

The schema tests compare local and hosted definitions and require hosted databases to contain no fixtures, accounts or synthetic vote counts. `release-migrations/` is generated from `migrations/`: the two historical local seed migrations have their fictional inserts omitted. All other migration statements and version names are identical. Add future migrations in `migrations/`, regenerate, and commit both. Never apply the root fixture migrations to a hosted database.

Stage a release explicitly:

```sh
npm run migrations:hosted
npx wrangler d1 migrations apply one-change-staging --remote --config wrangler.jsonc --env staging
npm run deploy:staging
```

After staging passes, release the same reviewed source to production:

```sh
npx wrangler d1 migrations apply one-change-production --remote --config wrangler.jsonc --env production
npm run deploy:production
```

The Cloudflare Vite plugin chooses its environment at **build** time. Deploy scripts name the Worker explicitly and use the generated configuration. Inspect `dist/worker/wrangler.json` before a first deployment; its name, database, bucket and APP_ORIGIN must all match the intended environment. Do not pass an unrelated environment to a previously built bundle. Local database and `.wrangler/state` are never copied to hosting.

For fresh hosted environments, pipe a newly generated random secret into `wrangler secret put AUTH_SECRET --config wrangler.jsonc --env staging` (or production). Do not rotate an existing secret during routine releases: that signs people out. `.dev.vars.staging` and `.dev.vars.production` should be empty/comment-only locally so hosted builds do not load `.dev.vars`; these files are ignored. Wrangler runtime secrets remain in Cloudflare.

## Email and publication controls

Hosted email uses the Cloudflare `EMAIL` binding, restricted to `hello@onechange.me`, with no application email API token. Sender verification is complete and EMAIL_ENABLED=true in both hosted environments. A real staging code reached Gmail from hello@onechange.me with SPF, DKIM and DMARC passing. The One Change Email Sending dashboard showed a 200/day quota on 24 November; recheck before increasing the pilot audience. No additional plan was purchased. Magic links and codes are sent immediately; hosted sign-in credentials never enter `local_mail`. The private development inbox requires both a loopback host and LOCAL_EMAIL=true; `/mail` and `/api/mail` are unavailable remotely.

Email change verifies the new mailbox and atomically invalidates pending credentials; the current mailbox is also verified when the server session is at least 30 minutes old. Recent sign-ins can skip only the current-mailbox check. The notice to the previous address is an outbox entry, attempted after success and retried every five minutes. Sending is at least once: a failure after delivery but before the delivered marker can repeat a notice. Tokens and codes are not in that notice queue. No invitations or digests have been implemented.

PUBLISH_EMAILS is an explicit comma-separated pilot allowlist; empty means hosted uploads remain closed. The general media sanitization, moderation, deletion/retention and guarantee operations work in SPEC.md is still outstanding. Do not silently set a broad upload gate or claim a public launch is complete. NO_INDEX=true keeps both initial hosted environments out of search indexes. It is not access control. Remote public results/feed initially began empty. The explicitly approved 25 November import above adds only the six selected looks; remaining local inventory and local vote history stay on the Mac.

## DNS connection and recovery snapshot

GoDaddy DNS inspected 24 November 2026: parked apex (resolved to 15.197.148.33 and 3.33.130.190), www CNAME onechange.me, _domainconnect CNAME _domainconnect.gd.domaincontrol.com, and one _dmarc TXT record: `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;`. No mailbox MX records. Nameservers were ns67.domaincontrol.com and ns68.domaincontrol.com; DNSSEC was off. Cloudflare imported all non-authority records, including DMARC. _domainconnect was set DNS-only.

GoDaddy now delegates to brenna.ns.cloudflare.com and darl.ns.cloudflare.com; it remains the registrar. The Cloudflare zone is active and owns DNS. Lance explicitly confirmed deleting only the two parked apex A records and www CNAME; those three were removed, and both Worker custom domains attached successfully. The original DMARC policy and DNS-only _domainconnect are preserved. Cloudflare Email Sending added cf-bounce MX records for route1/route2/route3.mx.cloudflare.net (priorities 15/17/20), cf-bounce SPF and cf-bounce._domainkey DKIM. Authoritative DNS and the received email verify the setup. Do not restore parking records over the active app.

## Verification and rollback

For each release check `/api/health`, the homepage, a missing/closed look, `/api/mail`=404, exact-look og:url/title/image, email login and sign-out. Check owner-only results and images with separate accounts before enabling uploads. A fresh hosted feed should be empty unless content has been explicitly approved and loaded for that environment; the six-look production exception is recorded above. Smartphone inbox/native-share behavior still requires a device check.

Before a schema change use `wrangler d1 time-travel info DATABASE --env ENV --config wrangler.jsonc` and record its bookmark privately. Roll back code with `wrangler rollback VERSION_ID --name EXACT_WORKER_NAME --config wrangler.jsonc --env ENV`. Inspect `wrangler deployments list` first. Code rollback does not undo database migrations or submitted votes. Never overwrite a live database with the local one; a D1 restore can erase newer user work and needs a specific recovery decision. For a DNS problem keep the Cloudflare zone and correct the Worker route first; reverting nameservers to parked GoDaddy DNS does not restore the app.

## Historical verification — 24 November 2026

- Production: https://onechange.me, active Worker version `30a4d592-a284-448d-ba8d-d8d57743e5b1`. HTML and `/api/health` return HTTPS 200; health reports database access and email readiness. Browser review confirms the photo-led empty state, plain Sign In control, shorter onboarding copy and sharing actions above the preview. Earlier checks covered repaired empty-feed navigation/history, query-bearing routes, account modal dismissal and invalid-link recovery. The recovery dialog fits 390/320 px emulated widths. No schema or access-gate changes were made.
- Staging: https://one-change-staging.lancecj-github.workers.dev, active version `2dce1d21-e5ee-4e96-a3f5-6494a2747dd4`; health/HTML verified. Its origin, database, bucket and secret remain separate.
- `https://www.onechange.me/c/test-look?from=friend` returns 308 to `https://onechange.me/c/test-look?from=friend`. Production’s workers.dev hostname redirects to its configured canonical origin. Preview URLs are disabled.
- Eight clean migrations are applied to both hosted databases, including the two-look Free allowance trigger in 0008. Before mail testing, production contained zero accounts, looks and votes. No local photos, accounts, votes or seeded counts were transferred.
- The staging sign-in UI sent a real code to Lance’s Gmail inbox; receipt from One Change <hello@onechange.me> and SPF/DKIM/DMARC passes were verified. A real production code login completed with a user-supplied code; profile persistence through reload/deployment and sign-out passed. The disposable QA account was removed afterward, leaving zero looks/votes. Live magic-link/physical-device/account-change acceptance remains in SPEC N07. Hosted mail routes return 404 and authentication credentials are not stored as local messages.
- 24 unit/schema checks and the disposable participation, account/email and hosted metadata/privacy suites pass. The account suite includes old/new mailbox verification, resend cooldown, credential invalidation, retained account/results/votes and another client’s magic-link login. It never touches the Mac’s persistent state. Local health remains healthy.
- Private repository: https://github.com/ljonespwc/one-change. [CI runs](https://github.com/ljonespwc/one-change/actions/workflows/check.yml) test schema parity, TypeScript/build and all three disposable suites. CI performs checks only; Git pushes do not deploy.
- `PUBLISH_EMAILS=""` and `NO_INDEX=true` in both hosted environments. Feeds are empty. The next pilot needs approved content plus the media/moderation readiness work before opening uploads. Physical-phone native sharing and real social-platform previews are still unverified.
- The separate in-memory browser QA server was stopped and its test content discarded. The persistent local app remains healthy; its photos/votes were not used or changed. See design-qa.md for the full run and test limits.
- Worker cron retries account-change notices every five minutes. No Codex automation, paid image generation or billing integration was created. Local participant photos and saved state are intact.

## UX cleanup release — 24 November 2026

Lance explicitly approved production deployment after reviewing the staging-ready cleanup. Production `8cffd510-ad04-4b70-a9f0-c62e1dbf7460` and staging `89d59cca-a23b-4e73-8ff2-26b13a866ae2` contain the same UI source. No schema, resources, secrets, upload gates or data were changed. Both health endpoints return 200 with email readiness, feeds remain empty, and private mail endpoints return 404. Live browser checks verified the clean header, sign-in dialog and site-sharing actions; captured production/staging error logs were empty. Full creator and voting journeys used disposable local data, with detailed coverage in design-qa.md. Previous production code version for rollback: `feb4acf6-d368-4d1d-ba34-28dd1b8fa9ee`.

## Sign-in button removal — 24 November 2026

Staging `299d848d-b828-4dd8-bca5-649ba99113e5` removes the redundant “I’ve signed in” button. Build and disposable browser checks passed; the hosted bundle and staging health were verified. Automatic focus/session checking, code fallback and all posting limits are unchanged. Lance explicitly approved publishing the button removal. Production is now `05e645ed-4137-4d93-96fb-baf7720cd98f`. The production build passed; its client bundle SHA-256 exactly matches the verified staging bundle, with the removed button absent. Both environments return healthy database/email readiness and deny private mail with 404. Previous production version for rollback: `8cffd510-ad04-4b70-a9f0-c62e1dbf7460`. No schema, data, secrets or posting-limit changes. Source commit `2eab921` passed all GitHub checks before release.

## Two-look Free allowance — 24 November 2026

Selected policy: two published Free looks per UTC calendar month, one live look at a time; closing/replacing a look or reaching 100 votes does not refund usage. Premium limits remain undecided. The existing rolling-day guard remains unchanged. No new plan model or billing integration.

Migration `0008_free_look_allowance.sql` replaces only the publication-limit trigger, reducing its monthly threshold from four to two. Applied locally and to staging. Staging version `2dce1d21-e5ee-4e96-a3f5-6494a2747dd4` serves the matching Worker logic; the stored trigger and healthy endpoint were checked. A pre-migration staging recovery bookmark is retained in the task's private working files. All 24 unit/schema checks, the build and the three disposable HTTP suites passed. Browser checks display two remaining looks on creation and results. No hosted looks were added.

Lance explicitly approved publishing the new Free limits. Production recovery bookmark was recorded privately, migration 0008 applied, and Worker version `30a4d592-a284-448d-ba8d-d8d57743e5b1` deployed. The live database trigger enforces two monthly posts; production health and email readiness pass. [All GitHub checks passed on source commit b5ba38c](https://github.com/ljonespwc/one-change/actions/runs/45554702338). Previous production code version: `05e645ed-4137-4d93-96fb-baf7720cd98f`. Code rollback alone does not reverse the new database quota; changing the allowance back requires a corresponding trigger migration, not a data restore.
