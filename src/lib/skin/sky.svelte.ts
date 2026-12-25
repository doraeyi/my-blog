/** What's outside the window: the time in Taiwan, or the one a visitor slid to. */

/** hour, sky at the top, in the middle, at the rooftops, daylight, lit windows */
type Stop = [number, string, string, string, number, number];
const STOPS: Stop[] = [
	[0, '#0b1230', '#141d45', '#2a3365', 0.1, 0.4],
	[4.5, '#0e1638', '#1f2a5c', '#4a3f6e', 0.12, 0.15],
	[5.5, '#2f3f7e', '#8a6595', '#f3a57e', 0.4, 0.25],
	[6.5, '#5b8fd0', '#a9c7e6', '#ffdcb4', 0.8, 0.05],
	[9, '#3b8fdc', '#86c2f0', '#d6edfb', 1, 0],
	[15, '#3a86d4', '#8dc0ea', '#e2eff7', 1, 0],
	[16.8, '#5585c6', '#e6bd94', '#ffc070', 0.85, 0.08],
	[17.8, '#3f468f', '#cc6a72', '#ff9150', 0.5, 0.45],
	[18.8, '#161d4e', '#41397a', '#a3557a', 0.22, 0.9],
	[21, '#0b1230', '#161f4b', '#2f3a70', 0.12, 1],
	[24, '#0b1230', '#141d45', '#2a3365', 0.1, 0.4]
];

const mix = (a: string, b: string, t: number) =>
	'#' +
	[1, 3, 5]
		.map((i) => {
			const x = parseInt(a.slice(i, i + 2), 16);
			const y = parseInt(b.slice(i, i + 2), 16);
			return Math.round(x + (y - x) * t)
				.toString(16)
				.padStart(2, '0');
		})
		.join('');

export function lookAt(hour: number) {
	const i = Math.max(
		1,
		STOPS.findIndex((s) => s[0] >= hour)
	);
	const [a, b] = [STOPS[i - 1], STOPS[i]];
	const t = (hour - a[0]) / (b[0] - a[0]);
	const sunT = (hour - 5.4) / (18.3 - 5.4);
	const up = sunT > 0 && sunT < 1;
	const moonT = ((((hour - 18) % 24) + 24) % 24) / 12;
	return {
		top: mix(a[1], b[1], t),
		mid: mix(a[2], b[2], t),
		low: mix(a[3], b[3], t),
		day: a[4] + (b[4] - a[4]) * t,
		lit: a[5] + (b[5] - a[5]) * t,
		sun: { x: 140 + sunT * 1320, y: 560 - Math.sin(Math.PI * sunT) * 440, up },
		moon: { x: 180 + moonT * 1240, y: 420 - Math.sin(Math.PI * moonT) * 290, up: moonT < 1 }
	};
}

/** Hours and minutes in Taiwan, as a number: 15.5 is half past three. */
export function taiwanHour(now = Date.now()) {
	return (now / 3_600_000 + 8) % 24;
}

export const clock = (hour: number) => {
	const m = Math.round(hour * 60) % 1440;
	return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export function partOfDay(hour: number) {
	if (hour < 4.8) return '半夜';
	if (hour < 6.5) return '天剛亮';
	if (hour < 11) return '早上';
	if (hour < 13) return '中午';
	if (hour < 16.5) return '下午';
	if (hour < 18.5) return '傍晚';
	return '晚上';
}

class Sky {
	now = $state(taiwanHour());
	/** The hour a visitor picked; null follows the clock. */
	picked = $state<number | null>(null);
	hour = $derived(this.picked ?? this.now);
	look = $derived(lookAt(this.hour));

	tick() {
		this.now = taiwanHour();
	}
}
export const sky = new Sky();
