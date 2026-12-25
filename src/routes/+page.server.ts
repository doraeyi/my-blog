import type { PageServerLoad } from './$types';
import { loadHome } from '$lib/server/home';

export const load: PageServerLoad = async () => ({ home: await loadHome() });
