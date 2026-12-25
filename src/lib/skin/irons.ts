/**
 * The grilles: one motif per page, drawn in a 100×100 box. The bars that hold
 * a motif run far past the box, so a pane of any shape is filled to its frame.
 */
const FAR = 2400;
const ray = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}L${x2} ${y2}`;
const hold = (top = 0, right = 100, bottom = 100, left = 0) =>
	ray(50, top, 50, -FAR) +
	ray(50, bottom, 50, FAR) +
	ray(left, 50, -FAR, 50) +
	ray(right, 50, FAR, 50);

/** Around every motif: a square of thin bar, scrolls in its corners, and stays out to the frame. */
const steps = [-17, 5, 27, 73, 95, 117];
const stays = steps
	.map(
		(n) => ray(n, -17, n, -FAR) + ray(n, 117, n, FAR) + ray(-17, n, -FAR, n) + ray(117, n, FAR, n)
	)
	.join('');
const curl = (x: number, y: number, h: number, v: number) =>
	`M${x} ${y + v * 24}c0 ${v * -15} ${h * 15} ${v * -17} ${h * 16} ${v * -7}c0 ${v * 6} ${h * -9} ${v * 6} ${h * -8} 0M${x + h * 24} ${y}c${h * -15} 0 ${h * -17} ${v * 15} ${h * -7} ${v * 16}c${h * 6} 0 ${h * 6} ${v * -9} 0 ${v * -8}`;
export const lattice =
	'M-17 -17H117V117H-17Z' +
	stays +
	curl(-17, -17, 1, 1) +
	curl(117, -17, -1, 1) +
	curl(-17, 117, 1, -1) +
	curl(117, 117, -1, -1);

const ring = (x: number, y: number, r: number) =>
	`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

export const irons: Record<string, string> = {
	posts:
		'M50 24C38 12 18 12 4 18V82C18 76 38 76 50 88C62 76 82 76 96 82V18C82 12 62 12 50 24V88M15 36C24 33 34 35 40 40M15 54C24 51 34 53 40 58M85 36C76 33 66 35 60 40M85 54C76 51 66 53 60 58' +
		hold(24, 96, 88, 4),
	works:
		'M30 16L2 50L30 84M70 16L98 50L70 84M61 6L39 94' +
		ray(2, 50, -FAR, 50) +
		ray(98, 50, FAR, 50) +
		ray(61, 6, 61, -FAR) +
		ray(39, 94, 39, FAR),
	shows:
		'M6 26H94V88H6ZM28 4L50 26L72 4M41 42V72L67 57Z' +
		ray(28, 4, 28, -FAR) +
		ray(72, 4, 72, -FAR) +
		ray(22, 88, 22, FAR) +
		ray(78, 88, 78, FAR) +
		ray(6, 57, -FAR, 57) +
		ray(94, 57, FAR, 57),
	moods:
		'M50 92C8 62 0 42 7 26C16 7 41 9 50 32C59 9 84 7 93 26C100 42 92 62 50 92ZM50 32C52 54 32 58 28 45C26 36 37 33 39 41M50 32C48 54 68 58 72 45C74 36 63 33 61 41' +
		hold(32, 96, 92, 4),
	notes:
		'M10 90L18 64L68 12L88 32L36 82ZM56 24L76 44M18 64L36 82M54 90H94' +
		ray(78, 22, 78, -FAR) +
		ray(10, 90, 10, FAR) +
		ray(94, 90, FAR, 90) +
		ray(18, 64, -FAR, 64) +
		ray(74, 90, 74, FAR),
	setup:
		'M50 8C26 8 22 28 22 44V60C22 80 34 94 50 94C66 94 78 80 78 60V44C78 28 74 8 50 8ZM22 46H78M50 24V36' +
		hold(8, 78, 94, 22),
	books:
		'M4 10H24V90H4ZM24 26H46V90H24ZM54 28L73 22L96 84L77 90ZM4 26H24M24 74H46M58 40L77 34' +
		ray(14, 10, 14, -FAR) +
		ray(63, 25, 63, -FAR) +
		ray(4, 90, -FAR, 90) +
		ray(4, 90, FAR, 90),
	friends: ring(32, 50, 30) + ring(68, 50, 30) + 'M50 34L60 50L50 66L40 50Z' + hold(34, 98, 66, 2),
	messages:
		'M4 12H96V66H48L26 90V66H4ZM24 32H76M24 46H58' +
		ray(50, 12, 50, -FAR) +
		ray(26, 90, 26, FAR) +
		ray(4, 39, -FAR, 39) +
		ray(96, 39, FAR, 39),
	about:
		ring(50, 28, 22) +
		'M8 94C8 66 28 58 50 58C72 58 92 66 92 94Z' +
		ray(50, 6, 50, -FAR) +
		ray(50, 94, 50, FAR) +
		ray(8, 94, -FAR, 94) +
		ray(92, 94, FAR, 94)
};
export const ironFor = (id: string | undefined) => irons[id ?? ''] ?? irons.friends;
