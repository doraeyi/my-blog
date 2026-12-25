/** The fluorescent papers the specials are written on, and which one a page's name gets. */
export const PAPERS = ['yellow', 'pink', 'orange', 'green', 'white', 'red'] as const;
export type Paper = (typeof PAPERS)[number];

const OF: Record<string, Paper> = {
	posts: 'yellow',
	works: 'orange',
	shows: 'pink',
	moods: 'green',
	notes: 'white',
	setup: 'orange',
	books: 'green',
	friends: 'yellow',
	messages: 'pink',
	about: 'red'
};
export const paperFor = (id: string | undefined): Paper => OF[id ?? ''] ?? 'yellow';
