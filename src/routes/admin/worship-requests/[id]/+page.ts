import { pageFor } from '#lib/config/pages.js'
import type { PageLoad } from './$types'

export const load: PageLoad = async ({ data }) => ({
	...data,
	pageMeta: pageFor('/admin/worship-requests/[id]', {
		label: data.request.full_name,
	}),
})
