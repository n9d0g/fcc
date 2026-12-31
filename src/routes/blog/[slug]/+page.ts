import { PAGES, pageFor } from '#lib/config/pages.js'
import { postExcerpt } from '#lib/schemas/blog.js'
import type { PageLoad } from './$types'

export const load: PageLoad = async ({ data }) => {
	const { post } = data

	return {
		...data,
		pageMeta: pageFor('/blog/[slug]', {
			label: post.title,
			title: `${post.title} | ${PAGES['/blog'].title}`,
			description: postExcerpt(post, 155),
		}),
	}
}
