# Monthly check: fcc

The repo-specific part of the monthly check. The shared checklist covers Renovate PRs, runtime pins, free-plan headroom, secret expiry, docs drift, knip, stale branches and triage.

Renovate opens its PRs against `dev` (`baseBranchPatterns` in `renovate.json`). They reach production only through the usual `dev` → `main` promotion PR.

## Extra checks

- **Dep bumps promoted to `main`.** After merging the Renovate PRs into `dev` and the QA deploy passing, see what `main` is missing: `gh api repos/n9d0g/fcc/compare/main...dev --jq '.ahead_by, [.commits[].commit.message | split("\n")[0]]'`. Report it; the promotion PR is the owner's call.
- **Deploys green on both branches.** `gh run list -R n9d0g/fcc --workflow deploy-web.yml --limit 6` and `--workflow deploy-cms.yml --limit 3`. A failed run on `dev` or `main` since last month is a finding.
- **Prayer reminders cron still firing.** The Cron Trigger on `fcc-prod` sends them at 13:00 UTC. In the Cloudflare dashboard, its recent events (fcc-prod → Settings → Trigger Events) should show one success a day; "Exceeded CPU" is a finding. The GitHub workflow is the backup: `gh run list -R n9d0g/fcc --workflow prayer-reminders.yml --limit 31` should show one successful scheduled run a day. GitHub disables scheduled workflows after 60 days with no repo activity, so a gap or `disabled_inactivity` (`gh workflow list -R n9d0g/fcc --all`) is a finding.
- **Releases cut.** `gh release list -R n9d0g/fcc --limit 3`: a `main` deploy that merged a `feat`/`fix` PR since last month should have its Release, and `package.json` on `main` should carry the latest tag's version.
- **Supabase migrations applied.** Every file in `supabase/migrations/` should exist in both the production and QA projects. The Supabase GitHub integration is connected (the "Supabase Preview" check on PRs) but skips, since there's no `supabase/config.toml`, so nothing applies them automatically. Compare by hand: list the files, then in each project's SQL editor run `select version from supabase_migrations.schema_migrations order by version;` (or check the objects a recent migration creates). Report anything missing; don't apply it.
- **CMS still builds.** `vp run cms#build` after the Renovate PRs land (Sanity majors are the usual breakers). `vp run cms#check` already runs in CI.
- **Email worker.** `apps/email-worker` deploys by hand only (`pnpm email:deploy`). If `git log --since="1 month ago" -- apps/email-worker` shows changes, note that they may not be live.
- **Wrangler compatibility dates in step.** `wrangler.jsonc`, `wrangler.adapter.jsonc` and `apps/email-worker/wrangler.jsonc` should carry the same `compatibility_date`.

## Fixes the run may make itself

Open these as a PR to `dev` (squash-merged, CI green first). They reach `main` with the next promotion, never through a PR of their own:

- Bump `compatibility_date` in both `wrangler.jsonc` files and `wrangler.adapter.jsonc` together, then `vp run cf-typegen` to refresh `worker-configuration.d.ts`.
- Bump pinned Actions versions (`actions/checkout`, `voidzero-dev/setup-vp`) consistently across `.github/workflows/`.
- Re-enable the prayer reminders workflow if GitHub disabled it for inactivity: `gh workflow enable prayer-reminders.yml -R n9d0g/fcc`. Then trigger it once with `gh workflow run prayer-reminders.yml -R n9d0g/fcc` (safe: it never sends a reminder twice).
- Fix `svelte-check` warnings and lint drift that a dependency bump introduced, when the fix is local and obvious.

## Leave alone

Report these instead of acting:

- Merging `dev` into `main` (the promotion PR deploys production; it's merged with a merge commit, never squashed).
- Applying Supabase migrations, or changing anything in the Supabase, Cloudflare, Sanity or Resend dashboards.
- `pnpm email:deploy`, `pnpm cms:deploy`, `wrangler deploy`, and `wrangler secret put`.
- Anything under `supabase/scripts/` (run by hand only; `clear-songs.sql` deletes data).
- Rotating `CRON_SECRET` or the Turnstile keys: each lives in more than one place (GitHub, Cloudflare, Supabase, 1Password).
