# One Change — selected design direction

24 November 2026 · Selected visual direction, reconciled with the local build

## Authority

SPEC.md records the current product baseline, future requirements and build status. Lance’s latest feedback takes precedence; the verified app defines implemented behaviour. This file records the selected visual direction for the local application. Lance's feedback and these written rules take precedence over accidental details in generated images. The images are references for character and composition, not pixel-perfect specifications or proof of responsive usability.

## Selected direction

Use **Wanderlight** as the base: clean white surfaces, Jakarta typography, navy text, bright blue emphasis, and restrained violet/coral brand accents. Borrow **Airwave's text layout and positioning** on the voting page. Do not carry over Airwave's dark voting block or its overall blue wash. Cleaner is better.

Reference images in the canonical project:
- Base: design-explorations/2026-11-23/fresh-directions/03-wanderlight.png
- Text arrangement: design-explorations/2026-11-23/fresh-directions/02-airwave.png

These references establish the base palette and photo composition. Lance's subsequent feedback supersedes their type hierarchy and neutral voting controls: the person's proposed change is now the main headline, with framed photos, larger type, and playful muted red-to-yellow-to-green rating controls. Later cleanup removes the generic tagline and decorative eyebrows.

## Main voting-page composition

1. A compact navigation row on white: Rate a Look, Try a Look, Your Results, and Sign In/Your Account. Leave the comparison room to breathe.
2. Start with the large comparison-specific headline, such as “Maya is considering a fringe. Does it suit her?” No generic tagline or eyebrow. The proposed change has the strongest text hierarchy, up to 44 px on desktop and 30–34 px on phones. With settings in the footer and no zero-progress banner, bring the comparison closer to the header.
3. Clear **Original** and **AI edit** labels above the photos. Remove the redundant “The reference” and repeated change captions. Use readable label badges and visible soft-coloured photo frames.
4. Two equally sized photos, side by side on desktop and phone, with equivalent crop, face scale and visual prominence. Preserve the changed feature in view. Neither image is a voting button; the original must not be muted or made smaller.
5. The centred comparison question immediately below the pair: **Compared with the original, how does the change look?**
6. The five rating controls directly below the question. Selected order: **Undo. Immediately. → Not quite → Toss-up → I’m into it → That’s the one!**. Preserve equal button dimensions and single-line text. A row on sufficiently wide screens; five full-width stacked choices on phones. No cramped five-across phone treatment.
7. After voting, put **Send this look to a friend** with its paper-plane icon beside the larger Next look button as a secondary text action; wrap it below on narrow phones. Before voting, keep this share action below the choices beside Skip. Sound and local Repeat voting align on the footer’s left, with Report on the right. Use whitespace here, with no horizontal divider; retain the divider below the header. Share targets the current pair and stays optional.

Use a single responsive hierarchy, not separate desktop and mobile compositions with different meanings. Keep the headline compact on phones; allow natural scrolling rather than making photos or touch targets too small to force everything into one screenshot.

## Visual rules

The values below describe the selected palette and proportions. Exact current tokens live in src/styles.css; generated images are not measurements.

| Role | Starting choice |
| --- | --- |
| Typeface | Jakarta / Plus Jakarta Sans; regular body, semibold controls, bold heading |
| Canvas | White #FFFFFF |
| Main text | Navy #17203E |
| Secondary text | #626B81 |
| Accent | Blue #3655FF |
| Supporting brand accent | Violet #7545DF and a small coral accent from the Wanderlight mark |
| Quiet surface | #F4F6FB |
| Unselected voting control | Muted rose, peach, yellow, light olive, and mint; dark readable labels, reaction icons, visible borders, and a short tactile base |
| Corners | Approximately 17–22 px for photos and 14–17 px for controls |
| Type and touch | Body generally 16 px or larger; mobile choices at least 44 px tall |

Lance explicitly chose a soft red → yellow → green response scale. All five controls retain equal size, weight, and prominence; none is preselected. Colour is reinforced by the exact response label and a reaction icon, and describes the scale rather than a correct answer. A selected state should be clear through text/outline/fill, not colour alone. Check contrast and focus states in the actual app when changing these controls; a raster mockup does not establish accessibility.

Use a restrained 5 px coloured button base, small hover lift, and quick press movement for a playful feel. Avoid heavy black borders, dark voting blocks, loud saturation, confetti clutter, and arcade/game artwork. Avoid making the sharing control stronger than the five voting controls.

## Interaction implications

Carry forward SPEC.md:
- Clicking an email magic link signs in and returns directly to the comparison. There is no intermediary sign-in confirmation screen.
- Browsing and skipping stay open. The first attempted vote requires magic-link or email-code verification and the three-question profile; preserve the comparison and intended choice and ask for confirmation before saving.
- After a successful vote, reveal the five-category distribution, count, a fast varied acknowledgement, and an immediately usable Next action. Appreciation must not imply the opinion was correct or approved.
- Selected vote feedback: a short spring on the edited-photo card and a travelling stroke around its frame in the selected response colour. After the border completes, add a light translucent wash in the selected colour over the AI-edit photo, clipped to its visible image area. Results use rounded coloured bars, reaction faces, larger percentages, counts, and a You marker. Replace the redundant You said line with a prominent total-votes badge. Animate the bar fill with a short stagger; keep numeric values accurate and actions available throughout. Negative and positive opinions receive equal treatment, and reduced motion uses static feedback.
- Optional Sound toggle, off by default: a quiet two-note vote cue and a softer Next/Skip tap. Remember the preference in the browser; no page-load or hover sounds. Audio never replaces visual feedback or blocks an action.
- A save failure preserves the intended choice and does not show success. No preference is a counted neutral vote; Skip and Report are separate.
- Keyboard focus, selected/pending/error/recorded states, text wrapping and touch sizes must be designed as real interface states. They are not settled by these screenshots.
- Shared comparison links preserve the exact pair. The local UI contains no sample/design/temporary labels or implementation caveats. Fixture provenance belongs in README.md.

## Current local interface

The comparison/voting, creator/framing/history/results, sharing, account/email and modal flows are implemented locally. SPEC.md owns their status and remaining work. D1 and Better Auth are the current database and authentication choices. UI clarity outranks accidental mockup details. Sign-in controls use plain text without arrow icons. Remove decorative eyebrows and redundant notes; use readable text for instructions, privacy and consequences. Sharing puts Copy link and Send to a friend before the image, with the raw URL under View link.

No sample/design/temporary labels, implementation footnotes, or caveats belong in the product UI. Payments and built-in generation remain unbuilt. Cloudflare deployment and authentication email are recorded in SPEC.md and RELEASE.md. Local delivery and fixture details live in README.md.

## Creator extension (23 November 2026)

Use the same white canvas, Jakarta hierarchy, navy copy, blue primary actions, and soft violet accents. Header navigation: Rate a Look / Try a Look / Your Results, with account access beside it; two rows on phones. The three creator steps are Photos / Question / Preview, followed by the saved comparison and private results history. Copy is conversational, concise, and clear about the next action. Keep light personality in headlines and acknowledgements; use concrete button labels such as Add your question, Preview your look, and Post my look. Avoid “perspective” and clever phrases that obscure the meaning. Keep the five selected response labels.

Portrait (3:4) and Square (1:1) are working frame defaults. Both photos always share the chosen ratio; retain approved pan/zoom on every viewport. The editor stacks its two large canvases on phones for usable drag/zoom controls; the voting and preview pair stays side by side. Do not automatically change the crop at a breakpoint. Provide arrow-key alternatives to pointer dragging and visible zoom/reset controls. Landscape source photos are accepted; landscape display is deferred pending a good mobile treatment.

Preview includes a desktop/phone width toggle. The approved question is shown at headline scale. Free replacement explicitly names the current comparison and current vote count and explains that its results stay in Your Results. No ghost Premium or generation actions, no implementation badges. Existing post-vote motion, colour wash, sound, and five-response semantics stay intact.

## Empty voting feed (24 November 2026)

Keep the site visual even when no eligible look is available. Use a large two-line headline, equal-size original/edit photo cards from the existing fictional brand imagery, lavender/peach background colour and a small reaction accent. The photos illustrate the concept without votes, results or a fictional live submission. A short entrance animation runs once; reduced motion uses the final static layout. Desktop places copy beside the pair; phones put the pair between the introduction and next actions.

Use “Small change. Big opinions.” for a visitor with no activity, and “All caught up. Still curious?” for someone who has browsed or voted. State clearly that there are no new looks to rate. Offer refresh and the existing site-sharing modal, or creation/results when the account is eligible. Omit the zero-progress unlock banner on both populated and empty feeds; retain actual saved progress. Keep the ten-vote explanation in the unlock flow.
