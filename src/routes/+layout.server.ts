import { torontoToday } from '#lib/schemas/worship-availability.js'
import { banner, optional } from '#lib/server/content.js'
import type { LayoutServerLoad } from './$types'

export const load: LayoutServerLoad = async ({ locals, cookies }) => {
	const [viewer, current] = await Promise.all([
		locals.viewer(),
		// Only a banner whose start/end dates include today (Toronto time)
		optional(banner(torontoToday()), 'banner'),
	])

	return {
		banner: current ?? undefined,
		user: viewer.user,
		// The rest drive the account menu and the team-only praise links
		isSuperuser: viewer.isSuperuser,
		isBlogAuthor: viewer.isBlogAuthor,
		isWorshipMember: viewer.isWorshipMember,
		roles: viewer.roles,
		cookies: cookies.getAll(),
	}
}
