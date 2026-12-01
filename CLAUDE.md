## Conventions

- PR titles are conventional commits with a gitmoji shortcode (`feat: :sparkles: …`, `fix: :bug: …`, `chore: :wrench: …`). PRs into `dev` are squash-merged, so the title becomes the commit the `main` deploy later reads to choose the next version (see the README's "Branches and merging").
- Every change, Renovate's included, lands on `dev` (dev.fcccanada.ca) and reaches `main` (fcccanada.ca) only through a `dev` → `main` promotion PR, merged with a **merge commit** (never squashed: a squashed promotion leaves the branches' merge-base behind, so later promotions conflict). No paired PRs to both branches. Merging to either branch deploys it; promoting is the owner's call.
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
