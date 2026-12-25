/** What every homepage draws from (loaded by $lib/server/home). */
export interface HomeEntry {
	title: string;
	href: string;
	date: Date;
	kind: 'blog' | 'article' | 'mood';
	kindLabel: string;
	excerpt: string;
}

export interface HomeData {
	/** Newest writing of every kind. */
	latest: HomeEntry[];
	mood: HomeEntry | null;
	/** What's on now first, then the last few finished. */
	shows: { title: string; href: string; poster: string | null; watching: boolean }[];
	projects: { name: string; description: string; href: string; stars: number }[];
	gear: { name: string; spec: string; photo: string }[];
	thought: { body: string; date: Date } | null;
	friends: { name: string; url: string }[];
	counts: { posts: number; shows: number; projects: number; friends: number; thoughts: number };
}
