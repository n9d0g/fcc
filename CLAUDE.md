## Conventions

- PR titles are conventional commits with a gitmoji shortcode (`feat: :sparkles: …`, `fix: :bug: …`, `chore: :wrench: …`). PRs are squash-merged, so the title becomes the commit the `main` deploy reads to choose the next version (see the README's "CI, deploys and releases").
- Changes land on `dev` (dev.fcccanada.ca) first, then on `main` (fcccanada.ca). Merging to either deploys it. Renovate opens its PRs against `dev`.
- `pnpm-workspace.yaml` pins `vite-plus` and the `vite` alias together in its catalog; move them as one.
- Secrets come from the 1Password Environment mounted as `.env` (ADR-0002). Never create `.dev.vars` or commit a value.
- Never apply Supabase migrations, deploy the CMS or email worker by hand, or change a dashboard: see the "Leave alone" list in `docs/agents/monthly-check.md`.

## Agent skills

### Issue tracker

Issues live in GitHub Issues on n9d0g/fcc, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Testing

Before adding or changing a test, read `docs/agents/testing.md` (unit tests next to their module with in-memory stand-ins, Playwright specs in `tests/`).

### Monthly check

Repo-specific items for the monthly maintenance run (alongside the shared checklist). See `docs/agents/monthly-check.md`. The repo follows [n9d0g/baseline](https://github.com/n9d0g/baseline)'s `baseline.md`.
