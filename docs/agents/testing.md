# Writing tests

Read this before adding or changing a test.

## Where tests live

- **Unit tests** sit next to the module they test, as `<module>.test.ts` under `src/` (and `apps/email-worker/src/`), and run with `pnpm test` (Vitest through Vite+, once, no watch). They import from `vite-plus/test` and reach `src/lib` through `#lib/*`. `vite.config.js`'s `test.include` lists where Vitest looks.
- **Browser tests** are Playwright specs in `tests/<section>/*.spec.js`, run with `pnpm test:e2e`. They build the site and serve it with `wrangler dev` on port 8787 (`playwright.config.ts`), then check pages render. CI runs them on chromium, firefox and webkit, with placeholder Supabase settings, so a spec must not need a signed-in user or real data.
- Email templates (`src/lib/emails/*.svelte`) are tested by rendering them with `renderEmail` and checking the HTML and text. The Supabase auth templates keep snapshots; regenerate them with `pnpm test -u`, then paste the HTML into Supabase.

## The rules

1. **Test a module through what it exports,** not its helpers. A test that has to reach inside a module is a sign its interface is missing something.
2. **Swap the outside world for the in-memory stand-ins the modules already provide** (e.g. `useOutbox` in `notifier.ts`, `memoryLedger` in `send-once.ts`). Tests never call Supabase, Sanity, Resend, Turnstile or Discord, and need no secrets: `pnpm test` runs with the placeholder `PUBLIC_SUPABASE_*` values CI uses.
3. **Test a rule once,** at the module that owns it. Before adding a test, search for the rule; if a test already covers it, extend that test.
4. **Variations of a rule are one `it.each`,** with one row per distinct branch plus the boundaries.
5. **A regression test names its issue** (`… (#123)`).

## Proof

A new test earns its place when it fails without its rule. Break the rule once, watch the test fail, then restore it. Say so in the PR.
