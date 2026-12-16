# Freedom in Christ Church

Official website and content tooling for [Freedom in Christ Church](https://fcccanada.ca) in Mississauga, ON. The site is a [SvelteKit](https://kit.svelte.dev/) app at the repo root; [Sanity Studio](https://sanity.io/) lives in `apps/cms`.

Managed with [pnpm](https://pnpm.io/) workspaces. The [GitHub Releases page](https://github.com/n9d0g/fcc/releases) is the changelog.

## Setup

You need:

- [Node.js](https://nodejs.org/) v26 (see `.node-version`)
- [pnpm](https://pnpm.io/) v12 (see `devEngines.packageManager` in `package.json`)

The [Vite+](https://viteplus.dev) global CLI, fnm and mise pick up `.node-version` automatically (nvm only reads `.nvmrc`, so run `nvm use 26` there).

Then:

```bash
git clone https://github.com/n9d0g/fcc.git
cd fcc
pnpm install
pnpm dev          # web only (https://local.fcccanada.ca)
pnpm cms:dev      # Sanity Studio (port 6969)
pnpm dev:all      # web + CMS in parallel
```

### Local HTTPS (required)

The dev server runs over HTTPS on port 443 and is meant to be opened at **https://local.fcccanada.ca**. The old `http://localhost:42069` no longer works. One-time setup:

1. Install [mkcert](https://github.com/FiloSottile/mkcert) and trust its CA with `mkcert -install`.
2. Create a cert that covers `local.fcccanada.ca` in `~/Documents/dev/.certs`, which is where [`vite.config.js`](vite.config.js) reads it from:

   ```bash
   mkdir -p ~/Documents/dev/.certs && cd ~/Documents/dev/.certs
   mkcert -cert-file cert.pem -key-file cert-key.pem localhost 127.0.0.1 ::1 local.fcccanada.ca
   ```

   If you already keep a shared cert there, regenerate it with all of its existing names plus `local.fcccanada.ca`.

3. Point the hostname at your machine:

   ```bash
   printf '127.0.0.1 local.fcccanada.ca\n::1 local.fcccanada.ca\n' | sudo tee -a /etc/hosts
   ```

If the cert files are missing, Vite falls back to plain HTTP. Port 443 needs no `sudo` on macOS; on Linux, binding to it requires extra privileges.

## Everyday commands

| Command                              | Description                                   |
| ------------------------------------ | --------------------------------------------- |
| `pnpm dev`                           | Start the website dev server                  |
| `pnpm dev:all`                       | Start website and CMS together                |
| `pnpm build`                         | Production build for Cloudflare               |
| `pnpm preview`                       | Build and run locally with Wrangler           |
| `pnpm deploy`                        | Deploy to Cloudflare (requires Wrangler auth) |
| `pnpm check`                         | Format check, lint, svelte-check and CMS tsc  |
| `pnpm format`                        | Fix formatting (`vp fmt`)                     |
| `pnpm test`                          | Unit tests, once (`vp test run`)              |
| `pnpm test:e2e`                      | Playwright tests                              |
| `pnpm cms:build` / `pnpm cms:deploy` | Build or deploy Sanity Studio                 |
| `pnpm clean` / `pnpm fresh`          | Remove artifacts and reinstall                |

## Environment variables

**Locally**, `.env` comes from the project's 1Password environment, which mounts it as a named pipe ([ADR 0002](docs/adr/0002-local-secrets-via-1password-environment.md)). `vp dev`, `vp build` and `pnpm preview` (`wrangler dev`) all read it. Don't create a `.dev.vars` file: `wrangler dev` would use it instead of `.env`. If you don't have 1Password access, copy [`.env.example`](.env.example) to `.env` and ask a maintainer for values.

[`.env.example`](.env.example) is the full list of keys. Add any new key there as well as in 1Password.

**Public** (build time): `PUBLIC_*` keys. Deploys get them from GitHub Actions secrets.

**Private** (runtime): Worker secrets in Cloudflare for deployed environments:

```bash
wrangler secret put RESEND_API_KEY
wrangler secret put TURNSTILE_SECRET_KEY
wrangler secret put SUPABASE_SERVICE_ROLE_KEY
wrangler secret put SANITY_WEBHOOK_SECRET
wrangler secret put CRON_SECRET
# repeat with --env qa for the QA environment
```

## CI, deploys and releases

### CI

Every pull request to `dev` or `main` runs [`.github/workflows/ci.yml`](.github/workflows/ci.yml), which calls [n9d0g/baseline](https://github.com/n9d0g/baseline)'s shared workflow: `pnpm check`, `pnpm test`, then `pnpm test:e2e` on chromium, firefox and webkit. It uses placeholder Supabase settings and no secrets. The deploy after a merge skips check and test when CI already passed on exactly that code.

### Branches and merging

Every change goes to `dev` in a PR, which is squash-merged (its title becomes the commit). `dev` reaches `main` through a `dev` → `main` promotion PR, merged with a **merge commit**: a squashed promotion would never move the branches' merge-base, so `dev` and `main` would drift and later promotions would conflict. No PR goes to `main` directly, and branches are deleted on merge.

### Deploys (Cloudflare Workers)

Branches map to Workers environments:

| Branch | Worker     | Live URL                                                                         | Wrangler                   |
| ------ | ---------- | -------------------------------------------------------------------------------- | -------------------------- |
| `main` | `fcc-prod` | [fcccanada.ca](https://fcccanada.ca) (`www` → apex via Cloudflare redirect rule) | `wrangler deploy`          |
| `dev`  | `fcc-qa`   | [dev.fcccanada.ca](https://dev.fcccanada.ca) (+ `workers.dev` fallback)          | `wrangler deploy --env qa` |

Before the first production deploy with custom domains, remove legacy Vercel DNS for the apex, `www`, and `*` wildcard (see cutover checklist below). Set Worker secrets on `fcc-prod` (`wrangler secret put …` without `--env`). Add a Cloudflare **Redirect Rule** so `www.fcccanada.ca` permanently redirects to `https://fcccanada.ca` with path and query preserved.

Pushes to `main` and `dev` run [`.github/workflows/deploy-web.yml`](.github/workflows/deploy-web.yml), CMS-only changes too, so every merged PR gets its version.

`fcc-prod` also sends the prayer reminders every day at 13:00 UTC, from a Cron Trigger in [`wrangler.jsonc`](wrangler.jsonc). SvelteKit can't handle one itself, so the Worker starts in [`src/worker/index.js`](src/worker/index.js), which wraps the built site. `fcc-qa` has no cron. To try it locally, run `pnpm build`, then `pnpm exec wrangler dev --test-scheduled`, and open `/__scheduled`: with a real `.env` it emails real people.

#### Production DNS cutover (before merging to `main`)

Delete in Cloudflare DNS: apex `A` (`76.76.21.21`), both `www` `A` records, both `*` wildcard `A` records, and `_domainconnect` → Vercel. Keep `crm`, `dev` (QA Worker), MX/TXT (mail and Resend), and CAA. Merge `dev` → `main` immediately after so Wrangler can attach `fcccanada.ca` and `www.fcccanada.ca`.

#### GitHub secrets

- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `PUBLIC_TURNSTILE_SITE_KEY`
- `DISCORD_WEBHOOK_URL` (optional deploy notifications)
- `SANITY_AUTH_TOKEN` (CMS Studio deploys on `main`)
- `CRON_SECRET` (the backup prayer reminders workflow; the same value as the Worker secret)
- `PUBLIC_SENTRY_DSN` and `SENTRY_AUTH_TOKEN`, with the `SENTRY_ORG` and `SENTRY_PROJECT` repository variables (optional: error reporting and source map uploads)

#### Dashboard setup

1. Add `fcccanada.ca` (and subdomains) to Cloudflare DNS.
2. Set Worker secrets per environment (see above).
3. Add auth redirect URLs in Supabase, and every hostname (plus `localhost`) to the Turnstile widget. Supabase checks its token on signup, login and resending the code, and the contact form checks it with `TURNSTILE_SECRET_KEY`, so a hostname missing from the widget can't sign in or send a message.
4. After cutover, remove domains from Vercel and disconnect Vercel Git integration.

### Releases

Each deploy of `main` versions itself from the commits the promotion brings (the squashed PR titles on `dev`; the biggest bump wins), with n9d0g/baseline's `version` and `release` actions: `feat` → minor; `fix`, `perf`, `refactor`, `build` → patch; `!` → major; anything else deploys without a new version. Once the deploy is live it tags `vX.Y.Z`, creates the GitHub Release with one line per commit, and bumps `package.json` on `main`. The [Releases page](https://github.com/n9d0g/fcc/releases) is the changelog (`CHANGELOG.md` and release-please are gone; versions continue from v3.34.0). `dev` deploys never release.

PR titles are [Conventional Commits](https://www.conventionalcommits.org/) with a gitmoji shortcode, e.g. `feat(web): :sparkles: …` or `fix(cms): :bug: …`.

### CMS deploys

Pushes to `main` that change `apps/cms/**` run the **Deploy CMS to Sanity** workflow and publish Studio to [fcc.sanity.studio](https://fcc.sanity.studio). You can also trigger a deploy manually from the Actions tab.

Set the `SANITY_AUTH_TOKEN` repository secret to a Sanity API token with **Deploy Studio** permission ([sanity.io/manage](https://www.sanity.io/manage) → API → Tokens).

## Contributing

1. Branch from `dev`, make changes, then run `pnpm check`, `pnpm test` and `pnpm build`. A pre-commit hook runs `vp check --fix` on staged files.
2. Open a pull request against `dev`, titled as a conventional commit with a gitmoji shortcode. It's squash-merged; the change reaches production through the next `dev` → `main` promotion PR (merge commit).

## Tech stack

- **Site:** SvelteKit, Svelte 5, Tailwind CSS v4, Skeleton UI
- **CMS:** Sanity Studio (`apps/cms`)
- **Auth:** Supabase
- **Hosting:** Cloudflare Workers (`@sveltejs/adapter-cloudflare`)
- **Toolchain:** [Vite+](https://viteplus.dev) (Vite, Vitest, Oxlint, Oxfmt), configured in `vite.config.js`
