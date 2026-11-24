> ARCHIVED — superseded by ../../SPEC.md on 24 November 2026. Historical discussion and proposals only; do not use this file as current implementation instructions.

# One Change — product and prototype specification

Version 1.5 · 24 November 2026 · Draft for Lance's review

“One Change” is a working title. This document is the product source of truth. Lance has selected Wanderlight as the working visual direction, with Airwave’s main-page text positioning and light voting controls. DESIGN.md translates that decision into layout rules. Generated images are references; written requirements and later browser review govern corrections. Lance has now authorized the local comparison/voting build, scaffolding, dependencies, a Cloudflare-compatible database, and the subsequent creator upload-to-sharing slice. Deployment and external resources remain outside this authorization.

## Product copy

24 November: Lance wants clear, concise, conversational copy with a little fun. Avoid “perspective,” vague “what-if” language, and clever phrases that hide an action. Buttons name what happens next: vote, share, add a question, preview, or post. Keep instructions and errors direct; put light personality in headlines and short acknowledgements. Preserve the five chosen response labels. Explain private results in everyday language, including who sees them and why small groups stay hidden.

## Current implementation scope (24 November 2026)

This section supersedes older prototype-stage simulation and visible-label instructions below. The first authorized slice is the responsive comparison/voting experience: three fixed fictional comparisons, five ratings, email link/code entry, three profile answers, explicit first-vote confirmation, saved votes, results, vote editing, varied acknowledgements, Next/Skip, exact comparison URLs, sharing, and reporting. The subsequent creator slice is now authorized and implemented: Vote/Create/Your comparisons navigation; upload two photos; shared frame selection and independent drag/zoom/reset controls; public name, declared change, and editable question; prompt/ideas; desktop/phone preview; persistent publication at a unique URL; private history/results/sharing; and explicit atomic replacement of the one live free comparison. Premium, built-in generation, guarantee operations, and referral workflows remain outside this local slice.

Current framing defaults are **Portrait (3:4)** and **Square (1:1)**, with portrait selected initially. Accept source photos in any orientation and retain both files. Save one shared ratio and each photo's normalized x/y/zoom plus source dimensions. Apply that same crop everywhere, rather than changing it at a mobile breakpoint. The legacy fictional diptychs retain their existing display behavior. On 23 November Lance asked for a recommendation after reviewing Tina's 3:4 portraits; the recommendation is to hold landscape display until a mobile presentation is agreed. This is a working recommendation, not a final ban on landscape.

The local creator uses the proposed free publication defaults below: one live, four per UTC calendar month, maximum three per rolling 24 hours. Replacements count; failed publication does not. These limits are changeable defaults rather than newly agreed final pricing. Paid multi-live plans remain a later slice. The current replacement UI therefore offers explicit replacement or keeping the current comparison, without a nonfunctional Premium checkout.

Uploaded comparison records live in D1; source photos live in local R2. No external bucket, generation, payment, or email service is provisioned. Publishing requires email authentication and photo/public-sharing confirmation; the three profile questions continue to gate voting only. Owners can view zero-vote results without rating themselves. Local Repeat voting lets Lance preview interactions even on an owned comparison, without calling the vote API or changing stored counts; ordinary saved self-votes remain excluded. Retired comparisons remain in private history at their final counts, but public links and public image routes become unavailable. A database transaction retires the old comparison only if saving the replacement succeeds. Exact-repeat requests return the already saved comparison.

Both photo areas support dragging in one file from the desktop as well as Choose photo. Show a highlighted drop target, accept replacement drops, and prevent the browser from opening files when a drop misses a target. Apply the same validation to both entry methods. Display each zoom slider’s live percentage (100–300%, in 1% increments) so the two can be matched precisely; Reset returns to 100%. This slice accepts JPG/PNG/WebP, 8 MiB per photo; client decoding rejects unreadable files, dimensions over 10,000 pixels per axis or 25 megapixels. The server checks bounded upload size, MIME/signatures, string/crop fields, ownership, publication caps, and consent. Public launch still requires server-side media decoding/sanitization, metadata handling, and moderation. Source-image delivery currently remains local-only.

Use React/TypeScript with a Cloudflare Worker and D1 (SQLite), not Postgres. Wanderlust's production architecture confirms Workers/D1 and Better Auth are the relevant patterns. Use a separate local database, fixtures, fonts, and development secret; do not reuse Wanderlust resources or data. Better Auth sessions, profiles, and votes persist in local D1. Local email messages are read through a loopback-only inbox; no email provider is provisioned. Public deployment still requires a later request.

On 24 November, Lance authorized gentle UI encouragement after repeated skipping. After five consecutive explicit Skip actions in the current app visit, show an inline card above the response controls on the next unrated comparison: “Got a take on this one? Your honest opinion could help [name] decide.” No modal, countdown, forced opinion, or hidden Skip. A close control suppresses the reminder for the rest of that no-vote run; a successful vote resets both the count and dismissal. Next, reports, and navigation neither increment the counter nor force a response. Local Repeat voting resets the reminder without storing a vote. State stays in memory and restarts on a full reload; no analytics or new data model is introduced.

On 24 November, Lance authorized the overnight results/sharing/account slice and a modal design pass. The local implementation now includes:

- A dedicated creator results page at `/your-comparisons/<id>`, including retired comparisons, with equal photo frames, the full five-response distribution, counts, and an explicit zero/small/mixed/tied/majority summary. Overall results never depend on a demographic selection. Public results use `/c/<id>?view=results`; ordinary comparison links remain vote-first for a new viewer. Back/Forward and sign-in preserve the requested view.
- Creator-only Gender, Age, and Country views, one field at a time. The working minimum is 10 responses in every populated group of a field. If any group is below 10, withhold the entire field's groups, labels, and counts so the public total cannot reveal a small group through subtraction. Undisclosed and missing profiles stay distinct where recorded. Bundled fixture baselines are unassigned, never invented demographic votes. These are self-reported grouped summaries, not a claim of representativeness or perfect anonymity.
- Two local PNG share cards: an opinion request without totals and a result snapshot with all five responses, counts, and capture time. Both use the saved image pair; uploaded photos use their approved ratio, crop, and zoom. Cards fetch saved totals, never local Repeat voting previews. Copy link, PNG download, and the browser's native share capability are offered; a cancelled native share does not count as anything. Native sharing includes the URL and adds the file when supported. The public URL always identifies the exact comparison; the results query changes presentation only. Actual external social crawler previews remain connected-pilot work.
- Account email changes using the existing passwordless service: verify the current mailbox with a short-lived code, then the new mailbox. The stable account ID, profile, votes, uploads, history, and allowances remain unchanged. Reject an address already attached to an account. Support resend/cooldown, invalid or expired codes, correction/restart, and success. An atomic database guard binds the pending change to the account and both addresses; completing it invalidates pending email changes and old/new-mailbox sign-in credentials and writes a notice to the former inbox. Local mail remains the transport. The full change must be restarted if its recent verification expires; inaccessible-mailbox recovery is not introduced in this slice.
- Modal styling follows the voting page: soft blue/violet/coral surfaces, tilted icon tiles, clear headings, tactile buttons, and a brief reduced-motion-aware entrance. Sign-in, profile, vote confirmation, sharing, reporting, account, and email-change panels use the same language. A selected vote keeps its own response colour. Native dialog focus containment, Escape/close, background scroll locking, and focus return remain available; changing modal purpose focuses its heading. Browser-native reload/leave warnings remain browser controls.

The UI must look like the product itself. There are no sample/design/temporary indicators or implementation caveats. README.md records generated portrait provenance, seeded result distributions, local mail transport, and what remains outside this build. Existing downstream prototype acceptance items apply when those flows are implemented, not as permission to expand this slice.

## 1. Product premise

A person shows a real photo of themselves beside an AI-edited version with one appearance change. Other people rate the modified image relative to the original using five responses: much worse, worse, no preference, better, or much better. The original is the reference; the edit is always the subject of the rating. A link takes someone straight to that exact comparison, and the experience invites them to judge another, share, or try a change themselves.

The person and the human reactions are the product. AI can help make the alternate image and support operations; it does not supply votes, decide whether someone looks better, or manufacture social proof.

The experience can be useful advice or playful exploration. A creator does not need to promise they will actually make the change. Initial examples are a haircut, different glasses, and removing a beard.

The central question is whether this produces an enjoyable repeat activity for people who have no comparison of their own awaiting results. Attractive mockups and creators checking their own scores do not answer that question.

## 2. Decisions and their status

### Agreed with Lance

- Responsive website for desktop and phone browsers. Opening a shared comparison must not require an app installation.
- Working visual direction: Wanderlight colours and Jakarta type, with a small generic tagline and a much larger comparison-specific headline. Keep the photos equal-sized with visible frames and just Original/AI edit labels. Use larger text and playful, softly coloured red-to-yellow-to-green voting controls with reaction icons. See DESIGN.md; Lance's latest feedback supersedes the initial neutral controls.
- Visual, human participation: compare a person with their own alternate appearance; humans cast the votes.
- One real original, one clearly identified AI edit, and a declared appearance change.
- Always rate the modified image relative to the original. Selected labels, from negative to positive: **Undo. Immediately. → Not quite → Toss-up → I’m into it → That’s the one!** They retain the same five underlying meanings and numeric values (-2 through +2): Much worse, Worse, No preference, Better, Much better. Use the selected wording consistently on buttons, results, and confirmation. All five buttons have equal size and single-line labels.
- Encourage voting after five consecutive skips using a gentle, dismissible inline reminder in the current visual style. There is no hard skip limit. Reset after a successful vote, including No preference/Toss-up; reporting and ordinary navigation do not count as skips. Keep all five opinions equally available and do not frame skipping as wrongdoing.
- Browsing is open. Before their first vote, a person answers three quick questions so creators can understand who their feedback comes from. Gender is one question; the other two remain recommendations for Lance to consider.
- Every voter must sign in by email magic link or email code. The same account carries their profile and vote history across devices. Include Change email in the sign-in flow, following the Wanderlust experience.
- Every successfully recorded vote receives a fast, varied, playful acknowledgement; it need not literally say “thank you.”
- Optional subtle, pleasant sound effects, controlled by an on/off toggle. Sound starts off and the browser remembers the user's choice. Keep cues short and quiet, with no background music or hover sounds.
- A stable comparison ID in the URL. Recipients see the same images and question, then can move through more comparisons.
- Support sharing a particular comparison and the website itself. Participation, retention, and sharing govern the mechanics and design.
- Let people bring images made elsewhere. Built-in image generation is a premium service from the first real launch, optional for the person using the app.
- Supply a copyable ChatGPT editing prompt with the requested change left blank, plus ideas for possible changes.
- A generated image is previewed before the creator approves publication. Opening, voting on, or sharing a saved comparison never generates another image.
- Both creation routes need a bounded image-framing canvas where the creator can move the photo to choose its visible composition before publication. Consider a taller format for images beyond headshots; exact frame formats remain proposed.
- Selected post-vote motion: a springy edited-photo card with travelling border colour matching the chosen response, followed by playful animated percentage bars. Keep the five-step opinion scale. A local Repeat voting toggle lets Lance replay the interactions without saving ratings or changing database totals.
- Limit submissions, including paid submissions. Free users have one live comparison at a time. On attempting another, offer Premium to keep multiple comparisons live, or an explicit replacement that retires the existing one at its final vote count. A monthly Premium allowance of five or ten new comparisons is being considered; the proposed starting package appears below.
- Guarantee 100 human votes within 24 hours for each accepted eligible comparison. Lance intends to recruit a voting group and contribute his own genuine votes to support delivery. That capacity has not yet been established or measured.
- Explore a reward for sharing that leads to genuine participation. The reward and qualification rules are not yet selected.
- Provide ways to skip and flag unsuitable or misleading content. State the rules about explicit content and fake originals, with removal or account consequences for confirmed violations.
- Use a dedicated canonical local project. GitHub and Cloudflare are the preferred eventual code-hosting and deployment pattern, following the useful parts of Wanderlust's setup.
- Local comparison/voting and creator upload-to-sharing builds now authorized, without sample/design/temporary labels or implementation caveats in the interface. Add Create and Your comparisons to navigation and keep the copy playful within the current design.

### Proposed defaults for the prototype

These make the prototype concrete without representing final product decisions: simulated email sign-in and account/profile persistence; results normally shown after a vote; a consistently ordered five-response scale with equal access to each choice; one counted vote per account and comparison; no comments; the selected combined visual direction; fictional sample comparisons and seeded counts, with provenance in project documentation only; simulated premium generation, subscription, quota, and guarantee states; an adult-only small public pilot with human pre-review. Proposed profile questions, limits, thank-you treatments, and referral rules appear below; pilot eligibility still requires Lance's decision.

### Still open

Final name and detailed visual refinements, image-frame proportions and detailed motion refinements; final three profile questions and response options, profile privacy and subgroup reporting thresholds; launch eligibility and allowed transformation categories; account recovery and email-change details; vote integrity controls; Premium price and five-versus-ten monthly allowance, final free cadence and concurrent/rate limits; guarantee admission capacity, operating process, and missed-deadline remedy; referral reward amount and qualification rules; moderation operations and thresholds; whether or when voting closes; image provider, generation prices, credits and retry rules; photo retention and deletion terms; production framework and deployment details. Section 12 separates choices needed for the prototype from later decisions.

## 3. Three reasons to participate

| Person | Immediate value | Possible reason to return | What remains unproven |
| --- | --- | --- | --- |
| Voter / spectator | Make a quick visual judgment and discover how other voters responded | New people and changes are enjoyable to judge | Whether this is interesting on another day |
| Creator | Get reactions to a specific possible change | See new responses or try a different change | Whether use extends beyond one decision |
| Recipient / sharer | Help someone decide, compare opinions, or invite a friend into something enjoyable | Continue from the shared item into the wider experience | Whether a compelling item introduces a compelling destination |

No invitation quota, paid vote advantage, required sharing to unlock results, or fabricated urgency is part of the prototype. The experience and feedback are the core rewards; an optional, capped referral benefit is now being explored in section 11. The guarantee applies without requiring a creator to recruit their own voters. These are design hypotheses, not claims of demand or virality.

## 4. The comparison and its link

Proposed route: `/c/<opaque-id>`. Each ID identifies one original image, one edited image, one declared change, one question, and one vote pool.

- Loading or refreshing the URL opens that comparison directly, with enough context to understand it without visiting the homepage.
- Shared-link entry never silently substitutes the current feed item.
- After publication, changing either image, its approved framing/crop, the declared change, or the voting question creates a new comparison with a new ID and vote pool. No inheriting old votes for a different question or visual presentation. Responsive scaling alone does not create a new comparison.
- An ID is never reassigned. Removal makes it unavailable; a stable URL does not promise that the images remain public forever.
- An unavailable page explains briefly and offers another comparison. It does not expose removed images or imply that the replacement is the original link target.
- “Next” opens a different comparison with its own URL. Browser Back should return to the prior item and its local vote/result state.
- The public URL confers viewing access, never editing, deleting, or creator ownership.

The first prototype can demonstrate routes and simulated accounts for fixed sample comparisons. Browser-local state and drafts do not become shared global data or real authentication. A connected pilot must verify that a recipient on another browser/device sees the published comparison and shared totals, and that signing into the same account restores that account's vote and profile.

## 5. Core journeys

### A. Receive, vote, and continue

1. A recipient opens a comparison link and immediately sees both images, clearly labelled “Original” and “AI edit,” with the declared change, such as “Shorter hair.” Browsing and skipping remain open.
2. Ask “Compared with the original, how does the change look?” The selected order is **Undo. Immediately. → Not quite → Toss-up → I’m into it → That’s the one!**, consistently left-to-right or top-to-bottom. The stored five-point scale is unchanged. Use a clearly labelled response group; it can be a segmented control, selectable rows, or another accessible treatment, rather than five conventional buttons. No option is preselected. Do not make the person choose an image or rate the original separately.
3. When a person tries to vote while signed out, require email sign-in. Once verified, ask the three questions only if that account has not completed them. Preserve the comparison and intended response through these steps where available, then ask the person to confirm it once. Opening a link, signing in, or answering questions must never cast a vote automatically. Abandoning either step returns to browsing without a vote.
4. “Toss-up” (the No preference rating) records a deliberate neutral response: neither version is preferred. “Skip” records no vote and moves on. Someone who cannot assess the pair can skip rather than invent a neutral opinion. “Report” is separate from both.
5. Once the vote is successfully recorded, show a brief playful acknowledgement alongside the selected response, five-category distribution, and count. Next, sharing, and creation remain immediately available; the acknowledgement must not impose an extra wait or page.
6. Remember the profile and vote history against the stable account, across devices. A repeat visit recognises an existing vote; changing the rating replaces it rather than adding another. Another device, a new session, or a changed email does not create another vote or reset allowances.

Do not block loading or browsing comparisons with marketing copy, email sign-in, or the profile questions. The homepage also starts with a comparison. Verification is required for voting; the three-question profile is completed once per account, not once per device or comparison. Email verification is separate from the three demographic questions. Measure both steps' completion and abandonment without silently removing either requirement.

Results need explicit states: no votes, a small sample, mixed/neutral responses, equal positive/negative totals, already voted, and a failed save. Keep all five responses visible rather than forcing a binary winner. If summarising, combine Better + Much better as positive, keep No preference separate, and combine Worse + Much worse as negative; use all valid votes as the denominator. Illustrative fixture: 20 Much better, 40 Better, 25 No preference, 10 Worse, and 5 Much worse = 60% positive, 25% neutral, 15% negative, from 100 votes. Do not silently discard neutral votes or convert the distribution into a personal attractiveness score.

Public results and guarantee progress use the same accepted eligible ratings, including No preference, and exclude skips, reports, unresolved suspicious votes, and self votes. Creators can view their own results without voting; their own opinion contributes to neither tally nor guarantee. Show percentages with counts. Say “votes,” not “verified people,” unless identity is actually established. Do not claim a vote has saved until it has.

### A1. Three quick questions before the first vote

Proposed intro: “Three quick questions, then you're in. Help people understand who their feedback comes from.” Explain that creators receive grouped summaries, not individual voter answers. Present all three on one compact step with quick choices and no free-text biography. Each question offers “Prefer not to say,” which counts as an answer; completing the step is required, disclosure of every demographic is not.

Recommended starting questions for Lance's consideration:

| Question | Proposed answers | Why it may help |
| --- | --- | --- |
| How do you describe your gender? | Man; Woman; Non-binary; Another identity; Prefer not to say | Shows differences in feedback across self-described gender groups. “Non-binary” is the suggested label for the category Lance described. |
| What is your age range? | Under 18; 18–24; 25–34; 35–44; 45–54; 55–64; 65+; Prefer not to say | Broad life-stage context without a birth date. Launch age eligibility remains a separate decision; this answer is not proof of age. |
| Where do you live? | A selectable country/region; Prefer not to say | Gives broad geographic context without requesting a city or precise location. Use selection/search, not automatic geolocation. |

Alternatives for one of the latter two slots: **style preference** (Understated / Classic / Trend-led / Bold / A mix / Prefer not to say); **interest in fashion and personal style** (Not much / Some / A lot / Prefer not to say); or **experience with styling** (Personal interest / Professional experience / Neither / Prefer not to say). Style preference may be more directly useful than geography for this product, but people may interpret those labels differently. These are alternatives, not extra onboarding questions. Do not add a fourth question or present expertise as verified.

Answers are self-reported, editable, and attached to the signed-in account so they follow the voter across devices. Do not infer gender, age, or residence from a photograph or a model. Neither a completed profile nor a verified email proves one unique human. Clearing or revising a profile must not reset voting eligibility. Decide retention, correction, and deletion handling before collecting real responses.

Creator results can offer aggregate breakdowns by one profile field at a time, showing each group's five-response distribution and sample size. No individual response histories or cross-filters such as gender × age × country in the first version. Proposed starting display threshold: at least 10 eligible responses in a reported group; otherwise say “Not enough responses.” Avoid revealing suppressed small groups through subtraction from other displayed cells. This is a display safeguard, not a promise of anonymity or statistical reliability. Show undisclosed/unknown answers honestly rather than assigning them to another group.

The overall guarantee is 100 votes, not 100 votes per demographic or a balanced demographic sample. Overall votes remain equally weighted. Public comparison/share views show overall results; the detailed grouped view is for the creator in the proposed design. No demographic filtering changes who counts toward the guarantee, and no extra payment requirement for this view has been decided.

### A2. A quick acknowledgement after every vote

Use a small local library of short messages and matching visual treatments. Rotate them without immediate repeats. No model call, generated image, new network dependency, modal, or full-screen interstitial is needed for each thank-you.

Starting copy pool: “Vote landed.” · “Your take is in.” · “Opinion delivered.” · “Added to the mix.” · “Good looking out.” · “You weighed in.” · “Cheers!” · “That's helpful.” · “Thanks for helping out.” · “Filed under: helpful.” · “Thanks for weighing in.”

Lance wants a more playful sense of movement than the initial small acknowledgement. The rating remains exactly five discrete choices on a graded colour scale, not a continuous numeric slider or a choice of photo. Lance selected the following motion direction for the local app on 23 November 2026.

**Selected: let the vote land on the edit frame.** After a successful save, the edited-photo card makes a small springy pop while a short pulse travels around its border in the selected response colour. Once the border finishes its circuit, fade in a light translucent wash in the selected response colour over exactly the visible AI-edit image area, clipped inside its rounded frame. Keep it subtle enough to see the person and changed feature. Working opacity is 35%, increased from 20% at Lance's request for a more visible colour wash. The original remains untouched. Clear the wash when choosing a different comparison or entering Change vote; a repeat-voting selection restarts the border-then-wash sequence in its new colour. Returning to saved results shows the wash without replaying the motion. Reduced motion shows the static wash immediately. The selected response remains clear in the results. Stronger opinions can have slightly more movement: Much worse and Much better use equal intensity, as do Worse and Better; No preference gets an equally intentional centred pulse. Keep all feedback equally rewarding, with no correct-answer celebration.

Results use rounded colour-matched bars, reaction faces, prominent percentages, individual counts, and a clear marker for the voter's choice. Remove the redundant “You said…” line under the acknowledgement. Give the total a prominent numeric vote-count badge; label it votes, not people, and show the actual total without embellishment. Bars fill with a short stagger while the numeric labels show the actual final values. Keep zero bars empty and all five rows in their fixed order. The earlier tilt and flying-chip alternatives are not selected.

Working timing: roughly 580–650 ms for the frame reaction and about one second for acknowledgement text; results and Next are immediately usable. Keep the face, changed feature, and original visible. Animate the frame/card, not facial features: no beautifying filter, blur, greyed-out original, face distortion, or destructive-looking negative-vote effect. The original stays a reference, never an opposing winner. Animation is temporary presentation only and must not alter stored photos or share previews. Respect reduced motion with static border/response feedback. No required sound, flashing, or lengthy confetti.

Trigger this only after a successful save. Pending or failed votes need honest status and retry, not a false celebration. A deliberate vote change gets a brief “Vote updated” variant without adding to the total. Repeated network retries of the same saved action should not replay a stream of acknowledgements. An ordinary button press may respond immediately, but the saved-vote photo treatment waits for success. Moving to another comparison cancels the old treatment; it must never land on the next person's image.

### A2a. Optional sound

Lance requested subtle, pleasant audio with an on/off toggle. Show **Sound** beside the interaction controls, available to ordinary users as well as local testing. Default to off and remember the preference in this browser. Turning it on gives a brief preview; switching it off stops current audio. Do not play anything merely because the page loads or results reappear.

Use a short, quiet two-note cue after a successful vote, with gentle tonal variation across the five responses and equal loudness for each. Repeat voting plays the same cue for its local preview. Next/Skip gets a softer single tap. No incorrect-answer buzzers, music loops, hover noises, or separate sounds for every results bar. Current local cues are generated in the browser; they require no files, model calls, or network requests. Keep vote cues around 200 ms and navigation cues under 100 ms. Sound supplements the visual feedback; audio restrictions or unavailable audio must never block voting. Muting while a save is pending prevents its later success cue.

### A2b. Local Repeat voting control

Lance requested a toggle for repeatedly trying responses without asking for resets. Show **Repeat voting** on loopback-hosted local builds and start enabled; remember its on/off setting in this browser. Keep all five controls available alongside the result after each click. Replay the card, border, acknowledgement, and result-bar feedback each time, while retaining the normal sign-in/profile gate and the other interactions.

Repeat responses are in-memory previews only: they do not call the vote-saving endpoint, replace a saved database vote, or accumulate extra votes. Calculate the displayed distribution as one current preview response replacing this account's existing response, if any. Clicking another response replaces that preview. Reloading, navigating away, or turning the toggle off clears it; turning it off restores the genuine saved state and normal voting behaviour. This is a requested local testing control, not a public voting mode.

### A3. Email sign-in and cross-device continuity

Use the Wanderlust-style passwordless pattern: enter an email, choose **Email me a sign-in link** or **Use an email code**, then verify. Include **Send again**, resend cooldown, **Change email**, invalid/expired/used-code feedback, and a clear return to the interrupted comparison. A six-digit code is the proposed starting format. No password or extra mandatory name question is required by this spec.

Both methods sign into the same account for the same verified email. Persist the demographic profile, votes, creator ownership, allowances, and Premium entitlement against an internal account identity rather than the email string or a browser cookie. Enforce one counted rating per account/comparison on the server, including simultaneous attempts from two devices. Editing a vote does not increase that account's count of comparisons voted on. Email verification makes cross-device continuity possible; it does not eliminate people operating multiple email accounts.

A magic link signs into the device/browser where it is opened. Clicking the link completes sign-in and returns directly to the intended comparison. Do not insert an additional sign-in confirmation page or Continue button. This is Lance's requested correction to the initial local build. The code option lets someone read email elsewhere and enter the code in the original browser. Do not imply that opening a link on a phone automatically signs in an unrelated laptop. Return to the correct comparison on the device that completes authentication; preserve a pending response where available and otherwise ask for it again. Restrict return destinations to this website. Use expiring, single-use credentials and limit resend/guess attempts. Exact session duration and expiry settings are implementation choices; stay signed in during normal browsing rather than requesting email for every vote.

**Change email during sign-in** corrects the destination address and restarts verification for it without losing the comparison. It does not rename an existing account. Also support **changing the email on an existing account** as the intended account-management behaviour: require a recently verified session and verification of the new mailbox, retain the same account/history/plan, notify the old address, and reject an address already attached to another account rather than silently merging histories. Do not let old pending sign-in credentials undo a completed change. Recovery when the old mailbox is inaccessible remains an implementation decision.

Local reference inspected on 23 November 2026: Wanderlust's `cloudflare-migration/src/components/EmailSignIn.tsx`, `src/lib/auth.ts`, and `tests/email-auth.test.ts`. These demonstrate link/code sign-in, resend, expiry, and correction of the address during sign-in. A full existing-account email-change flow was not verified in that checkout; that part above is this product's requirement, not a claim about Wanderlust's current live behaviour. Do not copy Wanderlust credentials or its travel-specific onboarding.

### B. Share a comparison or an outcome

Sharing must include the recipient experience, not just a button on the sender's screen.

| Share purpose | Proposed content | Destination |
| --- | --- | --- |
| Ask for an opinion | Both images, clear reference/edit labels, the question, and an invitation to rate the change | The exact comparison; voting requires email sign-in and, for a new account, the three questions |
| Share a result | Both images plus the five-response distribution or honest positive/neutral/negative summary and count, explicitly a snapshot | An explicit results view of the same comparison, with current totals and a clear route to vote/continue |
| Share the website | A concise explanation and a visual example | A playable entry into the comparison feed |

Provide copy-link confirmation and, where supported, the device's share sheet. Cancelling a share is not a completed referral. Include a preview-card design in the visual review, with the images and question legible at small sizes. Actual social-platform preview rendering must be checked in the connected pilot; a local preview does not prove it works externally.

A vote-request share should avoid revealing the totals before the recipient chooses. Proposed result-link form: `/c/<id>?view=results`. It shows current results without forcing a vote; the parameter changes presentation only, never the comparison identity or vote pool. The ordinary URL remains vote-first for a new viewer. A result card necessarily reveals an outcome; record that distinction when evaluating the experience. Result snapshots can age: include their count and capture time, and let the live page show current totals without promising agreement with a cached image.

Prototype copy must distinguish a creator (“Share my comparison”) from a spectator (“Ask someone else”). Do not imply that a spectator owns the photographed person's image.

Friends recruited through sharing and strangers arriving through browsing contribute to the same proposed vote pool. Describe the totals as responses from participants, not an objective or representative public verdict. In a connected test, distinguish entry through a comparison link from entry through browsing where observable; neither route proves whether a voter knows the creator. Separate friend-versus-stranger results are not in scope.

### C. Create using images made elsewhere

1. Choose “Create a comparison” and the “Upload both images” route.
2. Add an original photo and its edited alternative; identify which is which.
3. Describe the single change and optionally add a short caption or context. The fixed rating question stays “Compared with the original, how does the change look?”; a creator caption cannot replace it or redefine the five responses.
4. Frame both images using the shared canvas described in C2, then preview the pair at realistic phone and desktop sizes. Check that differences in crop, pose, expression, lighting, or other facial details do not overwhelm the intended change.
5. Confirm that the original is a real photo of the uploader, that they have the right to submit it, and that the comparison will be publicly accessible if published.
6. Check the creator's allowance and available publication capacity, then submit for review/publication. Before consuming a publication allowance or payment, show the applicable limit, guarantee terms, and any wait. Once live, provide its link, exact 24-hour deadline, and a way for the creator to revisit results and withdraw it.

For the eventual creator flow, the recommended caption approach is a short creator-entered or editable template question, such as “Should I try a curly fringe?” It can be formed from the declared change without an AI call. Store the approved display wording with the comparison; do not generate or rewrite it on each view. The current local fixtures already store `description` alongside `change`; their descriptions are authored sample copy. This is a proposed creation-flow detail, not a claim that uploading has been implemented.

The local creator flow now accepts uploaded image pairs and publishes them to local D1/R2; see the current implementation scope above.

### C1. Copyable editing prompt and change ideas

Offer this standard prompt beside the external-editing route, with a working Copy action and a visibly blank change field. Explain: upload your original photo to ChatGPT, paste the prompt, fill in one change, then bring the result back. Copying the prompt does not send the photo anywhere.

```text
Edit the photo I uploaded. Make only this one change to my appearance:

[DESCRIBE ONE CHANGE HERE]

Except for that change, preserve the same person, facial features, skin texture, expression, pose, clothing, background, lighting, camera angle, and framing. Do not smooth my skin, reshape my face or body, or add other improvements. Make the requested change look plausible in the existing photo. Return one edited image, without text, labels, or a side-by-side layout.
```

The blank is intentional: the copied base prompt must not prescribe a haircut or any other specific change. An optional idea selection can supply an editable example, with the person's explicit choice. The same ideas can guide the built-in generator later.

Suggested starting ideas, each used on its own:

| Area | Example changes |
| --- | --- |
| Haircut | Shorter hair; a chin-length bob; bangs/fringe; a buzz cut |
| Hair styling | A side part; curls instead of straight styling; tied back; a slicked-back style |
| Hair colour | A darker shade; copper; blonde; a playful colour while keeping the cut |
| Facial hair | Clean-shaven; shorter beard; stubble; a moustache |
| Glasses | Round frames; rectangular frames; a bolder frame; a different frame colour |
| Accessories | One pair of earrings; a necklace; a hat; a scarf |
| Clothing | Change one shirt colour; try a different jacket; replace one visible top |
| Makeup | One lipstick shade; an eyeliner style; a different eyeshadow colour |

Use ideas as suggestions, not automatic transformations or claims that someone needs improvement. One visible item or styling decision is the unit of change; changing glasses may change the whole frame, but should not also alter the face or hair. If an example is not visible in the original crop, suggest another photo or idea rather than changing the framing to invent a comparison.

After editing, remind the creator to compare both pictures for unintended differences. A standard prompt improves consistency but cannot guarantee it. These starting examples do not settle the broader launch policy on allowed transformations.

### C2. Frame the photos before publication

Both **Upload both images** and **Upload an original and generate the edit** use the same framing step. Show each photo inside a clearly bounded canvas/frame. The creator can drag with a mouse or touch to reposition the image within it. Proposed supporting controls are zoom, Reset, and keyboard-accessible movement/zoom controls. Moving the crop is local presentation work, not a new generation request or charge; it must not overwrite the source photo.

Offer a live view of the pair so the creator can match face/body scale and keep the changed feature visible. Both photos share one frame shape and equal display size, with independent positioning where necessary. Avoid stretching the images or silently enhancing one. Show the actual saved composition at desktop and phone sizes before approval; responsive layouts should scale that composition rather than introduce a different crop.

**Proposed formats:** Close-up (approximately square) and Tall (3:4 portrait) for clothing, accessories, or more of the body. The taller option and exact ratios remain open for visual review. Do not assume every submission is a headshot or let the two sides use mismatched heights. A taller frame may need more scrolling on a phone; preserve a useful comparison rather than shrinking the person to fit everything above the fold.

Keep the uploaded/generated source images and save the chosen shared aspect ratio plus each image's crop/position and zoom with the comparison. Store framing independently of a particular screen's pixel dimensions so previews, the published page, and shared views preserve the intended composition. If a share-card format requires a different layout, fit the approved pair into it rather than cutting off the changed feature. Publication freezes this framing with the image pair; a later change creates a new comparison as specified in section 4.

This defines the future creator flow. It does not add an editor, new generation service, or crop migration to the current fixed-image voting build.

### D. Create with optional image generation

1. Upload an original and choose “Generate one change.”
2. Describe the edit. Show current publication eligibility before purchase so someone knows whether they can submit the result now. Before a real generation request, show its price or credit use and what retrying costs.
3. Generate only on explicit request. Show progress, failure, and retry states.
4. Preview the saved alternative beside the original and use the shared framing canvas in C2. Let the creator accept it, discard it, or explicitly request another generation attempt. Adjusting framing alone must not trigger generation. Never publish an unapproved generation.
5. Continue into the same question, review, publication, and sharing journey as an externally edited image.

The first prototype uses a clearly labelled sample generation result, matched to its sample original and selected example change. This is a walkthrough of the premium offer, choice, preview, and approval experience. It must not imply that a model transformed an arbitrary uploaded photo or obeyed arbitrary free text. Purchase and credit states are simulated; there are no paid model calls, real checkout, or money movements. Whether the real service uses a fixed set of allowed edits or bounded free text remains open.

Paid generation is a launch requirement; its price and whether it uses individual charges or credits remain open. A delivered image and a published comparison are separate entitlements: generation must not silently buy or consume publication capacity. Display the full price when both are needed, including any bundle. A failed request that delivers no image should restore its charge/credit; choosing another edit after a delivered image is a new request with its cost disclosed. Handling unsatisfactory but technically delivered images remains a policy decision before launch. Traffic to a saved image incurs ordinary service costs, but no further image-generation charge.

### E. One free live comparison, Premium, and replacement

Limits protect both the feed and the 100-vote commitment. Buying more must never mean unlimited uploads, guaranteed favourable results, or permission to flood the feed.

Here, a “comparison” means the complete original/edit pair, not one uploaded file. The two images needed for one comparison never count as two Premium slots. A live comparison is publicly available and accepting votes; it still occupies a live slot after reaching 100 votes.

Free users can have **one live comparison at a time**. Premium unlocks multiple live comparisons plus a bounded monthly publication allowance. Proposed starting package for review:

| Limit | Proposed starting rule |
| --- | --- |
| Free live limit | One live comparison, including one that has already reached 100 votes |
| Free monthly allowance | Four new published comparisons per month, with replacement consuming an entry; this replaces the earlier one-per-week proposal so replacement can happen sooner |
| Premium monthly allowance | Ten new published comparisons per month, total rather than ten stacked on top of the free allowance; five per month remains the lower-capacity alternative |
| Premium live limit | Up to five live comparisons; closing one frees a live slot but does not refund a monthly publication |
| Unfulfilled/pending limit | At most two combined pending submissions and live comparisons still below 100 valid votes, within the plan's live/admission rules |
| Publication rate | At most three new published comparisons in any rolling 24 hours; free, paid, or earned entitlements never bypass this or available voting capacity |

Only the free one-live rule and a bounded Premium offer are agreed; these numerical allowances, billing details, and price remain proposals. Four monthly free entries preserve roughly the earlier free budget while permitting early replacement. Ten Premium entries offer more volume as well as concurrency; five would mainly sell concurrency with fewer new guarantee obligations. Five live slots do not mean five new guarantees at once: the separate two-unfulfilled/pending cap still applies. Reaching 100 releases only the unfulfilled-guarantee slot, not the live slot. Show remaining monthly publications, live-slot use, and the reset date clearly. Define the monthly period and upgrade proration before billing; an upgrade raises the applicable cap rather than resetting usage or stacking allowances. Monthly renewal does not erase comparisons or reset votes. Proposed default: no unused-allowance rollover. Unlimited single-entry top-ups are not part of this revision.

Use the same verified email account for creating and voting, with server-side plan and usage counters. Apply the relevant limits before accepting files, submitting for review, publishing, or starting paid generation; a disabled button or browser storage alone is insufficient. Publication caps govern publication. Generation has its own request/spending limits and can be purchased without an available publication slot, provided that limitation is disclosed before purchase; it neither reserves nor bypasses publication capacity. Bound temporary drafts/files as well as published entries. The precise file-size and request limits belong to implementation.

Reserve a pending slot when submitting; consume the publication entitlement once an approved comparison is admitted and published. Repeated clicks or network retries must not publish twice, charge twice, or exceed a cap. Rejection before publication releases the reservation without consuming the publication entitlement. A delivered generation can still have a separate charge.

Deleting a published item, replacing its image, or creating another account must not be a legitimate way to reset the allowance. A replacement comparison is a new entry. Use proportionate checks for account cycling and suspicious bursts; shared networks alone must not cause automatic bans. No system can promise perfect prevention of multiple accounts.

When a hard cap or voting-capacity limit is reached, explain the limit and the next available action. Do not offer a purchase that claims to bypass the limit. Show the free allowance, paid entitlement, and publication availability together so people can understand the cost before committing.

### E1. Attempting a second comparison on Free

Explain the choice before changing the live item: **Keep both with Premium**, **Replace my current comparison**, or **Cancel**. Show the existing comparison, its current vote count, guarantee status, and the new item's publication eligibility. If the free monthly allowance is exhausted, show its reset date and the Premium option rather than pretending replacement is unlimited. Leave the existing item live while the creator waits.

Proposed confirmation copy: “Replace this comparison? It currently has 37 votes. When your new comparison goes live, this one will stop receiving votes. You'll keep its results in your history.” If it has an unfulfilled guarantee, add: “You're choosing to close this comparison before 100 votes, ending its remaining vote guarantee.” The count is illustrative; show the current count and preserve the actual final count at retirement.

Prepare and review the replacement first. Retire the old comparison only when the new one is approved, within the account's allowance, accepted for guarantee capacity, and ready to publish. Do the switch as one operation so a failure leaves the existing comparison intact. No silent removal merely because the user selected a file or declined Premium.

The retired item stops appearing in the feed and accepting votes. Preserve its final results privately for its owner; its old URL becomes a retired/unavailable page without the photos, never a redirect that pretends the new comparison is the old one. The new comparison has its own ID, starts at zero votes, and gets its own 24-hour deadline. No votes transfer. Retirement is not permanent deletion; photo/history retention and a separate deletion action still follow the agreed privacy policy.

Explicit voluntary replacement can end the old item's remaining guarantee. It cannot erase a remedy already owed for a missed deadline or let the platform unilaterally retire slow comparisons. Each new publication consumes its applicable free or monthly allowance even if the creator later retires it.

Premium cancellation/expiry must not abruptly delete history or cancel accepted vote guarantees. Proposed handling: stop new Premium publications at expiry, let the creator select the one comparison to retain on Free, and retire the others after their accepted guarantees are fulfilled or the applicable missed-deadline remedy is honoured. Explain the transition in advance and block new publication while above the resulting limits. Final billing and transition terms remain open before charging.

## 6. Quality, authenticity, and moderation

Preference, quality, and abuse are different signals:

| Action | Meaning | Proposed treatment |
| --- | --- | --- |
| Much worse / Worse / No preference / Better / Much better | A rating of the edit relative to the original | All five count toward results and the guarantee; a negative or neutral rating is not a content-quality penalty |
| Skip | No opinion, no interest, or unclear comparison | Move on; no vote or automatic penalty |
| Report a comparison problem | Several changes, misleading labels, unreadable or unrelated pair | Review the comparison's usefulness and presentation |
| Report prohibited content | Explicit content, impersonation, suspected fake original, spam | Review for restriction/removal and appropriate account action |

A goofy or unpopular edit can still be a valid comparison. Do not convert “I dislike this look” into an abuse report or a generic downvote that suppresses the person.

Proposed upload reminder:

> Real you. One change. Use a real photo of yourself as the original. Clearly label the AI-edited version and describe what changed. Sexually explicit images, AI-generated originals, and deliberately misleading comparisons aren't allowed. Confirmed violations may result in removal, suspension, or a ban.

Flags are allegations, not proof. People and detectors can both miss AI images or accuse genuine images incorrectly. Neither camera capture nor missing provenance establishes authenticity. Do not display a “verified real” badge without a defined, defensible verification process.

For a small connected pilot, the proposed default is human review before publication, followed by reporting and reversible pauses for credible concerns. Review can restore, remove, or request a corrected submission. Duplicate reports and coordinated reporting should not automatically produce a permanent ban. Exact thresholds and operating responsibility remain open.

Reactive reports alone mean somebody sees the offending content first. If launch proceeds without human pre-review, the publication checks must be reconsidered explicitly. An image classifier is an optional future screening aid; no mandatory general-purpose vision-model call per image or per view is specified.

The prototype demonstrates ordinary, poor-comparison, report-confirmation, pending, and unavailable states using safe sample content. It needs no graphic prohibited examples and no moderation dashboard. Real uploads later require file validation, metadata handling, ownership/deletion controls, an accessible report route, and a defined review process.

## 7. Feed and reasons to return

Proposed feed behaviour: show a mix of people and change types; avoid immediately repeating something already voted on or skipped; allow new approved comparisons a chance to receive votes. A large percentage in favour of the edit must not be the only distribution criterion.

For the prototype, use a deliberate fixture order and a clear end-of-set state. Do not loop a handful of examples indefinitely or simulate a busy live community. The first connected pilot needs consented starter comparisons and enough real voters to deliver the guarantee below. The prototype can demonstrate that promise and its states but cannot claim to have delivered real votes.

Creators should be able to revisit a comparison and try another change with a new ID, within their allowance. Spectators should find another interesting comparison without needing to create one. Streaks, daily challenges, leaderboards, social graphs, and recommendations powered by AI are not required for this test. An optional referral reward is described in section 11.

### A. The 100-votes-in-24-hours guarantee

Lance's requested launch promise is **100 votes within 24 hours**. Proposed precise interpretation: at least 100 valid ratings from 100 different people within 24 elapsed hours of approved publication. Any of the five responses, including No preference, counts; a skip does not. No demographic mix is guaranteed. Show the start time and deadline to the creator. Explain before submission that moderation/availability can precede publication; do not hide an indefinite queue behind a promise that appears to start at upload.

Each person may contribute one counted vote per comparison. A changed vote replaces the old one. The creator's own vote, duplicate votes, bots, skips, reports, and fabricated votes do not count toward the guarantee. Lance and recruited participants can each cast a genuine vote once on any eligible comparison they do not own. A small group voting repeatedly on the same item cannot fulfil the promise. This guarantees participation, not a favourable split, expertise, or a representative sample of strangers.

All counted votes require a verified email account and completed three-question profile. The recruited group follows the same rules, with one vote per account/comparison. A changed email, cleared cookie, or new device does not make that account a new voter. Multiple accounts may still belong to one person, so retain proportionate abuse checks and never advertise email verification as proof of unique human identity. Do not count unresolved suspicious votes merely to reach 100. The guarantee's distinct-human standard remains the goal; the prototype does not establish fulfilment.

Capacity governs admission. Before accepting a new guaranteed publication or consuming its payment/credit, ensure capacity remains after existing commitments. During a shortage, hold new admission and show availability before charging for publication; do not abandon accepted items. No free or paid item already admitted loses its guarantee because a higher-paying customer arrived.

Route eligible under-served comparisons to people who have not voted on them, with attention to time remaining and votes still needed. Lance's recruited group can help fill actual gaps, without being instructed which option to choose. A simple operational view should show accepted comparisons, eligible vote counts, deadlines, and shortfalls; no large analytics system is required. Make clear in service information that launch voting can include the founder and recruited participants.

Capacity arithmetic is an obligation, not a forecast: 10 newly accepted comparisons create an obligation to deliver at least 1,000 valid votes in their respective 24-hour windows. In an ideal example, the same 100 eligible people could each judge all 10. Real capacity needs room for absences, skips, and ineligible/self votes. Lance spending two hours helping can contribute to many different comparisons and recruitment, but cannot substitute for 99 other voters on any one comparison. Measure participation before choosing the daily admission ceiling, and retain headroom rather than selling the theoretical maximum.

Proposed missed-deadline remedy: acknowledge the miss and keep the comparison prioritised toward 100. For a Premium publication, restore one consumed publication entitlement, usable into the next billing period when necessary; decide any monetary-refund alternative before charging. Do not imply that one missed comparison automatically refunds an entire monthly plan. A free comparison continues to receive priority; do not automatically create another guaranteed submission as compensation. A separately delivered paid image is not automatically refunded for a publication-service failure. Explain the selected remedy before purchase; it remains a proposal until launch terms are chosen.

Creator withdrawal and confirmed rule violations can end eligibility under disclosed terms. A report alone must not erase the promise. An ordinary platform pause or outage does not silently restart the clock; if an eligible comparison misses its deadline, apply the remedy. Removed invalid votes do not become valid because they helped a deadline. Continue to show honest totals, and do not close voting automatically at 100 unless a later policy says so.

## 8. Visual prototype brief

Working direction selected: Wanderlight with Airwave’s text arrangement and light voting controls. See DESIGN.md for the combined layout and visual rules. Generated-image fidelity is subordinate to those rules and the product requirements. A later browser prototype should test this one direction before expansion to the remaining flows.

The existing haircut, glasses, and beard studies preserve concept history only. They depict fictional adults and invented counts, not real users. Their binary controls and exclusion of on-site generation are superseded. Lance has explicitly requested new visual directions rather than reuse of those styles.

Before selecting a visual direction, review the quality of the example pairs themselves. Include understandable imperfect pairs and a clearly misleading multi-change pair alongside clean examples, so skipping/reporting can be evaluated. With permission, later test ordinary photos and edits actually made through the external creation route; a polished generated mockup is not evidence that real submissions preserve identity and other details. New fixture creation or collection is later work, not part of writing this spec.

Completed initial visual exploration: **12 independent mockups, four core pages in each of three substantially different themes**, based on version 0.3. They predate required email sign-in, per-vote acknowledgements, and the revised Premium/replacement flow; do not treat their omissions as current requirements. Later studies added revised Mint and three new main-page directions. Lance has now selected Wanderlight with Airwave’s text positioning as the working direction; this is the selected visual direction for the subsequently authorized local build.

The four pages are: (1) comparison/discovery with five-response voting aimed at the edit; (2) the three-question first-vote step; (3) results and sharing, including the creator's grouped feedback where appropriate; and (4) create a comparison with external-upload and premium-generation paths. Show the responsive phone treatment alongside the desktop where practical. Use consistent example people and content within each theme so the pages read as one product. Include the vote guarantee and allowances where relevant, not as clutter on every page.

Later authorised interaction work should exercise email link/code sign-in, address correction, existing-account email change, quick acknowledgement variants, Premium/replacement and allowance/capacity limits, generation/payment failures, missed deadlines, and reporting/unavailable states. These supporting states do not expand the completed mockup count. The local comparison/voting slice is now built; creator workflows and deployment remain outside its scope.

Images should remain easy to compare on a narrow screen without hiding a choice below unrelated content. Use equivalent crops and prominence, legible labels, comfortable tap targets, keyboard-operable controls, visible focus, adequate contrast, and meaningful image descriptions. Do not use colour alone to identify a vote or outcome.

Lance explicitly rejects prototype/sample indicators, design labels, temporary labels, caveats, and footnotes in this local interface. Fictional adult portraits and seeded counts are documented in README.md. This local fixture exception does not change the real-original requirement for future participants.

## 9. What the prototype can establish

Complete the following checks before calling the prototype ready for review:

- A fresh viewer understands that the edit is being rated against the original, sees all five ordered responses, and can browse, skip, or report without a tutorial or profile gate.
- Voting requires a verified email session and three answered profile questions, with Prefer not to say accepted. Link/code methods, resend, wrong/expired/used credentials, Change email, and cancellation have clear simulated states. The comparison survives the process, signing in never casts a vote, and a returning account is not asked the profile questions again on another device.
- Demonstrate the same account's existing rating and profile on a second simulated device. In the connected test, verify server enforcement under simultaneous device submissions: a vote edit does not add another vote or inflate that account's number of comparisons rated. Changing the account email preserves identity, votes, usage, and Premium entitlement.
- Every successful vote gets a short, varied acknowledgement with results/Next immediately usable. Test all five response types, reduced motion, deliberate vote changes, and repeated requests. A failed save gets no success animation and retains the intended response for retry.
- Opening and refreshing a sample deep link preserves the same images and question; Next and Back behave predictably.
- Votes update a consistent five-category result; revisiting or changing a vote does not inflate its total. No preference counts in the total and guarantee; skipping does not. Empty, mixed/neutral, equal positive/negative, and failed-save states are understandable.
- Creator breakdowns use the same eligible vote pool and show sample sizes and missing answers honestly. Test that no individual records are shown, the chosen group-size minimum is enforced, and related cells are suppressed when subtraction would expose a hidden small group. These checks do not promise perfect anonymity. Overall public results and guarantee progress do not change with a demographic view.
- The sender can see what they are sharing, copy a stable sample URL, and understand what a recipient would see. Creator and spectator wording is correct. In local mode this demonstrates the URL and recipient view only: a localhost link does not work on another person's device. Actual recipient access requires an authorized hosted preview or connected pilot.
- Both creation routes reach a preview and explicit publication decision. Simulated generation and simulated publication are visibly identified.
- When the creator flow is built, both image routes support framing by mouse, touch, and keyboard, with zoom/Reset, equal pair dimensions, and a preserved changed feature. Verify close-up and taller input, mismatched source dimensions, saved framing after reload, and consistent composition across phone, desktop, and sharing. Moving or zooming must not make a generation request or incur a charge.
- The standard prompt copies with a blank change field; selecting an idea is optional and editable. The creator sees a reminder to check for unintended changes.
- Free, paid, and any earned entries all encounter the same hard caps. Show available allowance, exhausted allowance, concurrent limit, no admission capacity, and retry states without implying payment bypasses them.
- A second free comparison offers Premium or explicit replacement, subject to the displayed allowance. Choosing a file, abandoning checkout, or a rejected/new-publication failure leaves the existing item intact. Replacement preserves final old results, retires the old public link, starts a new ID at zero, and discloses withdrawal of any unfinished guarantee. Already-owed remedies survive replacement.
- Demonstrate proposed monthly Premium usage, the difference between live slots and new-publication allowance, no allowance reset from retiring an item/email change, and an expiry transition that preserves history and accepted guarantees. No money is actually charged in the prototype.
- A creator can distinguish buying an edited image from buying an extra comparison. Demonstrate prices/credits as placeholders, generation failure, and the absence of accidental double charging or publication.
- Show the guarantee's pending, running, fulfilled, withdrawn, and missed states with labelled sample data. Valid distinct-voter ratings across all five responses contribute; repeat clicks, self votes, skips, and reports do not. A missed deadline has an explicit remedy rather than a reset timer.
- If the referral experiment is included, copying a link earns nothing by itself; qualification, a capped reward, and ineligible/self-referral states are clearly simulated.
- A poor pair can be skipped/reported without turning a preference into punishment. Pending content is visible in the creator's own preview, but pending and unavailable images do not appear in public comparison views or share previews.
- The main flow works at a narrow phone width and a desktop width, including keyboard interaction.
- No controls imply real accounts, shared totals, payments, AI processing, or uploads when those services are not connected.

Prototype observation should ask: Do people voluntarily judge another comparison? Do they know whom they would send this one to and why? Does a recipient continue beyond the item they were sent? Can a creator prepare a clear pair without repeated assistance? Are people judging the intended change or unrelated image differences?

Actual retention and sharing require a later connected test. Record recipient opens, first votes, subsequent comparisons, creator submissions, and return visits with clear denominators. A share-button click is intent; a recipient opening the link is stronger evidence. Track non-submitters returning on another day separately from creators checking their own results. Also distinguish people coming back directly to browse from people following another comparison invitation; these demonstrate different sources of repeat use. No retention target or viral coefficient has been validated. Start with observed sessions and simple counts; do not add an analytics platform just to build the visual prototype.

## 10. Technical direction and boundaries

Canonical local source: `/Users/lancejones/projects/one-change-comparison-app`.

Codex project/chat folder: `/Users/lancejones/Documents/ChatGPT/One Change Comparison App`. Its README points to the canonical source; it must not become a competing application checkout or spec.

The intended connected-pilot pattern is one responsive web application, its own GitHub repository, and Cloudflare hosting with independent staging and production resources. Workers can serve the application; D1 is the candidate store for comparisons/votes/reports; R2 is the candidate image store. Framework, bindings, migrations, and deployment configuration are implementation decisions for the later build.

Reuse the useful deployment practices from Wanderlust. Do not reuse its live database, storage buckets, credentials, travel-specific code, or deployment authorization. Wanderlust's local README and Cloudflare configuration were inspected on 23 November 2026; this is a pattern recommendation, not a new deployment or a live health audit.

No GitHub repository, Cloudflare resource, paid generation integration, authentication service, or public upload endpoint is created by this specification. The future connected pilot needs email link/code authentication with stable account identity, server-persisted profiles/ratings and creator ownership, per-account vote counting, Premium/allowance enforcement, guarantee deadlines and admission capacity, proportionate abuse controls, and public image/share metadata. Browser-local storage is a prototype convenience, not real cross-device continuity or reliable quota enforcement. Premium generation and the bounded monthly comparison plan are part of the first real launch scope; a visual prototype simulates them.

## 11. Launch offers and sharing rewards

Keep viewing and sharing free, and voting free after email verification and profile completion. Bringing an existing pair uses the free allowance or the Premium monthly allowance; it is not unlimited publication.

Two premium offers belong in the first real launch:

- **Generate my change:** pay for image editing within the website, with preview and explicit approval before publication.
- **Keep multiple changes live:** a Premium plan with a bounded monthly allowance. Proposed starting point: ten new comparisons per billing month and up to five live at once; five new comparisons/month remains an alternative. All admitted entries receive the same 100-vote guarantee and remain subject to capacity and hard limits.

The monthly Premium plan is now part of the launch proposal, replacing the earlier standalone paid-extra-entry framing. Price, five-versus-ten allowance, renewal/cancellation terms, and any included generation credits remain open. Generation and publication are distinct services; Premium does not silently include unlimited image generation. Show the full cost and remaining allowances before purchase. Paid entries buy opportunities to ask, never favourable votes or extra vote weight. Sponsorship, affiliates, and advertisements remain later possibilities, not launch requirements.

### Proposed referral experiment

Reward successful participation attributable to a share, not tapping Share or copying a URL. Start with a small fixed discount toward a future premium generation: it bounds the reward cost without directly creating another 100-vote publication obligation. This is a recommendation for review, not a chosen promotion.

One concrete test rule: three genuinely new eligible participants each cast valid ratings on three different comparisons, including comparisons beyond the shared item; the referrer earns one generation discount, at most once per rolling 30 days. All five responses, including No preference, qualify equally; skips do not. The threshold, discount value, and whether the referral benefit is attractive are unvalidated. Set the amount only after knowing generation costs; no cash payout, stacking, or unlimited rewards is implied.

Count a new participant once for one referrer, exclude self-referrals and duplicate/suspicious accounts, and decide the eligibility/verification process before enabling rewards. Initial browsing stays open and first voting requires verified email sign-in plus the three-question profile; neither an email account nor that profile proves a unique person. Disclose reward conditions plainly. The rewarded ratings must be genuine, with all five responses equally valid. Sharing is optional and never a condition of the 100-vote guarantee.

An extra comparison credit is an alternative reward to test later. Three referrals making three votes each yield nine votes, while an extra comparison creates a new 100-vote obligation. That exchange is not self-funding in voting capacity; any such credit needs an explicit acquisition budget, normal caps, and admission capacity. The same is true of free-generation giveaways, which incur a real provider cost. A discount or credit does not bypass upload limits.

Observe whether referred people continue beyond the qualifying actions and return later. Completing reward requirements alone does not establish retention. The first prototype may demonstrate the reward and its conditions; it must not issue live discounts, purchase credits, or connect payments.

## 12. Decisions at the next stages

| Stage | Decision needed |
| --- | --- |
| Visual review | Wanderlight with Airwave text positioning is the working direction. DESIGN.md governs refinement; the final name and detailed interaction states remain open. Further image generation is optional. |
| Before an interactive build | Authorize the prototype and select its visual target, fixture scope, and whether it stays local or has a private preview. |
| Before real uploads or a connected pilot | Set eligibility and allowed changes, final profile questions/data handling, grouped-result thresholds, email-auth/session/recovery and account-email-change details, consent/public visibility/deletion, replacement/retirement behaviour, moderation ownership, enforced limits, credible distinct-vote counting, recruited capacity, deadline operations/remedy, and separate staging resources. |
| Before real generation or Premium subscriptions | Choose provider and image handling terms, Premium price and monthly/concurrent allowances, generation charges/credits/bundles, spending limits, renewal/expiry and failure/refund rules, and payment handling. Show publication availability before selling generation. |
| Before enabling referral rewards | Choose benefit and qualification rules, verification/attribution, reward cap, and acquisition budget; test against self-referrals and duplicate rewards. |
| Before production | Explicit deployment approval, actual share-preview and cross-device persistence checks, tested quotas/payments/moderation/deletion, a demonstrated guarantee fulfilment process, and an operating budget. |

## 13. Review record and evidence limits

Source: Lance's decisions in the ChatGPT/Codex discussion through 23 November 2026, the three existing One Change image studies, and local inspection of the Wanderlust deployment pattern. User decisions outrank old image prompts or model suggestions.

Version 0.4 adds a fast varied acknowledgement after every recorded vote; requires magic-link or email-code sign-in for all voters, alongside the existing three-question profile; specifies cross-device account continuity and email correction/change; and replaces unrestricted extra-entry language with one free live comparison, explicit replacement, and a bounded monthly Premium plan. Ten new Premium publications/month and five live are recommendations, not settled numbers. Four new Free publications/month replaces the earlier weekly proposal so creators can use an available entry for early replacement. A Codex review identified the weekly-limit conflict and the need to distinguish live slots from unfinished guarantees. The twelve saved images remain version-0.3 design references; this update creates no new mockups, app code, accounts, billing, or deployments.

Version 0.3 replaces binary image preference with the five named responses about the edit, requires three quick profile answers before first voting while keeping browsing open, and proposes gender/age-range/country-or-region breakdowns with alternatives for the latter two questions. Gender's exact labels, question selection, and small-group thresholds remain recommendations. No preference is a valid counted rating, distinct from Skip. Lance has authorised twelve new image mockups across three distinct styles and four pages; no build is authorised. A further Codex consistency review confirmed the revised counting and gate, and clarified the fixed rating question and concrete small-group display checks. Prior Claude critiques below predate these revisions and are not represented as fresh Claude reviews of version 0.3.

Version 0.2 incorporates Lance's subsequent requests for bounded free/paid submissions, a 100-votes-in-24-hours guarantee supported by recruited participants, premium generation from launch, a sharing incentive to explore, and a standard external-editing prompt with change ideas. It supersedes version 0.1's lack of a vote guarantee, unlimited-free implication, and treatment of paid generation as merely a later possibility. Numerical caps, the guarantee's detailed terms, and the referral scheme remain proposed defaults. A second Codex review informed the capacity, missed-deadline, and referral-cost distinctions; no new Claude review of version 0.2 has been requested or claimed.

A second Codex agent reviewed the proposed flows. Its main corrections are included: immutable comparison identity; explicit zero/tie/repeat/unavailable states; separate creator and spectator retention; honest pooled results after personal sharing; separate generation approval from publication; and a strict distinction between local demonstrations and shared persistent behaviour.

Claude Fable 5.2 reviewed the specification direction in the existing “Hot or Not app” discussion on 23 November 2026. Incorporated concerns: removal overrides permanent publication; eligibility and ownership need explicit launch decisions; retries cost money even without publication; guest voting does not prove unique people; personal invitations affect pooled results; and visual tests should include imperfect pairs. The response is design critique, not user approval.

Two differences remain explicit. Claude recommended removing simulated generation from the first prototype; this draft retains a small labelled walkthrough because Lance wants the optional creation route explored, while making no claim about real generation fidelity or economics. Claude proposed displaying separate link-versus-browse counts to creators; this draft records entry mode as a later test consideration without adding a creator analytics dashboard or pretending it identifies friends versus strangers.

Claude's strongest unresolved concern is that typical edits may change several features, undermining the premise before visual style matters. The example-pair review and realistic-input test address that risk; they have not yet been performed. Neither model review is evidence of user demand, reliable authenticity detection, or profitable operation.

Other explored concepts—Cast Me, Whose Is Whose, My Weird Thing, and video challenges—remain in the earlier conversation. They are not features of this app and have not been erased or merged into this scope.

### Visual follow-up after version 0.4

23 November 2026: Lance prefers cleaner layouts. He authorised a revised Mint main-page mockup followed by three further main-page directions, each showing desktop and mobile, including one inspired by Wanderlust. All preserve equal-sized reference/edit photos and the five named responses. See design-explorations/2026-11-23/README.md for images and prompts. At that stage no visual direction had been selected. The subsequent selection is recorded below.

### Version 0.5 — working visual direction selected

Lance selected Wanderlight for now, borrowing Airwave’s text layout and positioning on the main voting page while rejecting its dark voting controls. DESIGN.md records the combined direction, equal-photo and readable-control rules, and proposed implementation defaults. Generated images are inspiration rather than exact specifications; spacing, typography, wrapping and interaction flaws should be corrected in the later browser prototype. Authentication/profile rules are unchanged. This update changes design direction only and authorises no build.

### Version 0.6 — local build authorized

Lance authorized the main comparison/voting experience locally, including scaffolding and a Cloudflare-compatible database. He explicitly removed sample/design/temporary labels and implementation caveats from the UI. D1 is the chosen database, matching Wanderlust's Cloudflare pattern. This authorization does not include production deployment, paid image generation, external email delivery, or payments.

### Version 0.7 — direct magic-link sign-in

Lance rejected the additional Continue screen after opening the sign-in link. The email link now verifies the session and returns directly to the comparison. Already-issued links take the same path automatically. First-time profile questions and the separate vote confirmation remain part of the voting flow.

### Version 0.8 — playful comparison refinement

Lance found the initial page too close to a wireframe. His correction makes the person-specific statement the main headline, shrinks the generic tagline, removes redundant photo captions, enlarges text, frames the photos, and colours the five responses from soft red through yellow to green with more playful form and feedback. Avoid loud saturation or a Candy Crush/game-art aesthetic. These changes do not add points, leaderboards, or other game mechanics.


### Version 0.9 — image framing and post-vote motion

Lance requested a bounded, draggable image-framing canvas for both external-image upload and built-in generation, and asked to consider a taller format beyond headshots. The spec now carries that step through both creation routes and preserves approved framing as part of the comparison. Zoom/Reset and approximately square versus 3:4 formats are proposed details, not finalized choices. Lance also requested more game-like movement after a rating. The frame reaction, response badge, timing, and alternatives in A2 are creative proposals; this revision changes the spec only, not the running app.


### Version 1.0 — selected motion and repeat voting

Lance chose the springy edited-photo card plus travelling border colour and requested more playful percentage bars. He also authorized a local toggle to repeat interactions without preserving test votes. These are implemented in the local voting slice; the image-framing creator flow remains specified future work. The loopback-only Repeat voting mode keeps the authentication/profile gate and ordinary sharing/navigation, displays one temporary replacement response, and leaves persistent ratings and totals unchanged.


### Version 1.1 — optional sound

Lance requested subtle sound effects and a user toggle. The local implementation adds quiet vote and next-comparison cues, defaults sound off, and stores the preference per browser. Sound works with Repeat voting and normal saved votes. No autoplay, music, downloaded sound library, or paid service is introduced.


### Version 1.3 — response copy, colour wash, and vote-count hierarchy

Lance selected Undo. Immediately. / Not quite / Toss-up / I’m into it / That’s the one! for equal-sized, single-line response buttons. The original numeric rating meanings are preserved. He also requested a light, full-image colour wash on the AI edit after the travelling border, removal of the duplicate You said line, and a more prominent total vote count. These are presentation changes; no saved ratings or totals are changed.


### Version 1.5 — results, sharing, account continuity, and modals

Lance explicitly authorized all four overnight tasks on 24 November. The implementation uses the existing local React/Worker/D1/R2/Better Auth stack with no new runtime dependency, paid integration, or deployment. See README.md for routes and design-qa.md for exact browser, API, and database evidence. The privacy threshold remains a working local default, not a finalized demographic-product policy.
