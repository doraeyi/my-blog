import { onRoute } from '$lib/site-nav';

/**
 * The keyboard: which key opens which page, how the keys are laid out (Liam's
 * own Taiwanese board, Zhuyin legends included), and what's being pressed.
 */

export interface PageKey {
	/** The letter printed on the key; KeyboardEvent.code is `Key${letter}`. */
	letter: string;
	label: string;
	note: string;
	href: string;
	/** Other routes that light this key up. */
	match?: string[];
}

export const pageKeys: PageKey[] = [
	{
		letter: 'A',
		label: '關於',
		note: '我是誰、做過什麼',
		href: '/about',
		match: ['/now', '/about-site', '/history', '/english']
	},
	{
		letter: 'B',
		label: '文章',
		note: '技術文章、長文和心情',
		href: '/blog',
		match: ['/articles', '/moods', '/archive', '/board', '/stats']
	},
	{ letter: 'P', label: '作品', note: '寫過的程式和 side project', href: '/portfolio' },
	{ letter: 'W', label: '追劇', note: '最近在看的劇和電影', href: '/watch' },
	{ letter: 'N', label: '筆記', note: '短句、隨手記', href: '/thinking' },
	{ letter: 'M', label: '留言', note: '留言板，想說什麼都可以', href: '/messages' },
	{ letter: 'G', label: '裝備', note: '每天用的硬體和工具', href: '/setup' },
	{ letter: 'K', label: '書櫃', note: '讀過、在讀、想讀的書', href: '/bookshelf' },
	{ letter: 'F', label: '友站', note: '朋友的網站，也可以申請交換', href: '/friends' },
	{ letter: 'T', label: '標籤', note: '依主題找文章', href: '/tags' },
	{ letter: 'C', label: '目錄', note: '整個網站的頁面都在這裡', href: '/contents' }
];

/** The page key a path belongs to, so the bar can show it held down. */
export function keyFor(path: string): PageKey | undefined {
	return pageKeys.find((k) => [k.href, ...(k.match ?? [])].some((m) => onRoute(path, m)));
}

export const ZHUYIN: Record<string, string> = Object.fromEntries(
	[
		...'1ㄅ2ㄉ3ˇ4ˋ5ㄓ6ˊ7˙8ㄚ9ㄞ0ㄢ-ㄦQㄆWㄊEㄍRㄐTㄔYㄗUㄧIㄛOㄟPㄣAㄇSㄋDㄎFㄑGㄕHㄘJㄨKㄜLㄠ;ㄤZㄈXㄌCㄏVㄒBㄖNㄙMㄩ,ㄝ.ㄡ/ㄥ'.matchAll(
			/(.)(.)/gu
		)
	].map((m) => [m[1], m[2]])
);

/** One key: its KeyboardEvent.code, what's printed on it, and its width in units. */
export interface Slot {
	code: string;
	text: string;
	w: number;
	/** Distance from the left edge in units (the backlight's hue follows it). */
	x: number;
}

const NAMED: Record<string, string> = {
	'-': 'Minus',
	'=': 'Equal',
	'[': 'BracketLeft',
	']': 'BracketRight',
	'\\': 'Backslash',
	';': 'Semicolon',
	"'": 'Quote',
	',': 'Comma',
	'.': 'Period',
	'/': 'Slash'
};
const chars = (s: string): [string, string, number][] =>
	[...s].map((c) => [/[A-Z]/.test(c) ? `Key${c}` : /\d/.test(c) ? `Digit${c}` : NAMED[c], c, 1]);

const LAYOUT: [string, string, number][][] = [
	[['Escape', 'esc', 1], ...chars('1234567890-='), ['Backspace', '←', 2]],
	[['Tab', 'tab', 1.5], ...chars('QWERTYUIOP[]'), ['Backslash', '\\', 1.5]],
	[['CapsLock', 'caps', 1.75], ...chars("ASDFGHJKL;'"), ['Enter', 'enter', 2.25]],
	[['ShiftLeft', 'shift', 2.25], ...chars('ZXCVBNM,./'), ['ShiftRight', 'shift', 2.75]],
	[
		['ControlLeft', 'ctrl', 1.25],
		['MetaLeft', 'win', 1.25],
		['AltLeft', 'alt', 1.25],
		['Space', '', 6.25],
		['AltRight', 'alt', 1.25],
		['Fn', 'fn', 1.25],
		['ContextMenu', 'menu', 1.25],
		['ControlRight', 'ctrl', 1.25]
	]
];

export const rows: Slot[][] = LAYOUT.map((row) => {
	let x = 0;
	return row.map(([code, text, w]) => {
		const slot = { code, text, w, x };
		x += w;
		return slot;
	});
});

const SOUND = 'key-sound';
const SHORTCUTS = 'key-shortcuts';

function stored(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}
function store(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// Storage is off: the choice lasts until the page is closed.
	}
}

class Board {
	/** Codes held down right now, on the visitor's keyboard or on screen. */
	down = $state<Record<string, boolean>>({});
	/** Key clicks: off until asked for. */
	sound = $state(false);
	/** Single-letter shortcuts can be turned off (they clash with some assistive tech). */
	shortcuts = $state(true);
	help = $state(false);
	#audio: AudioContext | undefined;

	restore() {
		this.sound = stored(SOUND) === '1';
		this.shortcuts = stored(SHORTCUTS) !== '0';
	}
	toggleSound() {
		this.sound = !this.sound;
		store(SOUND, this.sound ? '1' : '0');
		this.click();
	}
	toggleShortcuts() {
		this.shortcuts = !this.shortcuts;
		store(SHORTCUTS, this.shortcuts ? '1' : '0');
	}

	press(code: string) {
		if (this.down[code]) return;
		this.down[code] = true;
		this.click(code === 'Space' || code === 'Enter');
	}
	release(code: string) {
		delete this.down[code];
	}
	releaseAll() {
		this.down = {};
	}

	/** A brown switch bottoming out: a short filtered knock over a low thud. */
	click(big = false) {
		if (!this.sound) return;
		const ctx = (this.#audio ??= new AudioContext());
		if (ctx.state === 'suspended') void ctx.resume();
		const t = ctx.currentTime;
		const len = Math.floor(ctx.sampleRate * 0.03);
		const noise = ctx.createBuffer(1, len, ctx.sampleRate);
		const data = noise.getChannelData(0);
		for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
		const src = ctx.createBufferSource();
		src.buffer = noise;
		const band = ctx.createBiquadFilter();
		band.type = 'bandpass';
		band.frequency.value = (big ? 1100 : 1900) * (0.92 + Math.random() * 0.16);
		const knock = ctx.createGain();
		knock.gain.value = 0.5;
		src.connect(band).connect(knock).connect(ctx.destination);
		src.start(t);
		const osc = ctx.createOscillator();
		osc.frequency.setValueAtTime(big ? 130 : 190, t);
		osc.frequency.exponentialRampToValueAtTime(60, t + 0.06);
		const thud = ctx.createGain();
		thud.gain.setValueAtTime(0.18, t);
		thud.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
		osc.connect(thud).connect(ctx.destination);
		osc.start(t);
		osc.stop(t + 0.08);
	}
}

export const board = new Board();
