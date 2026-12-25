/** The view: apartment blocks with their sheds, tanks and washing, always the same ones. */
const seeded = (s: number) => () => {
	s = (s * 16807) % 2147483647;
	return s / 2147483647;
};
const WALLS = [
	'#d8c3ab',
	'#c9b09a',
	'#b7c5c0',
	'#d69e88',
	'#e8dfd0',
	'#a9b9bb',
	'#c4887a',
	'#cfc9a8'
];
const SHEDS = ['#2f8a74', '#c04a3a', '#3a72ad', '#4b9c86'];

export interface Block {
	x: number;
	y: number;
	w: number;
	wall: string;
	shed: { x: number; w: number; h: number; c: string } | null;
	tank: number | null;
	mast: number | null;
	panes: { x: number; y: number; w: number; h: number; g: number; ac: boolean }[];
}

function row(seed: number, base: number, rise: number, wide: number, pane: number): Block[] {
	const r = seeded(seed);
	const out: Block[] = [];
	for (let x = -60; x < 1680;) {
		const w = Math.round(wide * (0.75 + r() * 0.6));
		const y = Math.round(base - rise * r());
		const cols = Math.max(2, Math.floor(w / (pane * 1.75)));
		const gap = w / cols;
		const panes = [];
		for (let py = y + pane * 0.8; py < 900; py += pane * 1.7)
			for (let c = 0; c < cols; c++)
				panes.push({
					x: Math.round(x + c * gap + (gap - pane) / 2),
					y: Math.round(py),
					w: pane,
					h: Math.round(pane * 0.85),
					g: Math.floor(r() * 5),
					ac: r() > 0.72
				});
		const shedW = w * (0.45 + r() * 0.35);
		const left = r() > 0.5;
		out.push({
			x,
			y,
			w,
			wall: WALLS[Math.floor(r() * WALLS.length)],
			shed:
				r() > 0.35
					? {
							x: left ? x + 4 : x + w - shedW - 4,
							w: shedW,
							h: pane * 1.25,
							c: SHEDS[Math.floor(r() * SHEDS.length)]
						}
					: null,
			tank: r() > 0.3 ? (left ? x + w - pane * 1.1 : x + pane * 0.2) : null,
			mast: r() > 0.5 ? x + w * (0.3 + r() * 0.4) : null,
			panes
		});
		x += w + (r() > 0.7 ? 14 : 0);
	}
	return out;
}

export const far = row(77, 640, 110, 100, 17);
export const near = row(41, 770, 90, 210, 40);
export const stars = (() => {
	const r = seeded(9);
	return Array.from({ length: 70 }, () => ({ x: r() * 1600, y: r() * 480, r: 0.8 + r() * 1.5 }));
})();
/** The washing on the line: shirts, a towel, trousers. */
export const washing = [
	'#f7f4ee',
	'#e2574c',
	'#f5c542',
	'#4d8fd6',
	'#f7f4ee',
	'#6bb58f',
	'#f0a3b5'
];
