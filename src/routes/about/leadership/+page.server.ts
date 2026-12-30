import { leaders } from '#lib/server/content.js'
import { setCacheHeaders, CACHE_PRESETS } from '#lib/utils.js'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ setHeaders, url }) => {
	// Cache leadership for 1 hour, allow stale for 24 hours (bust=true to bypass)
	setCacheHeaders(setHeaders, url, ...CACHE_PRESETS.long)

	return { leaders: await leaders() }
}
