import type { PageLoad } from './$types'

export const load: PageLoad = async ({ data }) => {
	return {
		...data,
		tHead: ['Song Name', 'Artist', 'Times Played', 'Spotify'],
	}
}
