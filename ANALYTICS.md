# OneChange product analytics

PostHog project **772698**, OneChange organization, US Cloud. Reporting timezone: America/Vancouver. Free no-card plan; no paid products or scheduled reports were enabled.

[Launch dashboard](https://us.posthog.com/project/772698/dashboard/2422874) · [Live events](https://us.posthog.com/project/772698/activity/events)

## Reporting

The launch dashboard contains traffic/unique visitors, homepage-to-first-saved-opinion, upload-to-publication, core feature usage, and results/milestone engagement. Every saved insight requires `environment = production` and `is_test = false`. Funnels count people, in order within 14 days, allowing other events between steps. Upload conversion counts people rather than individual drafts. Daily unique visitors should not be summed to obtain period-unique visitors.

Events are browser observations, not an accounting ledger. Blocking, Do Not Track, network failure, closing a tab, or using multiple devices can cause missing events. The app database remains authoritative for accounts, opinions, publication and entitlement counts. Sign-in means successful authentication, not necessarily a new account. A completed share action does not prove delivery or a recipient opening the link.

## Event definitions

| Event | Trigger and useful properties |
| --- | --- |
| `$pageview` | Loaded logical screen/route; repeated React effects are deduplicated. `screen`, `signed_in`, optional `comparison_id`. Screens include home, voting, feed_empty, change_unavailable, upload, upload_locked, your_results, account, contact, public_results and private_results. Admin and local inbox screens are excluded. |
| `homepage_started` | Homepage voting CTA activated. |
| `guest_opinion_selected` | A provisional guest choice, before sign-in; not yet a saved opinion. C86 adds `guest_vote_count` (up to five). |
| `sign_in_viewed` | Sign-in dialog opens. C86 adds `guest_vote_count`, including zero for direct account entry. |
| `sign_in_email_sent` | App confirms that the link/code request succeeded; `method`. Not proof of mailbox delivery. |
| `sign_in_completed` | Successful authentication in the browser that requested email within 30 minutes. Existing cookie sessions and cross-device completion without this local marker are not counted. |
| `profile_viewed` | C86: onboarding profile dialog opens; `votes_given` records the saved-opinion count. No answers sent. |
| `profile_completed` | Onboarding profile successfully saved; no answers sent. |
| `opinion_saved` | Successful new vote or successful guest claim. `source` distinguishes voting and guest_claim. C86 emits one event per newly saved guest opinion, with `comparison_id` and the same stable insert ID as direct voting; retries do not create new events. Local repeat-voting mode is excluded. |
| `opinion_updated` | Successful edit of an existing saved vote. Does not count as a new opinion. |
| `change_skipped` | Explicit Skip on an unrated change; `comparison_id`. |
| `upload_step_viewed` | Photos, question or preview shown to a signed-in creator; `step`. |
| `upload_step_completed` | Forward transition from photos or question; `step`, `has_context`, `used_suggestion`. |
| `upload_suggestion_selected` | A suggestion chip selected; its text is omitted. |
| `change_published` | Successful server publication response; `comparison_id`, `has_context`, `used_suggestion`, `is_replacement`. |
| `results_group_selected` | Gender/age/style breakdown selected; `dimension` names the grouping, without any answer or result data. |
| `share_completed` | Clipboard copy succeeds or native share resolves; `method`, `purpose` (site/opinion/results), optional `comparison_id`. Cancelled/failed actions are excluded. |
| `milestone_viewed` | Unlock/completion celebration actually displayed; `milestone`. |
| `milestone_action` | Celebration CTA activated; `milestone`, `action` (create/results/continue). |

Saved direct votes and publications carry stable insert IDs to reduce duplicate delivery. C86 extends vote IDs to guest claims. Anonymous activity is linked on sign-in using the opaque app user ID, prefixed `oc_user_`; sign-out resets browser analytics identity. PostHog's `$identify` event is allowed for this merge. No email/name is used to identify participants. C86 event changes are deployed on staging and production. No dashboard change was made, and live ingestion of these added fields was not separately queried during this release.

## Privacy and failure handling

Only explicitly allowed events and scalar properties leave the browser. The filter removes document titles, questions, optional context, names, email addresses, demographic answers, vote choices, photos, arbitrary URL parameters/hash fragments, full referrers and automatic person-property objects. Only the known public-results query parameter survives. Basic browser/device dimensions and referring domain remain. PostHog project **Discard client IP data** is enabled; `$geoip_disable` is sent on every event. SDK `ip` is deprecated and is deliberately not relied on.

Autocapture, session replay, heatmaps, performance capture, exception capture, surveys and feature-flag fetching are off. The SDK is loaded asynchronously after a four-second-bounded configuration request. Missing/blocked analytics fails open. The configured SDK respects Do Not Track and uses localStorage for anonymous continuity.

Early disposable QA events predate the project IP-discard setting; they are marked as tests and excluded from launch reporting. No participant content was sent in those tests.

## Runtime configuration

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
