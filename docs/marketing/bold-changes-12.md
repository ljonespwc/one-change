# Bold changes: twelve-pair marketing handoff

**Status: live and verified on staging and production, 7 December 2026.** All twelve links below are active. All 24 delivered images match the approved delivery hashes; copy, framing, private tags and feed eligibility are verified.

Lance approved these twelve original/edit pairs and the exact names, questions and eight comments in the Photo seeding chat on 7 December 2026. The collection is intended for sharing and potential advertising concepts.

## Give this to another agent

> Use OneChange’s `bold-changes-12` marketing collection. Read this handoff and `docs/marketing/bold-changes-12.json` to find the twelve live change links, original/edit image URLs, full-quality local files, exact prompts, crops, copy and photo credits. Create the requested ad or social concepts without changing the live records.

The JSON inventory is the machine-readable source. Local original and edit paths are relative to the canonical repo `/Users/lancejones/projects/one-change-comparison-app`; photos remain outside Git. Public links use ordinary UUIDs. The live image endpoints serve the complete image files; use the stored framing when recreating the approved crops.

## The twelve changes

| Photo | Name | Proposed change | Change URL |
| --- | --- | --- | --- |
| 151 | Megan | Ornamental neck and collarbone tattoo | [Open change](https://onechange.me/c/559a9995-a13b-4059-b457-ca40ba4f7579) |
| 152 | Jules | One side shaved, red curls swept across | [Open change](https://onechange.me/c/493fa771-887c-4d49-b1bd-e56bfe71d8b0) |
| 153 | Riya | Black-and-platinum split-dye hair | [Open change](https://onechange.me/c/94aef358-a141-47d0-bfcc-a6acb3e53021) |
| 154 | Vanessa | Snake tattoo up the neck | [Open change](https://onechange.me/c/c0aaaff5-4df6-4595-8924-56902719bbe4) |
| 155 | Kat | Bleached-blonde buzz cut | [Open change](https://onechange.me/c/cc4f9295-dbbd-4e29-8ba7-d3bc2a472ff3) |
| 156 | Erin | Gold upper-teeth grill | [Open change](https://onechange.me/c/fbf8862a-f255-4348-9ae2-79034b6a2b45) |
| 157 | Anna | Substantially fuller lips | [Open change](https://onechange.me/c/e6d18cd8-a508-4086-a6ba-50aebcd30ea2) |
| 158 | Simone | Icy-platinum long hair | [Open change](https://onechange.me/c/59e0e027-d733-4b4d-8505-52aa4c34d74b) |
| 159 | Denise | Vivid magenta pixie cut | [Open change](https://onechange.me/c/d71984be-4ba4-40b3-9428-b8d29f78c704) |
| 160 | Rob | One thick beard braid | [Open change](https://onechange.me/c/da1cb4c9-645a-4f4f-8587-1ab099e81d94) |
| 161 | Andre | Oversized handlebar moustache, beard removed | [Open change](https://onechange.me/c/dd42ce74-d9ee-4f80-96a8-669bffc02b76) |
| 162 | Max | Oversized black geometric eyeglasses | [Open change](https://onechange.me/c/f94e4f2d-4d95-465b-8fc6-5122c01c99e4) |

## Internal markers

- `comparisons.is_seed = 1`
- `comparisons.seed_batch = adventurous-2026-12-07`
- `comparisons.source_photo_id = 151` through `162`
- `comparisons.seed_metadata.marketing_collection = bold-changes-12`
- `comparisons.seed_metadata.marketing_candidate = true`

These fields are server-side metadata, excluded from public API responses, page copy, URLs, photo endpoints and share-card copy. The marketing marker does not change feed priority. The twelve remain unowned seeds with no account/email, a 100-opinion feed target, and zero baseline votes. They use the existing member-first rules and do not send completion emails.

Read-only selection for an operator with authorized database access:

```sql
SELECT source_photo_id, id, name, description AS question, context AS comment,
       'https://onechange.me/c/' || id AS live_change_url,
       seed_metadata
FROM comparisons
WHERE is_seed = 1
  AND seed_batch = 'adventurous-2026-12-07'
  AND json_extract(seed_metadata, '$.marketing_collection') = 'bold-changes-12'
  AND json_extract(seed_metadata, '$.marketing_candidate') = 1
ORDER BY CAST(source_photo_id AS INTEGER);
```

## Asset and copy provenance

The originals are real sourced photos; proposed changes were made with built-in ImageGen using each original as the sole reference. Names, questions and comments are fictional seed copy approved by Lance, not statements supplied by the photographed subjects. Source/artist/license links are in the JSON and database metadata. Subject permissions remain unverified. “Marketing candidate” identifies creative potential and is not an advertising-clearance determination. Do not invent releases, endorsements or real participation. No ad campaign has been published.

Original JPEGs retain their approved bytes. PNG assets have lossless WebP delivery copies, with exact-pixel and metadata preservation enabled; native original/generated files remain local. No new generation or retouching was performed for import. Both sides use the approved matching crop; 157 retains its 1.55x lip-focused framing and 160 its bottom alignment.

## Import and recovery

Private source and receipts: `private/launch-photo-review-2026-11-27/adventurous-2026-12-07/`. The frozen approved copy is `copy-approved.json`; the environment directories hold manifests, upload readbacks, import recovery bookmarks and verification records.

Prepare with `python3 scripts/prepare-adventurous-seeds.py <private-review-folder>` before release. Do not rebuild the published handoff casually: the builder intentionally marks a newly prepared inventory as unpublished. Public UUIDs persist in the private `public-ids.json` file.

Run the scoped operator with `ONECHANGE_SEED_MANIFEST_DIR=<private-review-folder>/<environment>-import node scripts/import-adventurous-seeds.mjs <mode> --env <environment>`. Modes: `validate` (local only), `check` (read-only hosted preflight), `upload`, `import`, `verify`. Validate/check precede upload/import; verify staging before production. The operator cannot apply schema migrations or delete/overwrite images. An identical import rerun skips existing rows. Use `--expect-zero-votes` only for initial verification, not after real people start voting.

For a future removal request, identify this exact batch/collection and preserve subsequent human votes. Do not restore an old database snapshot or delete other seeds. Removal requires its own user instruction.
