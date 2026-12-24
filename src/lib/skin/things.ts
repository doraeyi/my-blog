/** What's in the pocket. Each thing is a page; the order is the tab order. */
export interface Thing {
	id: 'badge' | 'receipt' | 'ticket' | 'keys' | 'candy' | 'notebook' | 'note' | 'phone' | 'card';
	/** The page, in plain words. */
	label: string;
	/** What the object is, and what you'll find. */
	what: string;
	href: string;
	/** Size at full scale, in px. */
	w: number;
	h: number;
	match?: string[];
}

export const things: Thing[] = [
	{
		id: 'badge',
		label: '關於我',
		what: '一張員工證：我是誰、做過什麼',
		href: '/about',
		w: 216,
		h: 316,
		match: ['/now', '/about-site', '/history', '/english']
	},
	{
		id: 'receipt',
		label: '文章',
		what: '一張發票：最近寫的每一篇',
		href: '/blog',
		w: 236,
		h: 350,
		match: ['/articles', '/archive', '/board', '/stats', '/tags']
	},
	{
		id: 'ticket',
		label: '追劇',
		what: '一張票根：在看的和看完的',
		href: '/watch',
		w: 356,
		h: 168
	},
	{
		id: 'keys',
		label: '作品',
		what: '一串鑰匙：我的 side project',
		href: '/portfolio',
		w: 236,
		h: 250
	},
	{
		id: 'candy',
		label: '心情',
		what: '一顆糖：當天的心情',
		href: '/blog?cat=mood',
		w: 236,
		h: 116
	},
	{
		id: 'notebook',
		label: '筆記',
		what: '一本小冊子：隨手記的東西',
		href: '/thinking',
		w: 176,
		h: 240
	},
	{ id: 'note', label: '留言', what: '一張紙條：換你寫給我', href: '/messages', w: 206, h: 190 },
	{
		id: 'phone',
		label: '裝備',
		what: '我的手機：每天在用的東西',
		href: '/setup',
		w: 146,
		h: 278,
		match: ['/bookshelf']
	},
	{ id: 'card', label: '友站', what: '別人給的名片：朋友的網站', href: '/friends', w: 268, h: 156 }
];

const AREA = things.reduce((sum, t) => sum + t.w * t.h, 0);

/** Scale everything so the lot takes up `share` of the pocket, whatever its size. */
export function fit(box: HTMLElement, share: number) {
	const u = Math.sqrt((box.clientWidth * box.clientHeight * share) / AREA);
	const scale = Math.min(1.35, Math.max(0.36, u));
	box.style.setProperty('--u', scale.toFixed(3));
	box.classList.toggle('small', scale < 0.62);
}
