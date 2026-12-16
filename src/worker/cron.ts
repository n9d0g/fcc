type Site<Env, Context> = {
	fetch(request: Request, env: Env, ctx: Context): Response | Promise<Response>
}

/**
 * Calls the site's own /api/cron/prayer-reminders, as the GitHub workflow
 * does, without leaving the Worker. Throws when it fails, so Cloudflare
 * records the cron run as an error.
 */
export async function sendDueReminders<
	Env extends { CRON_SECRET?: string },
	Context,
>(site: Site<Env, Context>, env: Env, ctx: Context) {
	const response = await site.fetch(
		new Request('https://fcccanada.ca/api/cron/prayer-reminders', {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${env.CRON_SECRET}`,
				'Content-Type': 'application/json',
			},
			body: '{}',
		}),
		env,
		ctx
	)
	const result = await response.text()
	if (!response.ok)
		throw new Error(`Prayer reminders failed: ${response.status} ${result}`)
	console.log('[cron] prayer reminders', result)
}
