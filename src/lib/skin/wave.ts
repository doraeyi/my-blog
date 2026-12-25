/**
 * Type that swells around the pointer. Every letter ([data-c]) has its own
 * weight; the nearer the pointer, the heavier it gets. Chinese characters keep
 * their width at any weight, so the lines never reflow. Runs only while
 * something is moving.
 */
export function wave(root: HTMLElement, opts: { sweep?: boolean } = {}) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const letters = [...root.querySelectorAll<HTMLElement>('[data-c]')].map((el) => {
		const base = Number(el.dataset.c);
		return { el, x: 0, y: 0, base, w: base };
	});
	if (!letters.length) return;

	let box = root.getBoundingClientRect();
	let reach = 200;
	const measure = () => {
		box = root.getBoundingClientRect();
		for (const l of letters) {
			const r = l.el.getBoundingClientRect();
			l.x = r.left - box.left + r.width / 2;
			l.y = r.top - box.top + r.height / 2;
		}
		reach = Math.max(120, letters[0].el.getBoundingClientRect().height * 1.9);
	};

	let raf = 0;
	let at: { x: number; y: number } | null = null;
	let sweep = -1;
	const step = (now: number) => {
		let moving = false;
		const run = sweep >= 0 ? (now - sweep) / 1500 : 2;
		if (run > 1.3) sweep = -1;
		const front = (run * 1.3 - 0.15) * (box.width + box.height * 0.6);
		for (const l of letters) {
			let near = 0;
			if (at) near = Math.exp(-(((l.x - at.x) ** 2 + (l.y - at.y) ** 2) / reach ** 2));
			else if (sweep >= 0) near = Math.exp(-(((l.x + l.y * 0.6 - front) / (reach * 0.9)) ** 2));
			const to = l.base + (900 - l.base) * near;
			l.w += (to - l.w) * 0.2;
			if (Math.abs(to - l.w) > 2) moving = true;
			else l.w = to;
			l.el.style.fontWeight = String(Math.round(l.w));
		}
		raf = moving || sweep >= 0 ? requestAnimationFrame(step) : 0;
	};
	const wake = () => (raf ||= requestAnimationFrame(step));

	const onMove = (e: PointerEvent) => {
		box = root.getBoundingClientRect();
		at = { x: e.clientX - box.left, y: e.clientY - box.top };
		sweep = -1;
		wake();
	};
	const onLeave = () => {
		at = null;
		wake();
	};
	const start = () => {
		if (at || document.hidden) return;
		sweep = performance.now();
		wake();
	};

	measure();
	const ro = new ResizeObserver(measure);
	ro.observe(root);
	void document.fonts?.ready.then(measure);
	addEventListener('pointermove', onMove, { passive: true });
	addEventListener('pointerup', onLeave);
	addEventListener('pointercancel', onLeave);
	document.documentElement.addEventListener('pointerleave', onLeave);
	const first = opts.sweep ? setTimeout(start, 350) : 0;
	// Touch screens have no pointer to follow, so the swell passes by on its own.
	const again =
		opts.sweep && matchMedia('(hover: none)').matches ? setInterval(start, 6500) : undefined;
	return () => {
		cancelAnimationFrame(raf);
		clearTimeout(first);
		clearInterval(again);
		ro.disconnect();
		removeEventListener('pointermove', onMove);
		removeEventListener('pointerup', onLeave);
		removeEventListener('pointercancel', onLeave);
		document.documentElement.removeEventListener('pointerleave', onLeave);
	};
}
