# OneChange first Meta advertising plan

Prepared 7 December 2026. First working session: 8 December, Vancouver time.

Start with Facebook and Instagram, U.S. adults, and a small set of entertaining ads that open an individual change. The invitation is simple: look at the two photos, give an opinion, and see what other people think. Bold changes are a creative hypothesis to test.

The desired sequence is **ad click → first vote → several votes → verified email → upload a change → share it → friends arrive and vote**. Purchases are a later outcome. For the first test, an inexpensive signup is useful only if some of those people become creators and bring others along.

Lance selected a **C$300–500 testing envelope** and **United States first**. The proposed allocation is C$400 in media over roughly eight days, with room up to the C$500 total for applicable taxes. Social/ad-account setup is complete, official Meta MCP access is verified, and tracking is released on staging and production. Campaign creative production and spending have not started in this workstream.

### Setup progress — 8 December 2026

- Created [OneChange on Facebook](https://www.facebook.com/profile.php?id=61596985006385), category **Entertainment website**, managed through Lance's existing Facebook account. Lance explicitly approved the Facebook Page Terms.
- Added `https://onechange.me/` as the website and verified the saved **Learn more** action points there.
- Added the approved `public/brand/social.png` cover. The original tightly framed symbol was clipped by Facebook's circular avatar; replaced it with the existing padded `public/apple-touch-icon.png` and visually verified the full butterfly fits.
- Saved this bio: “Vote on before-and-after looks, help someone decide, and share a change of your own. For a change, ask a human.”
- Skipped optional WhatsApp connection and friend invitations. No public phone, email, or street address was added. Facebook generated its automatic profile-photo update posts.
- Lance created [@onechange.me on Instagram](https://www.instagram.com/onechange.me/) through the mobile app and signed in on desktop. Converted it to a **Business** account, displayed the **Entertainment website** category, and uploaded the same padded butterfly avatar as Facebook. The public profile was visually verified.
- Saved the Instagram bio with line breaks: “For a change, ask a human. / Vote on before-and-after looks. Help someone decide. / Share a change of your own. / onechange.me”. Public contact information was left blank.
- After Lance approved the cross-account management access, connected the Facebook Page to Instagram. Meta displayed **Instagram connected** naming OneChange and @onechange.me. Both profiles were added through Meta's connection flow to the **OneChange business portfolio**; the confirmation showed one person with access and Lance with full control. Instagram messages can be managed through the Page inbox.
- Lance reports adding the Instagram website link in the mobile app. This latest link change has not yet been independently rechecked in the browser.
- Lance's personal Facebook and Instagram avatars already matched when inspected. No personal-profile changes were made.
- Created the **OneChange ad account**, ID **1483736633089812**, in the **OneChange business portfolio**, ID **1708822243917367**. Selected **CAD** and **America/Vancouver**. Meta confirmed successful creation and Lance's full access. Lance approved the Commercial Terms and Advertising Policies. No payment method, campaign, or spend was added.
- Created **OneChange Website**, dataset/pixel ID **2664792614036750**, after Lance approved the Business Tools Terms. Connected it to the OneChange ad account after his explicit approval; Meta confirmed the connection. [Events Manager](https://eventsmanager.facebook.com/events_manager2/list/dataset/2664792614036750/overview?business_id=1708822243917367) now shows processed synthetic test registrations and publication; the website integration is now enabled for U.S. traffic. The optional portfolio-wide automatic Conversions API connection remains off.
- Created **OneChange Ads Tools**, app ID **1100265669700998**, contact `lancecj@gmail.com`, with the **Create & manage ads with ads MCP server** use case and the OneChange portfolio. Lance approved Platform Terms/Developer Policies and completed password verification. App ownership was verified in the portfolio. Meta displayed no publishing requirements for this selected use case; the app remains unpublished.

### Codex connector investigation — 8 December 2026

- Meta has an [official hosted Ads MCP server](https://secure.facebook.com/business/tools/ads-mcp-server) at `https://mcp.facebook.com/ads`, plus a supported [own-developer-app authentication route](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started). Meta's live portfolio settings also expose Ads MCP server action controls.
- **Working route:** Meta's own Graph API Explorer issued a user token with `ads_mcp_management`, `ads_management` and the standard `public_profile` scope. Lance explicitly approved the user-token grant and private local storage, understanding that it inherits his ad-account access. **Use this connection only for OneChange ad account 1483736633089812 and its assets.**
- Lance separately approved extending the token. Meta verified the same permissions and an expiry of **6 February 2027, 17:40:25 UTC**. The credential and Codex configuration are owner-readable only, outside this repository. No app secret or Facebook password was copied. No automatic renewal is configured.
- Registered `meta-ads` in Codex using the official endpoint and a private authorization header; `codex mcp get meta-ads --json` confirms it is enabled. Direct authenticated MCP `tools/list` returned **118 tools**. Successful `ads_get_datasets` and `ads_get_dataset_details` calls returned **OneChange Website 2664792614036750** linked to the OneChange account/portfolio. A separate Graph read confirmed **OneChange**, **CAD**, **America/Vancouver**, and active account status. After Codex was restarted, native Meta MCP dataset reads succeeded in this chat. Native PostHog queries also succeed.
- Earlier routes are superseded: automatic client registration failed with `invalid_client_metadata`; the registered-app OAuth route encountered Meta's HTTPS/redirect restrictions; Employee system-user creation rejected three names, including Meta's documented example. No system user was created, and no localhost callback was saved in Meta. The successful user-token route uses Meta's own secure callback.
- Codex supports [HTTP MCP and registered OAuth clients](https://learn.chatgpt.com/docs/extend/mcp?surface=cli). Meta's [official Ads CLI](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-cli/setup/get-started) is another direct-tool fallback; it has not been installed or authenticated. Neither route should be described as working until a read-only account query succeeds.
- Plugin search returned Supermetrics and Windsor.ai, but no official Meta connector in the available results. Neither third-party plugin was installed. Prefer the official Meta route if it works without another subscription.

### Tracking implementation status — 8 December 2026

- Application source `b5bec07` is released on staging and production and integrated into the canonical repository. It includes campaign attribution, active-uploader events, verified-new-account and publication server events, generated-share arrival tracking and Meta Pixel/Conversions API. RELEASE.md records the verified Worker versions and recovery points.
- Lance rejected automatic consent prompts and authorized release. Meta now runs in the background for U.S. visits, using trusted Cloudflare geography. There is no popup, banner or consent card. The ordinary footer disclosure opens only when selected and offers persistent opt-out. Unknown/non-U.S. locations and DNT/GPC suppress Meta. No email, hashed email, photos, opinions, questions or profile answers go to Meta. Automatic matching/events and automatic detailed page/product information are off.
- Lance approved a dedicated dataset CAPI credential. His approved Gmail was added and confirmed as the portfolio contact prerequisite. Direct integration excludes Dataset Quality API. The credential is saved owner-only outside the repository and encrypted on both hosted Workers, separate from the Ads MCP token. Staging has the Meta TEST code; production does not.
- Original campaign and anonymous identity follow email verification in another browser through short-lived internal context. A true new verified account is separate from returning login. Server publication uses stable provider IDs, with browser PostHog publication suppressed to avoid duplication.
- **133 unit/configuration checks**, build, disposable conversion HTTP tests and generation/creator HTTP regression checks pass. Desktop/mobile background measurement, persistent opt-out and privacy controls were checked in Chrome using a local recorder. Real U.S. browser Meta SDK ingestion remains to observe with initial traffic.
- Synthetic run `conversion-qa-1796754004419` was accepted by both providers. PostHog queries independently verified identity continuity, first/visit ad IDs, three test registrations and one publication despite retry. Meta Test Events showed two processed registrations and one deduplicated publication. No production accounts, votes or uploads were created.
- [PostHog launch dashboard](https://us.posthog.com/project/772698/dashboard/2422874) now includes voting→signup, signup→profile→upload→publish→own-share, ad-by-ad signup and shared-link→signup funnels. The original reports remain; all nine exclude QA traffic. New reports need real participation after the tracking release; QA traffic is excluded. They are working reporting definitions, not Data Catalog-approved metrics.
- Both native MCP connections work after restart. PostHog project remains **772698**; Meta dataset **2664792614036750** and ad account **1483736633089812**. These connectors now handle reporting/setup that their tools support; token generation required Meta's UI.
- Hosted checks pass: 64 matching assets per host, unchanged existing runtime bindings and durable-data aggregates, desktop/phone voting with no measurement prompt, and QA-tagged PostHog pageviews from both environments. Full exact-source CI passes. The local browser is outside the U.S.; real U.S. browser Pixel receipt remains to observe as traffic arrives.
- **Next:** prepare the first static/video creative tests and review campaign destinations, budget and payment setup before launch. Inspect Meta diagnostics on initial U.S. traffic. No campaign or ad spend has been activated.
- Concurrent billing edits in `BILLING.md`, `SPEC.md`, `design-qa.md`, `tests/billing.test.mjs` and `worker/billing.ts` are preserved outside the release.

## 1 Set up OneChange as the public identity

Use Lance’s existing authentic personal Facebook profile to manage the business, assuming it is his own account and he controls its recovery details. It can manage OneChange even if it is also used to access Precision Nutrition’s assets. Keep the OneChange assets and billing in their own business portfolio.

Create a **OneChange Facebook Page** and a **new OneChange Instagram Business account**. There is no need to turn Lance’s personal Instagram presence into the brand or become an active personal Instagram user. A business portfolio groups the Page, Instagram account, ad account, and measurement assets together. Meta describes this structure in its [Business Suite setup course](https://business-auth.facebook.com/business/learn/lessons/introduction-meta-business-suite) and [Instagram business account guide](https://secure.facebook.com/business/instagram/getting-started).

| Item | What we will set up |
| --- | --- |
| Facebook Page | OneChange name, butterfly avatar, cover image, short description, website, and contact details. |
| Instagram account | Business account, matching available handle, butterfly avatar, short bio, and onechange.me link. Check handle availability before choosing. |
| Business portfolio | OneChange ownership, Lance with full control, secure recovery and two-factor authentication. |
| Ad account | OneChange billing, CAD budget reporting, and a deliberately chosen reporting time zone. Targeting the U.S. does not require a U.S. business identity. Verify the available time-zone setting against Vancouver local time before creating it. |
| Measurement assets | A OneChange dataset/Meta Pixel in Events Manager, associated with this ad account and onechange.me. Complete domain verification if the selected setup requires it. |

Use **Business Suite** for the profiles, posts, and inbox; **Ads Manager** for campaign setup, budgets, experiments, and ad reporting; **Events Manager** to verify the website signals.

Prepare three useful starter posts: a clear explanation of the site, one compelling change, and a short voting demonstration. They make the profiles understandable when someone taps the advertiser’s name. Building a large following is not an initial campaign objective.

## 2 Make measurement ready before spending

Keep PostHog as the product analytics system. Add Meta’s measurement to give the advertising system feedback about the visitors who actually participate. Use the existing application database to reconcile verified accounts, saved votes, and published changes.

The initial source review and PostHog dashboard check found these gaps, now addressed by the C92 tracking release:

- **Campaign attribution is missing from the current analytics payload.** The URL sanitizer drops UTM parameters, and the property allowlist does not retain campaign/ad identifiers.
- **The active uploader needs its events restored.** The application mounts `src/create/CreateChange.tsx`, which has no analytics calls for upload steps or successful publication. Those calls remain in the earlier `src/CreateComparison.tsx`.
- **Successful sign-in is not a new signup.** `sign_in_completed` also describes returning logins and depends on a browser-local marker. It can miss completion in a different browser or device.
- **The existing acquisition funnel starts on the homepage.** It needs a direct-entry counterpart for ads opening `/c/{id}`.
- **Sharing actions are tracked; incoming shared visits are not identified.** Copying a link and completing a native share action do not establish that a friend received or opened it.

These are specific gaps in the requested acquisition path. Existing guest-vote, saved-vote, profile, milestone, and sharing events can largely be reused.

### What each system should measure

| Stage | Our site and PostHog | Meta |
| --- | --- | --- |
| Ad delivery | Join a simple Ads Manager spend export to campaign/ad IDs for the pilot. | Spend, impressions, outbound clicks, landing-page views, and placement. |
| Exact change opens | Entry comparison and campaign IDs, device/browser, and whether the visitor is new or returning. | PageView and a deliberate comparison-view event. |
| First and fifth guest votes | Reuse `guest_opinion_selected`; count distinct changes, with the existing guest count. These choices remain provisional until verified. | Optional first/fifth-vote milestones for diagnosis or a later optimization test. Do not send vote answers. |
| Email verified | Add a reliable first-time account-verification event; keep returning sign-ins separate. Preserve the connection to the initial ad visit. | `CompleteRegistration` once for the newly verified account. This is the proposed initial conversion goal. |
| Creator activation | Eight-vote profile step, ten-vote unlock, upload steps, and successful `change_published`. Distinguish first publication from replacement. | A publication event for quality reporting; initially too far downstream to make it our sole optimization target. |
| Sharing | Share action, method, purpose, and whether the person is sharing their own change. | Optional share-action event, labelled as an action rather than confirmed delivery. |
| Friends arrive | Mark visits through generated sharing links; connect them to the public change and follow their votes/signups. | Keep paid acquisition and these downstream visits distinguishable in our reporting. |

Use **Meta Pixel plus a small Conversions API integration** for important completed actions, especially verified registration and publication. The Pixel reports from the browser; the API can report confirmed outcomes from the server. When both send the same action, matching event names and event IDs prevent double counting. Meta recommends this complementary setup in its [Conversions API guidance](https://business-auth.facebook.com/business/tools/conversions-api).

Keep this implementation narrow: use the existing Worker and database, explicit events, and the existing PostHog project. A new analytics platform, paid attribution service, or large reporting pipeline is unnecessary for this pilot.

### Attribution and accuracy

Capture an allowlisted set of UTM values and stable campaign, ad-set, and ad IDs when the visitor arrives. Retain the original acquisition source through voting, refreshes, email verification, and later publication. Record the current visit source separately so a return visit does not overwrite how the person was first acquired.

When a creator shares a link, generate a clean sharing URL with a simple share-source marker. Do not copy their paid-ad tags into it: that would mislabel friends as paid clicks. Use the existing comparison/owner relationship to measure which acquired creators bring visitors, without introducing referral rewards or a referral-code programme. Untagged manual shares will remain partly unattributed.

Preserve opaque account identifiers for anonymous-to-verified continuity. Test email links opening outside Facebook’s or Instagram’s browser and the existing code-entry alternative. Cross-device attribution needs an explicit implementation check; it must not be inferred from the current browser-only sign-in event.

Keep participant photos, free text, voting answers, demographic answers, and sign-in tokens out of analytics. Define any permitted Meta matching identifiers and the required tracking notice/choices before enabling them. Record promotional-email preferences separately from account verification and the existing completion-email preference.

Compare results using the same reporting currency and clearly defined time windows. For our pilot, report signup within 24 hours of the ad visit, then publication and sharing within seven days. Also inspect the slower conversions. Record Meta’s selected attribution window and separate click-attributed from view-attributed results when reviewing performance. Meta and PostHog totals will not match exactly because their attribution, identity, consent, and blocking behaviour differ.

### Launch acceptance check

Walk through one tagged journey on a real phone inside both Facebook and Instagram: exact change loads → five guest votes → email verification → profile after eight votes → ten-vote unlock → upload → publication → share link opened in another browser.

Verify the expected events in PostHog and Meta Test Events, check deduplication, and reconcile the saved outcomes with the app. Include returning login, refresh/retry, rejected/failed upload, blocked tracking, and an email link opening in a different browser. Failed actions must not count as successful conversions. Keep test traffic separate from campaign reporting. Tracking must never prevent voting or uploading.

## 3 Make four ads from a few strong pairs

Start by reviewing the twelve adventurous pairs and selecting two or three with a difference that is immediately visible on a phone. Include a less dramatic comparison from the available material as a useful control. Confirm that each selected pair has a working, votable direct link and can be used in paid advertising.

| Ad | First concept | What it helps us learn |
| --- | --- | --- |
| Bold static | Side-by-side photos. “Go for it. Or absolutely not?” Supporting line: “One change. Give your opinion.” | Whether a striking change earns clicks that turn into voting. |
| Quieter static | A less dramatic change, with the same layout and invitation. | Whether spectacle matters more than a relatable decision. Different people/pairs make this a directional comparison. |
| Short reveal video | Show the original, reveal the proposed change, then hold both together. “Good change? You tell us.” | Whether motion makes the invitation clearer and more compelling. |
| Product demonstration | Show the pair, one actual voting interaction, the reaction/results, and Next change. “Got an opinion? There’s another one.” | Whether showing the activity attracts people who keep participating. |

The ads sell the pleasure of having an opinion. The destination is always the exact change shown, with the site’s five-response voting system. Keep the photo labels accurate, especially when the second image is a proposed edit. A demonstration must not present illustrative counts or reactions as real audience evidence.

For video, start with approximately **8–15 seconds**, make the proposition understandable in the first two seconds, and ensure it still makes sense muted. Produce vertical 9:16 versions for Reels/Stories and feed-friendly variants; use readable captions and audio licensed for advertising. Keep the pair and essential wording clear of interface overlays. Meta’s current [Reels guidance](https://secure.facebook.com/business/learn/video/reels-best-practices?locale=en_GB) emphasizes vertical framing, audio, and safe zones.

Use Claude Code on this Mac to prepare repeatable compositions and exports. Use Hooli’s existing FFmpeg tools for rendering when useful, after checking that environment. Simple reveals, cuts, captions, and a real product capture are enough for the first round. Blender or more elaborate generated video should serve a selected concept. Review automatic Meta creative enhancements so they do not alter the comparison or invalidate the intended test.

## 4 Run one small campaign and learn in stages

The proposed starting audience is **U.S. women aged 18 and over**, broad within that group. This follows Lance’s audience hypothesis; it does not establish that women are the best customers. The likely participant enjoys quick visual decisions, makeover/style content, and sharing opinions. The likely creator is considering a change and wants reactions. The first campaign should tell us how often one becomes the other.

Start without stacked interest filters or separate age-band ad sets. Verify whether the selected audience fields are actual limits or expansion suggestions in the account’s current interface, then inspect delivered demographics. A later all-adults test can challenge the women-first hypothesis.

Use one prospecting campaign and one audience group for the initial creative screening. Include Facebook and Instagram feeds, Stories, and Reels where the assets fit. Keep other Meta surfaces out of this first platform-specific pilot. Let delivery vary among those eligible placements and use the breakdown to learn; this does not provide a randomized Facebook-versus-Instagram result.

Choose **Leads → Website**, with the verified-registration conversion event if it is available in the account. This is an internal campaign setting: the ad still opens the change, and email stays after voting. Confirm event eligibility in Ads Manager before finalizing. Meta supports website destinations for [lead campaigns](https://en-gb.facebook.com/business/ads/ad-objectives/lead-generation/lead-ads-with-forms), and explains that delivery follows the [selected objective](https://business-auth.facebook.com/business/ads/ad-objectives).

If conversion delivery is not ready, an explicitly bounded Traffic/landing-page-view check can use up to C$50 of the first-stage allocation to test the click-to-vote experience. Its cheap visits are not evidence of cheap signups. The main campaign should learn from a meaningful completed action; the presence of a learning warning alone is not a reason to change objectives repeatedly.

Meta’s [Performance 5 guidance](https://secure.facebook.com/business/ads/performance-marketing) supports a simpler account structure, varied creative, better conversion data, and deliberate measurement. For this budget, that translates to a few meaningfully different ads and limited campaign changes.

| Stage | Proposed media ceiling | Purpose |
| --- | ---: | --- |
| Initial screening, about four days | C$240 | Run the four ads. Check technical health early, then compare meaningful participation and verified accounts. |
| Focused follow-up, about four days | C$160 | Run one two-version test based on what the first stage reveals, or hold the money if the funnel needs repair. |
| Total | C$400 | Keep the total billed amount, including applicable taxes, within C$500. |

Use finite start/end dates, lifetime budgets, and an account spending limit. Daily budgets are averages rather than strict per-day ceilings; Meta describes that behaviour in its [budget guidance](https://en-gb.facebook.com/business/ads/pricing). Check tax treatment when billing is configured.

The first stage is **creative screening**. Meta will distribute money unevenly; an ad receiving almost no delivery is untested, not a loser. For the follow-up, use Meta’s A/B tool to hold audience, copy, destination, schedule, and eligible placements constant while changing one thing—for example, the same pair as a static image versus a short reveal video. Its randomized split differs from simply putting two ads in an ad set. [Meta’s A/B testing explanation](https://business.secure.facebook.com/business/measurement/ab-testing).

C$160 may not produce enough completed registrations for a confident result. Inspect the tool’s budget/sample estimate before starting. If volume is too low, continue gathering directional evidence or save the remainder. Do not spend beyond the envelope to force a winner.

## 5 Judge the campaign through the full path

The working scorecard should show, for each ad:

**Spend → outbound clicks → loaded changes → unique first voters → fifth-vote visitors → new verified accounts → first-time creators → creators sharing → visitors arriving from shares.**

Show cost per first voter and cost per new verified account early. As the cohort matures, add cost per first-time creator and the percentage of creators who share. Count people reaching milestones, not every vote as a different participant. Show the numerator and denominator beside rates; small samples should remain visible.

Use the failure point to decide the next action:

- Clicks without loaded pages: inspect the URL, load speed, and in-app browser.
- Loaded pages without votes: inspect ad-to-page consistency and the voting experience.
- Several votes without verified email: inspect the prompt and email completion journey.
- Verified accounts without uploads: inspect ten-vote completion, creator invitation, and the upload flow.
- Published changes without sharing or incoming friends: inspect whether the sharing invitation and link experience work.

Review technical problems immediately. Make creative decisions at a planned checkpoint, not after every few clicks. If the first C$100 generates traffic but no meaningful participation, diagnose before releasing the rest. No universal click-through-rate benchmark can establish that this particular product is working.

For follow-up email, define a small sequence around actual progress: return to voting, post a first change once unlocked, and invite friends after publication. Reuse the existing completion emails where appropriate. Define promotional consent/preferences and unsubscribe behaviour before sending a new sequence.

## 6 Work through tomorrow in this order

1. **Account inventory with Lance.** Confirm his personal Facebook login and ownership, check for existing OneChange assets, and identify the brand contact/recovery email. Resolve login, verification, or billing prompts with him as they arise.
2. **Create and connect the brand assets.** Facebook Page, Instagram Business account, portfolio, ad account, and measurement dataset. Check the profiles and account ownership together.
3. **Implement and validate tracking.** Repair the active uploader events, add acquisition identifiers and new-account measurement, connect Meta, and update the existing PostHog dashboard with the direct-entry and creator/sharing funnels. Use the complete acceptance journey above before paid launch.
4. **Choose the pairs and produce four reviewable ads.** Confirm exact links, mobile framing, and the three starter profile posts. Check the actual ads and destinations against Meta’s current standards without assuming that appearance voting is a treatment advertisement.
5. **Prepare the capped campaign.** Show Lance the ads, destinations, audience, conversion goal, dates, and exact budget together for launch approval. Account verification or event readiness may move launch beyond the first setup session.

The first session should leave us with a connected setup, a concrete tracking checklist or verified implementation, and ads we can inspect. The campaign begins when that preparation is complete and the spend is approved.

## Evidence for the tracking work

The repository inspection used the current [product specification](../SPEC.md), [analytics guide](../ANALYTICS.md), [analytics sanitizer](../src/analyticsPolicy.ts), [identity and event wrapper](../src/analytics.ts), [active uploader](../src/create/CreateChange.tsx), [application routing](../src/App.tsx), [sharing component](../src/SharePanel.tsx), and [database-backed admin counts](../worker/adminAnalytics.ts). These establish source behaviour; a production phone walkthrough remains part of implementation acceptance.

The live [OneChange launch dashboard](https://us.posthog.com/project/772698/dashboard/2422874), checked 7 December, contains the homepage-entry funnel and an upload funnel dependent on the older uploader’s events. A read-only production query for 29 November–6 December, with test traffic excluded, returned 301 page views, 134 saved-opinion events, one upload-step event, and zero publication events. These are diagnostic event totals, not unique participants or proof that no changes were published. The missing capture calls in the active uploader are the reason to repair and verify that path.

Meta sources were checked on 7 December 2026. Some detailed Help Center pages require login; the exact account options and eligibility will be checked during setup. The cited public Meta courses and product guidance support the account structure, measurement approach, creative formats, and testing method. Audience choice, creative concepts, and budget allocation above are recommendations for OneChange, not established performance results.
