import { pages } from './pages';

/**
 * Ten volumes in one indigo, dipped fewer or more times: the dye runs from pale
 * to nearly black along the shelf. Widths differ the way books do.
 */
const dye: Record<string, [cloth: string, thick: number, tall: number]> = {
	posts: ['#46708f', 1.32, 1],
	works: ['#3f6988', 1.08, 0.965],
	shows: ['#3b6686', 1.24, 1],
	moods: ['#345b7c', 0.86, 0.93],
	notes: ['#2d5071', 0.9, 0.965],
	setup: ['#274564', 1.12, 1],
	books: ['#213a57', 1, 0.94],
	friends: ['#1c304a', 0.84, 0.965],
	messages: ['#17273d', 0.98, 1],
	about: ['#121e30', 1.2, 0.975]
};

export const volumes = Object.entries(dye).map(([id, [cloth, thick, tall]]) => ({
	...pages.find((p) => p.id === id)!,
	cloth,
	thick,
	tall
}));
export type Volume = (typeof volumes)[number];

/** The cloth a page is bound in; pages outside the ten take the darkest. */
export const clothOf = (id?: string) => volumes.find((v) => v.id === id)?.cloth ?? '#17273d';
