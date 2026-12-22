# OneChange product analytics

## Deployment check — 20 December 2026

The 19 December navigation release removed four Cloudflare variables. Tracking was unavailable in production from 15:28 on 19 December to 22:09 on 20 December, Vancouver time. Both providers were re-enabled by restoring the previous environment-specific values. The gap cannot be reconstructed as confirmed conversions.

Keep `keep_vars` enabled in `wrangler.jsonc`. Both npm deployment commands check `/api/analytics/config` after deployment. For a manual release, run `npm run postdeploy:staging` before promoting and `npm run postdeploy:production` after rollout. A failed check requires investigation and does not undo the deployment. The eligibility of the individual visitor is separate from the provider settings.

The check validates public configuration. Verify ingestion separately using the tagged smoke test below and confirm that the pageview appears in the OneChange project with the intended environment and `is_test=true`. Never send test registrations to the production dataset as real conversions.

## Tracking release — live, 8 December 2026

Application source `b5bec07` is deployed to staging and production. Meta and PostHog MCP connections both work natively in Codex. The event/configuration definitions below describe the released behavior; the validation history distinguishes local fixtures from hosted observations.

- Campaign attribution keeps allowlisted first-visit and current-visit UTM values, campaign/ad-set/ad IDs, placement and site source. First attribution lasts 90 days in this browser; visit attribution lasts 30 minutes between document entries. Values are limited to 120 letters, digits, dots, underscores or hyphens. Arbitrary query strings, email addresses and authentication data are excluded. Generated share links carry only `via=share` and `share_purpose`, without paid attribution.
- The active uploader now measures Photos, Question and Preview after draft hydration, forward transitions and successful publication. Rerenders, failed publication and local preview do not count as success. `upload_method` distinguishes uploaded and generated images.
- A server `registration_completed` event means a newly created, verified account. Returning login is separate. The existing expiring verification table carries the original visit and anonymous ID through a sign-in link opened in another browser. Context is keyed by an HMAC of the email, ignored after ten minutes, consumed on new signup and pruned on subsequent sign-in requests. No email is sent to an analytics provider. Publication is also server-confirmed, with stable event UUIDs for retries.
- Lance rejected all automatic consent prompts on 8 December and authorized release through staging and production. Meta measurement runs in the background only for U.S. visits, using trusted Cloudflare country metadata on both browser configuration and server delivery. Unknown/non-U.S. locations stay off; a client-supplied country cannot enable them. There is no popup, banner, consent card or automatic expansion. Lance subsequently requested removal of the Privacy & ad measurement footer disclosure; the control and its unused UI code were removed in source `d686b04`, verified on staging and production. Previously saved denials remain honored in browser storage without automatic expiry; their existing server-readable cookies last one year. Do Not Track and Global Privacy Control suppress both integrations. Meta receives only event names, opaque deduplication IDs, sanitized public/route URLs, ad-click/browser IDs, user agent and IP. No email, hashed email, photo, opinion choice, question, context or profile answer is included.
- Browser Meta events are PageView, ViewContent, FirstVote, FiveVotes, ChangePublished and ShareChange (own-change shares only). Confirmed registration and publication also use direct Conversions API; matching event names and event IDs support browser/server deduplication. Pixel initialization is blocked on private/auth URLs, unknown query parameters, QA URLs and unsafe referrers. A draft URL can therefore use server publication without a browser counterpart. Automatic events, automatic advanced matching and Meta's automatic detailed page/product collection are off.
- Four native, production-only funnels were added to the existing launch dashboard: voting to verified signup (`KEbz0wh1`), new users to publishing/sharing (`yZ7hNqdL`), ad visits to signup by entry ad (`0KyRlsLO`), and incoming shared links to signup (`HdoMh8bR`). All use ordered person-based steps within 14 days, allowing intervening actions. Voting entry requires the new attribution marker so older uninstrumented visits do not create false signup drop-off. The original five reports remain. These are project working definitions; Data Catalog/template discovery is outside the connection's read scopes, and no catalog or permissions were changed.

Validation: all **133 unit/configuration tests**, TypeScript/Vite build, disposable conversion HTTP suite and generation HTTP regression pass. The legacy creator HTTP suite also passes against a fresh isolated local database at port 3494. Its initial run was misconfigured against the default local server and an empty worktree database; the two exact local fixture accounts/emails it created were removed, and no votes/uploads resulted. Local Chrome checks cover desktop and 393px mobile, initial off state, saved rejection, explicit allow, first-vote payload, revocation and Global Privacy Control. The browser preview replaces Meta's script with a local recorder; it is not proof of real-browser Meta ingestion.

Real provider verification used disposable local Worker/D1/R2 and synthetic events only. Run `conversion-qa-1796754004419`: PostHog accepted all batches and independent MCP queries confirmed the original anonymous pageview and signup have the same person ID, three distinct test registrations, one publication despite retry, campaign attribution and `is_test=true`. Meta accepted four API requests and Events Manager showed two processed CompleteRegistration events plus one deduplicated ChangePublished event. Declined Meta consent still permits first-party PostHog; DNT suppresses both. Provider-outage tests cannot block signup. No production accounts, votes or uploads were created by these tests.

Updated checks after the no-prompt decision: 133 unit checks and the staging build pass; the conversion HTTP suite verifies trusted U.S. geography, spoofed-country rejection, opt-out and cross-browser geography. A fresh 393px browser preview starts background events without a prompt; opting out persists after reload with no initialization/events. These browser calls use the local Pixel recorder, not actual Meta delivery. The previous explicit-consent preview below is historical verification of the superseded design.

Hosted verification passed: both environments retain existing runtime bindings and durable-data aggregates; all 64 directly served assets per host match the build. Health and private-inbox protection pass. Chrome verified the collapsed footer disclosure, loaded photos and unobstructed mobile voting controls. The local connection is outside the U.S., so Meta correctly stayed off. PostHog MCP independently verified both hosted QA pageviews, their first/visit attribution and test flags. Real U.S. browser Pixel receipt remains to observe when that traffic arrives. No advertising has been launched or funded.

Design references reviewed 8 December: [Meta compliance responsibilities](https://business.secure.facebook.com/business/data-privacy/compliance), [California opt-out rights](https://oag.ca.gov/privacy/ccpa), [Canadian guidance on opt-out advertising consent](https://www.priv.gc.ca/en/privacy-topics/technology/online-privacy-tracking-cookies/tracking-and-ads/gl_ba_1112/), and [UK advertising consent guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-the-rules-apply-to-online-advertising/). A Meta-specific popup is not a universal requirement. The U.S.-only configuration is an initial operating boundary, not a worldwide legal-compliance determination.

PostHog project **772698**, OneChange organization, US Cloud. Reporting timezone: America/Vancouver. Free no-card plan; no paid products or scheduled reports were enabled.

[Launch dashboard](https://us.posthog.com/project/772698/dashboard/2422874) · [Live events](https://us.posthog.com/project/772698/activity/events)

## Reporting

The launch dashboard contains traffic/unique visitors, homepage-to-first-saved-opinion, upload-to-publication, core feature usage, and results/milestone engagement. Every saved insight requires `environment = production` and `is_test = false`. Funnels count people, in order within 14 days, allowing other events between steps. Upload conversion counts people rather than individual drafts. Daily unique visitors should not be summed to obtain period-unique visitors.

Browser events are observations; registration and publication are server-confirmed in the prepared release. Analytics remains separate from the accounting ledger. Blocking, Do Not Track, network failure, closing a tab, or using multiple devices can cause missing events. The app database remains authoritative for accounts, opinions, publication and entitlement counts. Sign-in means successful authentication, not necessarily a new account. A completed share action does not prove delivery or a recipient opening the link.

## Event definitions

| Event | Trigger and useful properties |
| --- | --- |
| `$pageview` | Loaded logical screen/route; repeated React effects are deduplicated. `screen`, `signed_in`, optional `comparison_id`. Screens include home, voting, feed_empty, change_unavailable, upload, upload_locked, your_results, account, contact, public_results and private_results. Admin and local inbox screens are excluded. |
| `homepage_started` | Homepage voting CTA activated. |
| `photos_visible` | Both photos for an unanswered comparison decoded and at least half of each frame was in view together in a visible tab. Once per `comparison_id` per page load. Excludes preloads, results and obscuring app dialogs. |
| `visit_engaged` | `visible_seconds` reaches 3, 5 or 10, once each per page load. Starts at the first home or voting pageview and retains that screen and comparison context during in-app navigation. Hidden and cached time is paused. |
| `pixel_diagnostic` | One event per distinct `pixel_status` per page load. Reports the browser Pixel check without sending a new event to Meta. |
| `guest_opinion_selected` | A provisional guest choice, before sign-in; not yet a saved opinion. C86 adds `guest_vote_count` (up to five). |
| `sign_in_viewed` | Sign-in dialog opens. C86 adds `guest_vote_count`, including zero for direct account entry. |
| `sign_in_email_sent` | App confirms that the link/code request succeeded; `method`. Not proof of mailbox delivery. |
| `registration_completed` | Newly created, verified account, captured by the server. Returning logins are excluded; first/visit campaign context and original anonymous identity follow the requesting browser through email verification. |
| `sign_in_completed` | Successful authentication in the browser that requested email within 30 minutes. Existing cookie sessions and cross-device completion without this local marker are not counted. |
| `profile_viewed` | C86: onboarding profile dialog opens; `votes_given` records the saved-opinion count. No answers sent. |
| `profile_completed` | Onboarding profile successfully saved; no answers sent. |
| `opinion_saved` | Successful new vote or successful guest claim. `source` distinguishes voting and guest_claim. C86 emits one event per newly saved guest opinion, with `comparison_id` and the same stable insert ID as direct voting; retries do not create new events. Local repeat-voting mode is excluded. |
| `opinion_updated` | Historical five-response event. The local preference build locks the first saved choice and no longer emits this event. Existing reports retain their history. |
| `change_skipped` | Explicit Skip on an unrated change; `comparison_id`. |
| `upload_step_viewed` | Photos, question or preview shown to a signed-in creator; `step`. |
| `upload_step_completed` | Forward transition from photos or question; `step`, `has_context`, `used_suggestion`. |
| `upload_suggestion_selected` | A suggestion chip selected; its text is omitted. |
| `change_published` | Successful server publication; `comparison_id`, `has_context`, `is_replacement`, `upload_method`. Browser PostHog capture is suppressed; stable root UUID deduplicates retries. |
| `results_group_selected` | Gender/age/style breakdown selected; `dimension` names the grouping, without any answer or result data. |
| `share_completed` | Clipboard copy succeeds or native share resolves; `method`, `purpose` (site/opinion/results), optional `comparison_id`, `own_change`. Cancelled/failed actions are excluded. |
| `shared_link_opened` | Arrival with a generated share marker, deduplicated within a visit. `purpose` and optional public `comparison_id`. Does not prove friendship or a distinct recipient. |
| `milestone_viewed` | Unlock/completion celebration actually displayed; `milestone`. |
| `milestone_action` | Celebration CTA activated; `milestone`, `action` (create/results/continue). |

Saved direct votes and publications carry stable insert IDs to reduce duplicate delivery. C86 extends vote IDs to guest claims. Anonymous activity is linked on sign-in using the opaque app user ID, prefixed `oc_user_`; sign-out resets browser analytics identity. PostHog's `$identify` event is allowed for this merge. No email/name is used to identify participants. C86 event changes are deployed on staging and production. The C86 release did not separately change the dashboard or query those added fields; the prepared 8 December update above adds acquisition reports.

## Reading ad visits

On eligible Facebook ad visits to the feed, homepage or a public comparison, OneChange can remove supplemental marketing tags before loading the Pixel. This requires `utm_source=fb`, `utm_medium=paid_social` and numeric campaign, ad set and ad IDs. Known campaign fields and valid `fbclid` values stay intact. Unsupported `utm_*` labels, `mibextid`, `fb_source`, `fb_ref` and `campaign_tracking_group_id` are discarded. Only replace the current history entry if the result passes the original full URL check. Check the browser address again before handing control to the Pixel. Private routes, unknown nonmarketing keys, unsafe referrers, privacy choices, regional checks and QA suppression retain their protections.

Check the initial comparison in each tagged session. A `pixel_diagnostic` status of `removed_utm_id`, `removed_utm_id_and_other_tags` or `removed_other_marketing_tags` records cleanup without any extra parameter values. Look for `script_requested` then `script_ready` on the same landing. A successful load later in the visit cannot establish that the original pageview reached Meta. Before 22 December 2026 the app only recorded `unexpected_parameter`, which cannot identify the historical key.

Filter to production and `is_test=false`. Group by `visit_utm_content` and count distinct `$session_id` values. For a direct voting landing, match the first voting pageview to `photos_visible` on the same comparison. Count time thresholds separately from photos and choices. A reload can repeat observations in one session. Visible time can include reading results or looking at a dialog. Neither visibility nor elapsed time proves attention, a unique person or intent to vote.

The three observations go only to PostHog. The Pixel reports `script_requested` when inserted and `script_ready` when the script loads with its handler installed. Neither confirms receipt or attribution by Meta. A ten-second `script_timeout` may precede a later load. Other failures are `script_error`, `handler_missing` and `init_error`. Suppression reasons are `test_traffic`, `disabled`, `region_ineligible`, `browser_disabled`, `missing_id`, `unsafe_location`, `unexpected_parameter`, `invalid_parameter` and `unsafe_referrer`. A later screen can have a different status. Diagnostics omit navigation URLs, referring domains, raw errors and click IDs. A saved advertising opt-out suppresses Pixel diagnostics. Do Not Track and Global Privacy Control suppress all three observations.

For a hosted smoke test, open an unanswered comparison with a unique `analytics_test` tag in a visible tab. Keep both frames in view for at least ten seconds. Confirm the tagged pageview, photo event, all three time thresholds and `test_traffic` in PostHog without voting.

## Privacy and failure handling

Only explicitly allowed events and scalar properties leave the browser. The filter removes document titles, questions, optional context, names, email addresses, demographic answers, vote choices, photos, arbitrary URL parameters/hash fragments, full referrers and automatic person-property objects. Only the known public-results query parameter survives. Basic browser/device dimensions and referring domain remain. PostHog project **Discard client IP data** is enabled; `$geoip_disable` is sent on every event. SDK `ip` is deprecated and is deliberately not relied on.

Autocapture, session replay, heatmaps, performance capture, exception capture, surveys and feature-flag fetching are off. The SDK is loaded asynchronously after a four-second-bounded configuration request. Missing/blocked analytics fails open. The configured SDK respects Do Not Track and uses localStorage for anonymous continuity.

Early disposable QA events predate the project IP-discard setting; they are marked as tests and excluded from launch reporting. No participant content was sent in those tests.

## Runtime configuration

The prepared Meta integration additionally requires:

- `META_TRACKING_ENABLED=true` and `META_PIXEL_ID=2664792614036750` on the intended Worker. Missing/false enablement disables it.
- `META_CAPI_TOKEN` as an encrypted Worker secret, never a public variable or repository file. The approved dataset token is stored privately on this Mac at `~/.config/onechange/meta-capi.token` (0600).
- `META_TEST_EVENT_CODE` only for intentional test delivery. Non-production/test-tagged server events are skipped without it. Browser Pixel is disabled in staging and on `analytics_test` pages. Production events never include the test code.

The encrypted `META_CAPI_TOKEN`, `META_TRACKING_ENABLED=true` and dataset ID are installed on both Workers. Staging also has the test-event code; production does not. All pre-existing bindings are preserved. The separate Ads MCP credential controls ad management and is not used by the website.


The Worker exposes only the public write-only project token at `/api/analytics/config`; never put a personal/read API key here. Set these runtime variables on the intended Worker:

- `POSTHOG_PROJECT_TOKEN`: the OneChange project token from PostHog project settings.
- `ANALYTICS_ENVIRONMENT`: `staging` or `production`. Staging and production are allowed only on their exact canonical hostnames.

For disposable local testing, put those values in ignored `.dev.vars`, using `ANALYTICS_ENVIRONMENT=test` plus `LOCAL_EMAIL=true`. Otherwise local analytics is disabled. Staging/local events are always `is_test=true`. For read-only production smoke checks, start at a URL containing `?analytics_test=<run-id>` (or append it with `&`); that app instance tags all SPA navigation with `is_test=true` and `test_run`. Include the parameter again after a full document navigation. Never create production test accounts, votes or uploads for analytics verification.

Deploy from the isolated analytics source with `--keep-vars` to preserve existing pilot/email/runtime settings. No schema migration is required. Disabling/removing the token disables analytics without blocking the product. Do not deploy a dirty concurrent contact/premium checkout.

## MCP reporting

Codex's `posthog` MCP connection points to `https://mcp.posthog.com/mcp`. OAuth access was explicitly authorized for **OneChange only**, with project/event/property/person/query reading plus insight/dashboard reading and writing. It has no billing, project-write, deletion, export or subscription scopes. Credentials remain in Codex's credential store, outside this repository. Newly added MCP tools may require a new Codex session to appear; the authenticated connection was independently exercised with real queries and dashboard creation.

Useful requests: “Show OneChange's homepage-to-saved-opinion conversion for the last seven days,” “Where do creators leave the upload flow?” or “Compare results visits and new publications this week.” Use project 772698 and the production/test filters above. Report time windows, event definitions and the browser-capture limitations; do not call sign-ins new users or share actions recipients.

On another machine, add the official MCP endpoint and sign in with reporting-only scopes. Scope authorization must select OneChange. No credentials should be copied from this repository or embedded in prompts. No recurring delivery was configured.

## Verification

The isolated release passes the unit/schema checks including privacy, URL sanitization, rerender deduplication and environment gating, TypeScript/Vite build, and seven disposable HTTP suites. Real local browser testing covers guest voting, code sign-in and first-opinion claim, profile completion, ten-opinion unlock, photo/question/preview/publication, private/public results, group selection, copying a share link, sign-out and vote editing. Browser tests confirmed that voting still saves when analytics/config requests are blocked. MCP queries independently verify actual ingestion, sign-in identity continuity, publication and upload conversion, test segregation and privacy canaries. RELEASE.md records hosted rollout verification.

### Repeatable prepared-release checks

- `npm test` and `npm run build`.
- `node tests/conversions-http.mjs` exercises real local authentication/publication with providers intercepted.
- `node scripts/preview-ad-measurement.mjs` serves the real built UI at `http://localhost:3492/c/maya-fringe` with all Meta requests replaced by a local recorder. The fixture exposes only measurement-cookie names/values, never unrelated browser cookies.
- Live test delivery is explicit: `ONECHANGE_LIVE_MEASUREMENT_TEST=1 node tests/conversions-http.mjs`. It reads owner-only `~/.config/onechange/measurement-test.json`, requires a Meta TEST code, uses disposable local app data and writes nonsecret receipts under ignored `verification/`. Keep Events Manager Test Events open. Production/test isolation is asserted before delivery.
