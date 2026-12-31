import {
	gallery,
	optional,
	sundayMinistries,
	sundaySchoolLinks,
} from '#lib/server/content.js'
import { updatedDataFiltered } from '#lib/utils.js'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ url }) => {
	const [data, links, photos] = await Promise.all([
		sundayMinistries(),
		optional(sundaySchoolLinks(), 'sundaySchoolLinks'),
		optional(gallery(url.pathname), 'gallery'),
	])
	return {
		sundaySchoolLinks: links,
		gallery: photos,
		tBody: updatedDataFiltered(data, 'date'),
		tHeaders: [
			'Month',
			'Crawlers & Toddlers',
			'SS Grades 1-3',
			'SS Grades 4-6',
		],
	}
}
