import { gallery as pageGallery, optional } from '#lib/server/content.js'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ url }) => {
	const gallery = await optional(pageGallery(url.pathname), 'gallery')

	return {
		gallery,
	}
}
