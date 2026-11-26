# OneChange butterfly identity

Selected by Lance on 25 November 2026: concept 23, with concept 08’s wordmark direction. Tagline: **Humans helping humans**. Released to staging and production on 26 November 2026; see RELEASE.md.

## Source and use

The editable sources are `public/brand/symbol.svg`, `wordmark.svg`, and `logo.svg`. They contain closed vector paths, no embedded raster images and no runtime font dependency. The full logo groups butterfly, wordmark and tagline; each wing can be recolored independently. The symbol’s broad upper wings and small lower lobes reproduce the selected butterfly. Purple is `#604bff`, orange `#ff8200`, and wordmark navy is `#091747`. Flat fills intentionally remove incidental texture from the generated reference.

The generated concept does not identify a commercial typeface. Lettering was rebuilt from the app’s existing Plus Jakarta Sans ExtraBold, with optical spacing; the outlined tagline uses the Regular face. Font license: `public/fonts/OFL.txt`. This is an optical reconstruction of the approved style, not a claim that the generated lettering was exactly that font.

The full logo preserves the reference’s large butterfly, extending above and below the lettering. For the app’s desktop header only, Lance requested a further 20% butterfly reduction: 75.2px wide, wordmark 176px wide. Phone variants use a 70px butterfly/136px wordmark, or 64px/124px below 361px. Keep the caption in sentence case. The mobile header uses a menu, rather than wrapping navigation labels.

## Delivery files

| File under public | Format / dimensions | Use |
| --- | --- | --- |
| brand/symbol.svg | SVG, 256 × 206 intrinsic | Independent editable butterfly |
| brand/wordmark.svg | SVG, 440 × 75.06 intrinsic | Outlined wordmark; header uses live caption below it |
| brand/logo.svg | SVG, 648 × 155 | Full logo, including outlined caption; canvas share cards |
| brand/logo-email.png | PNG, 1296 × 310, opaque white | Email header; displayed around 304px wide |
| brand/social.png | PNG, 1200 × 630, opaque white | General-site social preview |
| favicon.svg | SVG, 32 × 32 intrinsic | Scalable favicon; slightly wider wing gap for legibility |
| favicon-16.png, favicon-32.png | Transparent PNG, 16 / 32 square | Small raster icons |
| favicon.ico | ICO with 16 / 32 / 48 PNG entries | Browser fallback |
| apple-touch-icon.png | PNG, 180 square, opaque white | Apple home-screen icon with padding |

Comparison-specific social metadata still uses that comparison’s image. No image contains personal account data or sign-in credentials. HTML email retains readable codes, links and plain-text bodies when images are blocked. Logo URLs use each environment’s APP_ORIGIN. Existing delivery supports both HTML and text ([Cloudflare Workers email API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)); no provider or paid resource was added. No email was sent during verification.

## Verification and provenance

Reference: `design-explorations/2026-11-25/logo-wordmark/round-3/23-metamorphosis.png`. Original concepts, prompts and manifest are retained locally; exploratory artwork is ignored by Git. Production assets above are the authoritative editable files. Reproducible authoring/export scripts are preserved alongside the local implementation previews; they use FontTools and Sharp as one-time authoring tools, not app dependencies.

SVG versus matching intrinsic-size PNG: symbol 432 / 6164 bytes; wordmark 5776 / 7175; full logo 15527 / 16869. All retain transparency and are smaller than their raster export. Native browser previews confirmed the 16px and 32px icons, light/dark symbol edges, and full wordmark. A representative wing recolor renders independently without affecting the orange wing. XML parsing checks unique IDs, closed paths and no embedded image/reference dependencies. The visual fidelity review scored silhouette/proportion 3, identity 3, palette 3, layering 3, selective detail 2 (deliberately flat fills) on the skill’s 0–3 scale.

Email previews are generated from the real renderer with dummy values in `design-explorations/2026-11-25/logo-wordmark/implementation/`. Browser review is not a physical-device or every-mail-client compatibility certification. Existing live email delivery was not exercised in this local brand pass.
