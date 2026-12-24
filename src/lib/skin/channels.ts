import { onRoute } from '$lib/site-nav';

/** The channels: each one is a page, on the number printed on the remote. */
export interface Channel {
	no: number;
	/** The page's plain name, on the remote and in the menus. */
	label: string;
	/** The kind of channel it's dressed up as. */
	station: string;
	href: string;
	/** Other routes that belong to it. */
	match?: string[];
}

export const channels: Channel[] = [
	{
		no: 1,
		label: '關於',
		station: '人物專訪',
		href: '/about',
		match: ['/now', '/about-site', '/history', '/english']
	},
	{
		no: 2,
		label: '文章',
		station: '技術新聞台',
		href: '/blog',
		match: ['/articles', '/moods', '/archive', '/board', '/stats', '/tags']
	},
	{ no: 3, label: '作品', station: '購物台', href: '/portfolio' },
	{ no: 4, label: '追劇', station: '戲劇台', href: '/watch' },
	{ no: 5, label: '心情', station: '氣象台', href: '/blog?cat=mood' },
	{ no: 6, label: '筆記', station: '深夜廣播', href: '/thinking' },
	{ no: 7, label: '留言', station: '叩應現場', href: '/messages' },
	{ no: 8, label: '裝備', station: '開箱台', href: '/setup', match: ['/bookshelf'] },
	{ no: 9, label: '友站', station: '聯播網', href: '/friends' },
	{ no: 0, label: '目錄', station: '節目表', href: '/contents' }
];

export function channelFor(url: URL): Channel | undefined {
	if (url.pathname.startsWith('/moods') || url.search === '?cat=mood') return channels[4];
	return channels.find((c) => [c.href, ...(c.match ?? [])].some((m) => onRoute(url.pathname, m)));
}
