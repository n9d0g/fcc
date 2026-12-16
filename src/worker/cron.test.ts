import { expect, it } from 'vite-plus/test'
import { hasBearer } from '#lib/server/bearer.js'
import { sendDueReminders } from './cron'

const env = { CRON_SECRET: 'test-secret' }

it("calls the site's reminders endpoint with the cron secret (#508)", async () => {
	const calls: Request[] = []
	const site = {
		fetch(request: Request) {
			calls.push(request)
			return Response.json({ checked: 0, sent: [] })
		},
	}
	await sendDueReminders(site, env, {})
	expect(calls.map((r) => [r.method, new URL(r.url).pathname])).toEqual([
		['POST', '/api/cron/prayer-reminders'],
	])
	expect(hasBearer(calls[0], env.CRON_SECRET)).toBe(true)
})

it('fails the cron run when the site answers with an error (#508)', async () => {
	const site = { fetch: () => new Response('nope', { status: 500 }) }
	await expect(sendDueReminders(site, env, {})).rejects.toThrow('500 nope')
})
