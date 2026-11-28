# OneChange butterfly identity

Selected by Lance on 25 November 2026: concept 23, with concept 08’s wordmark direction. Current approved subtitle: **For a change, ask a human.** The refined identity is released to staging and production across the app, sharing, metadata and email; C47 and RELEASE.md record verification. The earlier butterfly release is recorded in RELEASE.md.

## Approved refinement · 26 November

The selected subtitle is now **For a change, ask a human.** After reviewing the first heavier-font preview, Lance requested a smoother finish closer to the generated lettering. The shared header and full-logo exports now use nine custom filled glyph paths with rounder corners, more even bowls and a slightly heavier stem weight. Weight is built into the contours; there is no painted stroke, blur or embedded raster. Whole-pixel wordmark boxes and a fixed symbol column reduce fractional placement at the checked header sizes. The butterfly, its dimensions and the footer remain unchanged. Lance approved applying this treatment everywhere and releasing it on 26 November. The combined SVG, email PNG, social image, share-modal cards, native sharing copy, default metadata, email alt text and plain-text email branding now use the approved identity. Email and social-image URLs have a new revision query to distinguish them from older cached images.

Current wordmark source: **176 × 31** intrinsic, `0 0 880 155` viewBox, **2,390 SVG bytes** versus **2,419 bytes** for its actual transparent 176 × 31 PNG export. Mobile boxes are 136 × 24 and 124 × 22, with aspect ratio preserved. Original, initial heavier and refined SVG/PNG files plus authoring/export scripts are retained in `design-explorations/2026-11-26/wordmark-refinement/`. Desktop, 390px and 320px browser checks passed with single-line captions, no overflow, functional mobile menu and no console errors. C46 records the implementation; C47 records the verified release.

## Source and use

The editable sources are `public/brand/symbol.svg`, `wordmark.svg`, and `logo.svg`. They contain closed vector paths, no embedded raster images and no runtime font dependency. The full logo groups butterfly, wordmark and tagline; each wing can be recolored independently. The symbol’s broad upper wings and small lower lobes reproduce the selected butterfly. Purple is `#604bff`, orange `#ff8200`, and wordmark navy is `#091747`. Flat fills intentionally remove incidental texture from the generated reference.

The generated concept does not identify a commercial typeface. The released lettering was rebuilt from the app’s existing Plus Jakarta Sans ExtraBold, with optical spacing; the released outlined tagline uses the Regular face. The approved refinement replaces those glyphs with custom curves throughout the header and combined logo. The current outlined subtitle continues to use Jakarta Regular. Font license: `public/fonts/OFL.txt`. This is an optical reconstruction of the approved style, not a claim that the generated lettering was exactly that font.

The full logo preserves the reference’s large butterfly, extending above and below the lettering. For the app’s desktop header only, Lance requested a further 20% butterfly reduction: 75.2px wide, wordmark 176px wide. Phone variants use a 70px butterfly/136px wordmark, or 64px/124px below 361px. Keep the caption in sentence case. The mobile header uses a menu, rather than wrapping navigation labels.

## Delivery files

| File under public | Format / dimensions | Use |
| --- | --- | --- |
| brand/symbol.svg | SVG, 256 × 206 intrinsic | Independent editable butterfly |
| brand/wordmark.svg | SVG, 176 × 31 intrinsic | Custom filled letterforms; header uses live caption below them |
| brand/logo.svg | SVG, 648 × 155 | Full logo, including outlined caption; canvas share cards |
| brand/logo-email.png | PNG, 1296 × 310, opaque white | Email header; displayed around 304px wide |
| brand/social.png | PNG, 1200 × 630, opaque white | Previous logo-only preview, retained for existing URLs |
| brand/homepage-social-20261128.jpg | JPEG, 1200 × 630, 123,415 bytes | Approved Lena original/dark-red-lipstick homepage preview under C70 |
| favicon.svg | SVG, 32 × 32 intrinsic | Scalable favicon; slightly wider wing gap for legibility |
| favicon-16.png, favicon-32.png | Transparent PNG, 16 / 32 square | Small raster icons |
| favicon.ico | ICO with 16 / 32 / 48 PNG entries | Browser fallback |
| apple-touch-icon.png | PNG, 180 square, opaque white | Apple home-screen icon with padding |

Comparison-specific social metadata still uses that comparison’s image. No image contains personal account data or sign-in credentials. HTML email retains readable codes, links and plain-text bodies when images are blocked. Logo URLs use each environment’s APP_ORIGIN. Existing delivery supports both HTML and text ([Cloudflare Workers email API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)); no provider or paid resource was added. No email was sent during verification.

## Verification and provenance

Reference: `design-explorations/2026-11-25/logo-wordmark/round-3/23-metamorphosis.png`. Original concepts, prompts and manifest are retained locally; exploratory artwork is ignored by Git. Production assets above are the authoritative editable files. Reproducible authoring/export scripts are preserved alongside the local implementation previews; they use FontTools and Sharp as one-time authoring tools, not app dependencies.

Current SVG versus matching intrinsic-size PNG: symbol 432 / 6164 bytes (256 × 206); wordmark 2390 / 2419 (176 × 31); full logo 13189 / 17974 (648 × 155). All retain transparency and are smaller than their raster export. Native browser previews confirmed the 16px and 32px icons, light/dark symbol edges, and full wordmark. A representative wing recolor renders independently without affecting the orange wing. XML parsing checks unique IDs, closed paths and no embedded image/reference dependencies. The visual fidelity review scored silhouette/proportion 3, identity 3, palette 3, layering 3, selective detail 2 (deliberately flat fills) on the skill’s 0–3 scale.

Email previews are generated from the real renderer with dummy values in `design-explorations/2026-11-25/logo-wordmark/implementation/refined/`. Browser review is not a physical-device or every-mail-client compatibility certification. Existing live email delivery was not exercised in this local brand pass.

## Homepage link preview — released 28 November

The current released card uses Lena’s real original and approved dark red lipstick edit, “A new look. A big decision.”, and “Get a fresh perspective before you decide.” The square invitation card uses the same pair. Default metadata matches the homepage; exact change links retain their own question/photo. The previous fully AI-generated homepage JPEG and bundled fictional photo assets have been removed from the public build. Source/crop provenance is in `asset-provenance/marketing-photos-2026-11-28.json`. Application 3c9b25f is verified on staging/production; release evidence is recorded in RELEASE.md.

### Historical card — superseded 26 November

The new homepage card combines the existing full logo, approved “Small change. Big possibilities.” headline, Jules’s original/copper photos and the green “I’m into it” character. It uses the shipped Jakarta fonts, cream/peach surfaces and purple headline. No additional image generation or app dependency was added. Rebuild with `node scripts/render-homepage-social.mjs`, which composites these local assets using the existing Sharp installation. Photo provenance remains in `asset-provenance/homepage-photos-2026-11-26.json`.

The versioned JPEG URL is `/brand/homepage-social-20261126.jpg`. Open Graph/X tags are generated in `worker/publicPage.ts`; `/welcome` is routed through the Worker in all environments and canonicalizes to `/`. The social title is “Small change. Big possibilities.”, with OneChange in `og:site_name`; image alternatives describe the paired hair colours and reaction. Exact comparison cards still use their own proposed photo. Released on staging and production on 26 November from 8e28eb3. Live metadata, image delivery and byte-for-byte asset checks pass; actual platform rendering/cache acceptance remains under N07.
