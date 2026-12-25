/** Papers taped at the top: they swing when the pointer rushes past, and come to rest. */
export function hangOn(wall: HTMLElement) {
	const papers = [...wall.querySelectorAll<HTMLElement>('[data-paper]')].map((el) => ({
		el,
		x: 0,
		a: 0,
		v: 0
	}));
	const measure = () => {
		for (const p of papers) {
			const r = p.el.getBoundingClientRect();
			p.x = r.left + r.width / 2;
		}
	};
	let raf = 0;
	let last = 0;
	let px = 0;
	const step = () => {
		let moving = false;
		for (const p of papers) {
			p.v += -p.a * 0.035;
			p.v *= 0.94;
			p.a += p.v;
			if (Math.abs(p.a) > 0.02 || Math.abs(p.v) > 0.01) moving = true;
			else p.a = p.v = 0;
			p.el.style.setProperty('--swing', `${p.a.toFixed(2)}deg`);
		}
		raf = moving ? requestAnimationFrame(step) : 0;
	};
	const onMove = (e: PointerEvent) => {
		const now = performance.now();
		const speed = now - last < 80 ? (e.clientX - px) / Math.max(8, now - last) : 0;
		last = now;
		px = e.clientX;
		if (Math.abs(speed) < 0.15) return;
		for (const p of papers) {
			const near = Math.max(0, 1 - Math.abs(p.x - e.clientX) / 190);
			p.v = Math.max(-1.1, Math.min(1.1, p.v - speed * near * 0.32));
		}
		raf ||= requestAnimationFrame(step);
	};
	measure();
	const ro = new ResizeObserver(measure);
	ro.observe(wall);
	wall.addEventListener('pointermove', onMove, { passive: true });
	return () => {
		cancelAnimationFrame(raf);
		ro.disconnect();
		wall.removeEventListener('pointermove', onMove);
	};
}
