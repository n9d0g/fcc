import { pageFor } from '#lib/config/pages.js'
import { formatSunday } from '#lib/schemas/worship-availability.js'
import type { PageLoad } from './$types'

export const load: PageLoad = async ({ data }) => ({
	...data,
	pageMeta: pageFor('/admin/worship/[id]', {
		label: formatSunday(data.service.service_date),
	}),
})
