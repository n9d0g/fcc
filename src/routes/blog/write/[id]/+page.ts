import { pageFor } from '#lib/config/pages.js'
import type { PageLoad } from './$types'

export const load: PageLoad = async ({ data }) => ({
	...data,
	pageMeta: pageFor('/blog/write/[id]', {
		label: data.post ? 'Edit Post' : 'New Post',
	}),
})
