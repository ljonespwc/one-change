# OneChange AI generation flow review

27 November 2026 · UX and copy handoff for the agent implementing AI generation and Stripe

## Purpose and direction

Make the paid AI feature easier to understand, more desirable, and simpler to complete. Preserve OneChange’s existing visual style and the approved US$4.99 plus tax package: three alternatives of one appearance change, plus one refinement of the favourite. These are review recommendations, not a record of approved implementation changes. No application code or billing configuration was changed for this review.

Lance’s latest direction is to sell the benefit of high-quality OpenAI image generation **inside this flow**, with **multiple versions**, without paragraphs of marketing copy. The purchase screen should make that value obvious before explaining package mechanics.

The strongest direction is:

> **See your change before you make it.**
>
> Create three versions of your photo with OpenAI, right here in OneChange.

Use the images to demonstrate quality. Then connect the result to OneChange’s purpose: choose one version and ask real people what they think. The standard voting flow still publishes **one original and one chosen alternative**; this review does not propose shortlist voting.

The current colours, typography, photo presentation, and selection border work well. The largest opportunities are the value proposition, payment-state clarity, and the number of competing actions—not a visual redesign.

## Screenshot and state map

The six numbered screenshots below are Lance’s supplied images. Their crops do not always include the page header, original-photo panel, success message, or footer. Screen numbers identify **UI states**, not six separate application routes. All six are represented in the local `/create-preview` walkthrough in [UploadPreview.tsx](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx).

| Screen | Exact screenshot | State being reviewed | Visible identifiers |
| --- | --- | --- | --- |
| 1 | [step 1.png](</Users/lancejones/Desktop/step 1.png>) | AI request form before the example photo has been selected and before purchase | “A change you can picture.”; empty request with grey placeholder; “Try AI with the example photo” |
| 2 | [step 2.png](</Users/lancejones/Desktop/step 2.png>) | AI purchase modal open | “Your AI change package”; US$4.99; “Complete test purchase”; “Back to my change” |
| 3 | [step 3.png](</Users/lancejones/Desktop/step 3.png>) | Package purchased, request ready, generation not started | Same request card; filled copper-hair prompt; “Generate 3 alternatives · 1 package”; price still visible |
| 4 | [step 4.png](</Users/lancejones/Desktop/step 4.png>) | Three generated alternatives, nothing selected | “Which one feels like you?”; Original, Soft auburn, Warm copper, Golden copper; disabled “Add your question” |
| 5 | [step 5.png](</Users/lancejones/Desktop/step 5.png>) | Soft auburn selected and refinement editor expanded, before submitting the refinement | Blue selected border; “Refine this photo”; “Use this photo”; “What would you like to adjust?”; disabled “Create my refinement” |
| 6 | [step 6.png](</Users/lancejones/Desktop/step 6.png>) | Chosen AI image accepted into the framing editor | “Line up your photos.”; Original and Proposed change; Portrait/Square; two zoom controls; “Back to your AI choices” |

**Implementation boundary:** these screenshots show the fixed-image walkthrough, not the real Stripe Checkout UI or live generation. The current billing implementation is separate and test-only. The recommendations below describe the intended integrated product. Keep appropriate test indicators in development until real functionality exists; remove walkthrough instructions from the eventual customer experience.

## Recommended compact entry copy

This is the proposed copy for the **unpaid AI request card**, replacing the current “A change you can picture” card in Screen 1. Once the example photo is selected, the current walkthrough shows an additional unpaid state with “Get the AI package · US$4.99”; apply the same offer copy there.

| Element | Proposed copy |
| --- | --- |
| Heading | **See your change before you make it.** |
| Supporting sentence | Create three versions of your photo with OpenAI, right here in OneChange. |
| Request label | What would you like to change? |
| Placeholder | Try copper hair. Keep my current cut and waves. |
| Suggestion chips | Hair colour · Glasses · Outfit |
| Optional disclosure | Add an inspiration photo (optional) |
| Package description | **3 versions + 1 edit to your favourite** |
| Price | **US$4.99 + tax** |
| Price qualifier | One-time purchase. No subscription. |
| Purchase action | **Continue to payment** |
| Publication reassurance | Nothing is posted until you approve it. |

Keep price and button together. Keep the account’s posting eligibility immediately above them, using the state-specific wording discussed below. Do not add all of this as one paragraph.

If there is room for one short line beside a visual example, use **“Pick a version. Then get real opinions.”** The headline and supporting sentence already do the main selling; avoid stacking more slogans above the form.

OpenAI is a useful quality signal. Show its name in the main supporting sentence rather than hiding it in an FAQ. The model is not yet selected or benchmarked in SPEC.md, so “best,” “top model,” guaranteed realism, or guaranteed preservation of every other feature are not yet substantiated. Once the actual model is selected, stronger supported wording can be considered. Do not describe the fixed examples as outputs from an integration that does not exist yet.

## Screen 1 — Describe the change before purchase

![Screen 1: Unpaid AI request card with Try AI with the example photo](</Users/lancejones/Desktop/step 1.png>)

**Health:** clear form and pleasant styling; the selling proposition is too abstract.

**Exact state:** `step === 0`, `mode === 'ai'`, `phase === 'request'`, no accepted `edited` image, and `original?.url !== originalUrl`. The screenshot shows the demonstration entry button, not a real purchase action. In the full desktop layout, an original-photo upload/editor sits to the left of this card.

**How it is reached:** choose **Create with AI** before selecting the fixed example. **Try AI with the example photo** loads the example original and fills the request. The next unpaid state offers **Get the AI package · US$4.99**, which opens Screen 2.

**Recommended changes:**

- Use the compact entry copy above. “A change you can picture” sounds pleasant but leaves the reader to infer what the tool makes, why it is worth paying for, and why doing it here is convenient.
- Show proof before payment: a compact original-to-alternatives example using representative outputs from the actual model once validated. Use the existing copper-hair assets for layout exploration only. A visible example will do more to establish quality than adding “amazing” or “premium” to the copy. Do not run a free generation automatically as part of this suggestion.
- Keep the original image visible while describing the change. On phones, use a compact original-photo preview rather than making people scroll past a full crop editor before reaching the offer.
- Keep the inspiration-photo disclosure collapsed. Rename it to the action **Add an inspiration photo (optional)**. Inside, retain the useful instruction to identify what to borrow and the explanation that this reference will not appear in the public change.
- Use one everyday word for outputs: **versions**. “Alternatives,” “versions,” “package,” and “refinement” currently make a small purchase sound more complicated than it is. The package can keep its accounting name internally and on receipts.
- Suggestion chips should help users write a useful request. For example, Glasses can insert “Try three styles of glasses. Keep everything else the same.” Treat that as an instruction to the model, not a promise that outputs will be perfect. Do not silently overwrite a request the user has already written.

**Posting eligibility must stay visible before purchase.** Replace “Your next post uses your Free allowance” with **“You have a free post available”** only when the real account is eligible. When publication requires payment, say **“Creating these images doesn’t include a post. Posting this change will use 1 posting credit.”** If there are no credits, show the existing five-credit pack’s price before the AI purchase; do not reveal a second payment only at the end. For a live-slot or time limit, show the actual restriction and available next step. The walkthrough’s `liveCount === 0` is not sufficient to establish real monthly eligibility.

**Code anchor:** request card, eligibility message, and purchase/example-button branch in [UploadPreview.tsx:122](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:122).

## Screen 2 — Confirm the AI purchase

![Screen 2: Your AI change package purchase modal](</Users/lancejones/Desktop/step 2.png>)

**Health:** price and one-time payment are clear; this repeats the offer and may become an unnecessary extra stop before Stripe.

**Exact state:** `checkout === 'ai'`. This modal simulates a purchase; **Complete test purchase** increments local `aiPackages` and closes it. It does not open Stripe or charge a card.

**How it is reached:** click **Get the AI package · US$4.99** on the unpaid request card. Completing the demonstration purchase leads to Screen 3; closing or going back preserves the open walkthrough.

**Preferred change:** once Screen 1 clearly presents the price, inclusions, posting eligibility, and purchase terms, let **Continue to payment** open Stripe Checkout directly. Stripe already supplies the hosted payment form; a second OneChange sales modal needs a specific purpose to justify the extra step. This is a UX recommendation, not a Stripe requirement. [Stripe’s hosted Checkout flow](https://docs.stripe.com/payments/checkout/how-checkout-works?payment-ui=stripe-hosted).

If the modal is retained, make it a brief order confirmation:

> **Your AI images**
>
> 3 versions of your change, plus 1 edit to your favourite.
>
> **US$4.99 + tax**
>
> One-time purchase. No subscription.
>
> **Continue to payment**
>
> Back to my change

Use a small original-photo thumbnail and the user’s request to make the order concrete. Keep the final tax-inclusive total in Checkout before payment. Give the primary button and back link distinct space; they currently touch visually.

The preservation promise must survive the real redirect. The current sandbox Checkout success and cancel URLs return to `/account`, while this walkthrough stores the draft only in page state. The integrated creator purchase should return to the same draft, with the original, request, reference, and confirmed payment state intact. This is a missing integration requirement, not a claim that the separate account checkout is broken.

**Code anchors:** [modal in UploadPreview.tsx:162](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:162); [local purchase handler:88](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:88); [current Stripe return URLs in worker/billing.ts:173](/Users/lancejones/projects/one-change-comparison-app/worker/billing.ts:173).

## Screen 3 — Paid and ready to generate

![Screen 3: Paid package with Generate 3 alternatives action](</Users/lancejones/Desktop/step 3.png>)

**Health:** functional next action, but insufficient visual distinction from the unpaid offer.

**Exact state:** AI request view with the fixed original selected, `aiPackages > 0`, and `phase === 'request'`. Generation has not begun. The full page shows a purchase-success message above the cropped area, but the card still displays US$4.99.

**How it is reached:** complete the simulated purchase in Screen 2, then return to the request card. **Generate 3 alternatives · 1 package** spends the local package and enters the loading state before Screen 4.

**Recommended changes:**

- Replace the card’s price/offer block with **“Paid and ready”** after a newly confirmed payment. For a previously owned balance, use **“1 AI package available”** or the correct count instead.
- Make the action **“Create my 3 versions.”** Immediately beneath it: **“Uses 1 AI package. No additional payment.”** This keeps consumption explicit without putting accounting terminology in the main button.
- Keep the original and request available for a final check. Retain an explicit generation action because starting the package changes its refund eligibility under the approved policy. Do not silently start generation merely because the browser returned from Checkout.
- Put the relevant terms close to that action: one original, one change, and failed-output retries without another package. A brief **How it works** disclosure can hold the full policy; it should not hide the fact that starting uses the package.
- Show a clear pending-payment state when confirmation is delayed. Do not show “Paid” or spend a package based only on a success URL.

**Code anchors:** [paid/unpaid CTA branch:131](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:131); [startGeneration:84](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:84).

## Screen 4 — Choose among the generated versions

![Screen 4: Original and three AI versions with no selection](</Users/lancejones/Desktop/step 4.png>)

**Health:** the strongest screen visually; it needs a clearer selection task and next action.

**Exact state:** `phase === 'choices'`, `selected === null`, `refinedAvailable === false`, and no accepted `edited` image. There are four displayed photos: the original reference and three selectable alternatives. The original is not a selectable alternative.

**How it is reached:** initial generation finishes. Selecting one of the alternatives reveals its action row. Screen 5 additionally requires opening **Refine this photo**.

**Recommended copy:**

> **Which version would you like to try?**
>
> Choose one to compare with your original. One edit is included if you need it.

“Which one feels like you?” is friendly, but “try” better accommodates a change that is deliberately new. Naming the original comparison also explains what happens to the three versions: people will vote on the selected change, not on this whole gallery.

Keep the named options and generous photos. Make selectable cards visibly selectable before a choice, using a consistent selection affordance. Keep Original clearly a reference. After selection, retain the strong border and checkmark, with a textual selected state for assistive technology.

Remove **Add your question** from the gallery. It is disabled because an image has not yet been accepted, but it points to a later task while the user is trying to choose. Use one primary action in this stage: **Use this version**, enabled after selection. Keep **Edit this version** secondary.

At 390 px, the gallery becomes a two-column grid. Keep that straightforward layout for now. If details are too small to judge, a simple larger image view is more useful than adding a complicated carousel. Do not automatically preselect the first output as the user’s favourite.

**Code anchors:** [gallery and options:135](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:135); [premature footer action:141](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:141).

## Screen 5 — Edit the selected version

![Screen 5: Soft auburn selected with refinement editor open](</Users/lancejones/Desktop/step 5.png>)

**Health:** selection is clear; this is the most overloaded state because too many actions remain visible.

**Exact state:** `phase === 'choices'`, `selected === 0` (Soft auburn), `refineOpen === true`, `refinedAvailable === false`, and no accepted `edited` image. The grey sentence inside the refinement field is a placeholder, not entered text; that is why **Create my refinement** is disabled in the supplied screenshot.

**How it is reached:** select Soft auburn in Screen 4, then click **Refine this photo**. This screenshot is specifically the **open refinement editor**, not just the selected-card state.

The screen currently offers **Refine this photo**, **Use this photo**, **Create my refinement**, and **Add your question**. Reduce that to the active task.

**When the edit panel is closed:** show **Use this version** as primary and **Edit this version** as secondary. Replace “Like it already? You don’t have to use your refinement” with the shorter **“One edit included.”**

**When the edit panel is open:**

> **What would you like to adjust?**
>
> Example: Make the copper a little more subtle.
>
> **Create my edited version**
>
> Uses your included edit. Your earlier versions stay available.
>
> Cancel edit

Focus the field when opening the panel. Show **Cancel edit** explicitly rather than expecting the user to discover that clicking “Refine this photo” again closes it. While editing, remove the competing filled **Use this photo** action and the unrelated question footer. The user can cancel to return to selection.

When the edit is ready, make the new image easy to compare with the selected source version. The current walkthrough appends a fifth card and selects it; on a phone that new result is a third row. Bring it into view and label it **Your edited version**, while keeping the previous versions accessible. Replace the now-disabled edit action with a brief **Included edit used** status. Do not make an unchanged header say “make one small refinement” after that allowance is gone.

There is also a distinct quality-recovery need: if an output changes identity, ignores the request, or is corrupt, reporting that problem must not consume the optional edit as if it were an aesthetic preference. Follow the existing corrective-retry/manual-review policy in SPEC.md.

**Code anchors:** [selection actions:137](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:137); [refinement form:138](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:138); [approved unusable-output policy in SPEC.md:439](/Users/lancejones/projects/one-change-comparison-app/SPEC.md:439).

## Screen 6 — Review the chosen pair and adjust framing if needed

![Screen 6: Original and selected AI image in the framing editor](</Users/lancejones/Desktop/step 6.png>)

**Health:** useful controls, but it makes a finished AI image feel like more mandatory work.

**Exact state:** `mode === 'ai'`, `edited` is populated, `step === 0`, and Portrait is selected (`ratio === .75`). The supplied screenshot uses the accepted Soft auburn version. The original-photo replacement control is disabled because generation has already started; its crop controls remain usable.

**How it is reached:** click **Use this photo** on a selected generated version. The accepted image replaces the gallery with the two-photo framing editor. **Back to your AI choices** returns to the gallery; **Add your question** below the supplied crop advances to the Question step.

**Recommended changes:**

- Change the heading to **“Here’s your change.”** Supporting text: **“Check your photos, then add your question.”**
- Show the original and selected version using their best available matching framing. Put zoom, drag, reset, and shape choices behind **Adjust framing**. Keep the tools available when needed; do not tell users they must line up images that already match.
- Keep **Add your question** as the single primary action here. Use **Choose another version** for returning to the AI choices, so it is distinct from uploading a replacement file.
- On phones, first show a compact paired review so both images can be assessed together. The current mobile editor stacks two full-size portraits and their controls, pushing the next action far down the page. Expand the full editors only when framing is requested.
- Do not promise automatic alignment until actual model output and crop handling support it. A sensible default plus an optional editor is enough; no new alignment system is required by this review.

This follows the general principle of showing the common action first and revealing specialized controls on request. [Nielsen Norman Group on progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/).

**Code anchors:** [framing branch:116](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx:116); [PhotoEditor.tsx](/Users/lancejones/projects/one-change-comparison-app/src/PhotoEditor.tsx).

## Recommended end-to-end sequence

1. **Describe the change:** original photo, concise OpenAI benefit, request, optional inspiration, representative example, clear price and posting eligibility.
2. **Pay in Stripe:** preserve the draft and return to it. Avoid the extra sales modal if it only repeats the offer.
3. **Start generation explicitly:** clearly paid/available state and **Create my 3 versions**. No second purchase implication.
4. **Choose a version:** three alternatives alongside the original. **Use this version**, with an optional **Edit this version** branch.
5. **Review the pair:** framing controls available on request. **Add your question**.
6. **Question, preview, and explicit publication:** retain the existing downstream flow and show the actual posting allowance or credit cost.

The optional edit is a branch within selection, not another required stage. The existing Photos / Question / Preview stepper can stay; change the local heading and actions as the Photos state advances.

## States missing from the six screenshots

| State | Required UX treatment |
| --- | --- |
| Generating | “Creating your 3 versions…” with honest progress. The walkthrough has a progress state, but its 1.8-second timer is simulation. Do not promise a duration or safe navigation until real jobs and recovery support it. |
| Partial generation failure | Preserve delivered images. Offer **Retry missing versions** without another package; do not force a full rerun of successful outputs. |
| Quality problem | Provide a modest **Something wrong with an image?** route. Explain corrective retry and manual review according to the approved policy. Do not advertise an unconditional satisfaction guarantee. |
| Cancelled or pending payment | Restore the same draft; distinguish unpaid, pending, and paid. Avoid a fresh purchase prompt while the original payment is still being confirmed. |
| Returning to paid work | Restore purchased allowance, delivered versions, selection, and remaining edit. “Your work is saved” should be used only once durable recovery is implemented and verified. |
| No posting allowance or available slot | Explain the actual restriction before the AI purchase, including a further payment when required. Generation does not itself publish the images or purchase opinions. |

## Accessibility and layout checks for implementation

- Preserve the existing native dialog, keyboard controls, selected-state semantics, and keyboard-accessible crop/zoom controls. The selection checkmark is useful because selection is not communicated by colour alone.
- Keep price, tax, credit use, and publication eligibility readable. Several supporting lines in the current request card are only 11–12 px; these contain purchase consequences, not decorative fine print.
- When generation replaces the form, move focus to the new status or heading; when results arrive, announce that choices are available. In the walkthrough, focus can return to the document after its triggering button disappears.
- When the edit panel opens, connect the trigger to it with expanded/control semantics, focus the field, and return focus on cancel.
- Explain why a necessary action is unavailable. Prefer hiding a later-stage action, such as Add your question in the gallery, over displaying an unexplained disabled button.
- Verify keyboard order, screen-reader announcements, text contrast, and reflow at 320 px and 200% zoom after implementation. This review is not a full accessibility certification.

## Priorities for the other agent

| Priority | Work | States |
| --- | --- | --- |
| 1 | Lead with the personal benefit, OpenAI, and three versions; add concise visual proof once representative model output exists | Screen 1 and the unpaid request state after selecting an original |
| 1 | Make generation price versus posting cost clear before purchase; preserve draft and destination through Checkout | Screens 1–3 |
| 1 | Distinguish paid from unpaid; retain explicit package consumption and clear retry terms | Screen 3 and loading/failure states |
| 1 | Give selection and editing one primary action each; remove the premature question footer | Screens 4–5 |
| 2 | Make framing optional and reduce scrolling on phones | Screen 6 |
| 2 | Standardize versions/edit language and complete focus, accessibility, and recovery checks | Entire flow |

Keep the existing price, package limits, refund policy, and standard paired-photo voting. No subscription, new bundle, extra payment tier, new image model selection, or analytics integration is proposed here.

## Acceptance checks

- Before paying, a new user can identify what they receive, what it costs, that it is a one-time purchase, and whether posting will cost anything further.
- The OpenAI claim matches the provider actually used, and any example used to sell quality is representative of that integration.
- The offer says three versions of **one change**, and the user understands that they select one for the standard public vote.
- Cancelling or returning from Checkout preserves the draft. Pending payment cannot trigger duplicate purchasing or premature generation.
- After payment, the card clearly shows entitlement instead of presenting the same price as though it is unpaid.
- Starting generation explicitly consumes one package; retrying a missing output does not consume another.
- Selection, optional editing, and pair review each have one obvious forward action. An included edit never overwrites the earlier versions.
- A phone user can find the newly edited result and the next action without searching past unrelated controls.
- Framing remains adjustable, but matching photos can proceed directly to the question.
- Nothing is published until the creator completes the existing explicit preview and publication action.

## Evidence and source pointers

Reviewed Lance’s six supplied screenshots, the canonical project instructions, README, SPEC, billing notes, and current source. Walked the fixed-image flow in the local browser through purchase simulation, generation, selection, refinement, and framing; inspected the gallery and framing layout at 390 px as well as the desktop view. No real payment, model call, publication, or production interaction was made. Conversion improvements are hypotheses to validate with users, not measured uplift.

- [SPEC.md](/Users/lancejones/projects/one-change-comparison-app/SPEC.md): current product scope; N01/N02 status; price; generation, posting, retry, and refund rules.
- [BILLING.md](/Users/lancejones/projects/one-change-comparison-app/BILLING.md): local test billing boundary and approved accounting/recovery behaviour.
- [UploadPreview.tsx](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/UploadPreview.tsx): all six walkthrough states. Line references above are a 27 November snapshot; use the visible strings and state conditions if concurrent work moves them.
- [upload-preview.css](/Users/lancejones/projects/one-change-comparison-app/src/dev-upload/upload-preview.css): cards, gallery, edit panel, and responsive layout.
- [BillingPanel.tsx](/Users/lancejones/projects/one-change-comparison-app/src/BillingPanel.tsx) and [worker/billing.ts](/Users/lancejones/projects/one-change-comparison-app/worker/billing.ts): separate current test Checkout and return handling.

The screenshot links point to the original files on Lance’s Desktop; no images were uploaded or copied into the repository. They resolve for another agent on this Mac. Include those six images if sharing this Markdown outside this machine.
