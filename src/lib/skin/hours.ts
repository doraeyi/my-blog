import { pages } from './pages';

/** What stands at each hour, twelve first: the ten pages, and two ways to all of it. */
const at = [
	'posts',
	'works',
	'shows',
	'moods',
	'notes',
	'setup',
	'about',
	'books',
	'friends',
	'messages'
];
export const hours = [
	...at.map((id) => pages.find((p) => p.id === id)!),
	{ id: 'contents', label: '目錄', note: '全部頁面都列在這裡', href: '/contents' },
	{ id: 'subscribe', label: '訂閱', note: '有新文章時收到信', href: '/subscribe' }
];

/** The hands' angles in Taiwan, in turns, clockwise from twelve. */
export function hands(now = Date.now()) {
	const s = (now / 1000 + 8 * 3600) % 86400;
	return {
		hour: (s / 43200) % 1,
		minute: (s / 3600) % 1,
		second: (Math.floor(s * 8) / 8 / 60) % 1
	};
}
export function clock(now = Date.now()) {
	return new Intl.DateTimeFormat('zh-TW', {
		timeZone: 'Asia/Taipei',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	}).format(now);
}
