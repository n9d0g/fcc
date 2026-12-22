import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { formatCmsDate } from '#lib/utils.js'

afterEach(() => vi.unstubAllEnvs())

describe('formatCmsDate', () => {
	// The server runs in UTC and visitors are mostly in Toronto; both must agree.
	it.each(['UTC', 'America/Toronto', 'Asia/Manila'])(
		'shows the calendar date entered in the CMS when the clock is in %s',
		(timeZone) => {
			vi.stubEnv('TZ', timeZone)
			expect(formatCmsDate('2026-12-31')).toBe('December 31st, 2026')
			expect(formatCmsDate('2026-12-31', 'MMMM')).toBe('December')
		}
	)
})
