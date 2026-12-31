// @ts-nocheck: this imports the built site. tsconfig.json leaves the file out
// too, or `pnpm check` would check the whole build output after a local build.
//
// The Worker's entry: the site SvelteKit builds, plus a Cron Trigger, which
// SvelteKit has no hook for. wrangler.jsonc points here, and
// wrangler.adapter.jsonc tells the adapter where to write the site's part.
import site from '../../.svelte-kit/cloudflare/_worker.js'
import { sendDueReminders } from './cron'

export default {
	...site,
	scheduled: (_controller, env, ctx) => sendDueReminders(site, env, ctx),
}
