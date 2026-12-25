import { onRoute } from '$lib/site-nav';
import type { HomeData } from '$lib/home';

/** The pages the homepage and the bar lead to, and which routes belong to each. */
export interface SkinPage {
	id: string;
	label: string;
	note: string;
	href: string;
	match?: string[];
	/** Left out of the bar on a computer; the menu and the homepage have it. */
	minor?: boolean;
}

export const pages: SkinPage[] = [
	{
		id: 'posts',
		label: '文章',
		note: '技術文章和長文',
		href: '/blog',
		match: ['/articles', '/archive', '/board', '/stats', '/tags']
	},
	{ id: 'works', label: '作品', note: '寫過的程式和小專案', href: '/portfolio' },
	{ id: 'shows', label: '追劇', note: '最近在看的劇和電影', href: '/watch' },
	{ id: 'moods', label: '心情', note: '當下的狀態', href: '/blog?cat=mood', match: ['/moods'] },
	{ id: 'notes', label: '筆記', note: '短句、隨手記', href: '/thinking' },
	{ id: 'setup', label: '裝備', note: '每天用的硬體和工具', href: '/setup' },
	{ id: 'books', label: '書櫃', note: '讀過、在讀、想讀的書', href: '/bookshelf', minor: true },
	{ id: 'friends', label: '友站', note: '朋友的網站', href: '/friends', minor: true },
	{ id: 'messages', label: '留言', note: '想說什麼都可以', href: '/messages' },
	{
		id: 'about',
		label: '關於',
		note: '我是誰、做過什麼',
		href: '/about',
		match: ['/now', '/about-site', '/history', '/english']
	}
];

/** The page an address belongs to; the most specific match wins. */
export function pageFor(url: URL): SkinPage | undefined {
	if (url.pathname === '/blog' && url.searchParams.get('cat') === 'mood')
		return pages.find((p) => p.id === 'moods');
	return pages.find((p) =>
		[p.href.split('?')[0], ...(p.match ?? [])].some((m) => onRoute(url.pathname, m))
	);
}

/** How much is behind a page, when there is something to count. */
export function countOf(id: string, home: HomeData): string {
	const c = home.counts;
	const n: Record<string, [number, string]> = {
		posts: [c.posts, '篇'],
		works: [c.projects, '個'],
		shows: [c.shows, '部'],
		notes: [c.thoughts, '則'],
		friends: [c.friends, '站']
	};
	return n[id]?.[0] ? `${n[id][0]} ${n[id][1]}` : '';
}
