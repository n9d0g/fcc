import { redirect } from '@sveltejs/kit'

export const load = () => {
	redirect(302, '/pdf/joi-turns-60.pdf')
}
