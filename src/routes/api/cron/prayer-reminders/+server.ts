import { CRON_SECRET } from '$app/env/private'
import { hasBearer } from '#lib/server/bearer.js'
import { sendPrayerReminders } from '#lib/server/prayer-reminders.js'
import { json } from '@sveltejs/kit'
import type { RequestHandler } from './$types'

// Called once a day by the Worker's Cron Trigger (src/worker/cron.ts), and again
// by .github/workflows/prayer-reminders.yml as a backup, with
// "Authorization: Bearer <CRON_SECRET>". Safe to call again; nothing is sent twice.
export const POST: RequestHandler = async ({ request }) => {
	if (!CRON_SECRET) {
		console.error('[cron] CRON_SECRET is not set')
		return json({ error: 'Not configured' }, { status: 500 })
	}
	if (!hasBearer(request, CRON_SECRET)) {
		return json({ error: 'Unauthorized' }, { status: 401 })
	}

	try {
		return json(await sendPrayerReminders())
	} catch (e) {
		console.error('[cron] prayer reminders', e)
		return json({ error: 'Could not send reminders' }, { status: 500 })
	}
}
