# Cloudflare release runbook

Lance authorized independent Cloudflare staging/production, real account email, GitHub and GoDaddy connection on 24 November 2026. Paid generation and billing remain unconnected. This file records infrastructure; SPEC.md remains the product source of truth.

## Resources

Account: `d797a92605515e2f17988d4ce8ced066` (Lance’s existing account).

| Environment | Worker | D1 database ID | Private R2 bucket |
| --- | --- | --- | --- |
| Local | one-change-local | local placeholder | one-change-local-images (emulated) |
| Staging | one-change-staging | fb313b39-17cf-4f9a-a1bb-609f305fe6e9 | one-change-staging-images |
| Production | one-change-production | 0385e20c-90bd-480a-bad4-4383d3004413 | one-change-production-images |

The hosted resources were created independently. Wanderlust was read as a reference only; none of its credentials, databases, storage, deployments or email identity is reused. Each hosted environment has its own random `AUTH_SECRET` stored directly in Cloudflare. Secret values never belong in this repository.

Staging: https://one-change-staging.lancecj-github.workers.dev
Intended production: https://onechange.me
Zone: `19fa428e3978883dc88688b8bf44c1d0` (Free domain plan).

## Deployment

Node 22.16+ and npm. Use an authenticated Wrangler session with this account. No remote operation is needed for local development.

```sh
npm ci
npm run migrations:hosted
npm test
npm run build
node tests/participation-http.mjs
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

Hosted email uses the Cloudflare `EMAIL` binding, restricted to `hello@onechange.me`, with no application email API token. Turn EMAIL_ENABLED on only after the sender verifies. Magic links and codes are sent immediately; hosted sign-in credentials never enter `local_mail`. The private development inbox requires both a loopback host and LOCAL_EMAIL=true; `/mail` and `/api/mail` are unavailable remotely.

Email change keeps the existing old-mailbox/new-mailbox checks and atomic invalidation. The notice to the previous address is an outbox entry, attempted after success and retried every five minutes. Sending is at least once: a failure after delivery but before the delivered marker can repeat a notice. Tokens and codes are not in that notice queue. No invitations or digests have been implemented.

PUBLISH_EMAILS is an explicit comma-separated pilot allowlist; empty means hosted uploads remain closed. The general media sanitization, moderation, deletion/retention and guarantee operations work in SPEC.md is still outstanding. Do not silently set a broad upload gate or claim a public launch is complete. NO_INDEX=true keeps both initial hosted environments out of search indexes. It is not access control. Remote public results/feed begin empty; local fictional inventory and Tina’s private uploads remain on the Mac.

## DNS before connection

GoDaddy DNS inspected 24 November 2026: parked apex (resolved to 15.197.148.33 and 3.33.130.190), www CNAME onechange.me, _domainconnect CNAME _domainconnect.gd.domaincontrol.com, and one _dmarc TXT record: `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;`. No mailbox MX records. Nameservers were ns67.domaincontrol.com and ns68.domaincontrol.com; DNSSEC was off. Cloudflare imported all non-authority records, including DMARC. _domainconnect was set DNS-only.

Assigned Cloudflare nameservers: brenna.ns.cloudflare.com and darl.ns.cloudflare.com. GoDaddy remains the registrar. DNS management moves to Cloudflare after delegation. Connect production by a Worker custom domain and verify HTTPS and the app; replace only obsolete parking records when required. Preserve the DMARC record while adding sender-verification records.

## Verification and rollback

For each release check `/api/health`, the homepage, a missing/closed look, `/api/mail`=404, exact-look og:url/title/image, email login and sign-out. Check owner-only results and images with separate accounts before enabling uploads. A fresh hosted feed should be empty unless genuine content or separately approved staging-only fixtures have been loaded. Smartphone inbox/native-share behavior still requires a device check.

Before a schema change use `wrangler d1 time-travel info DATABASE --env ENV --config wrangler.jsonc` and record its bookmark privately. Roll back code with `wrangler rollback VERSION_ID --name EXACT_WORKER_NAME --config wrangler.jsonc --env ENV`. Inspect `wrangler deployments list` first. Code rollback does not undo database migrations or submitted votes. Never overwrite a live database with the local one; a D1 restore can erase newer user work and needs a specific recovery decision. For a DNS problem keep the Cloudflare zone and correct the Worker route first; reverting nameservers to parked GoDaddy DNS does not restore the app.

## Current verification

24 November: 22 unit/schema checks and disposable participation/hosted HTTP suites pass. Staging first deployment f8ff4b0a-41cf-4f4f-b551-12c6a5224a10 responds HTTPS 200; health confirms database connectivity. Both remote databases have the seven clean migrations. Domain activation, sender delivery and production verification are in progress; update this section with actual outcomes.
