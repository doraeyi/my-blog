<!-- A frame-rate guard that switches slow devices to light-effects mode (data-lite). -->
<script lang="ts">
	// Frame-rate guard: watch ~3s of frames after load; if this device can't hold
	// ~45fps, switch the site to light-effects mode (data-lite) and remember it.
	$effect(() => {
		const root = document.documentElement;
		if (root.dataset.lite === '1') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const frames: number[] = [];
		let last = 0;
		let raf = 0;
		const startAt = performance.now() + 800; // skip the very first paint burst
		const tick = (t: number) => {
			if (document.hidden) return; // a background tab isn't a fair measurement
			if (t > startAt) {
				if (last) frames.push(t - last);
				last = t;
			}
			if (frames.length < 180) {
				raf = requestAnimationFrame(tick);
				return;
			}
			const sorted = [...frames].sort((a, b) => a - b);
			const median = sorted[Math.floor(sorted.length / 2)];
			if (median > 22) {
				root.dataset.lite = '1';
				try {
					localStorage.setItem('fx-lite', '1');
				} catch {
					// storage blocked — the guard simply runs again next visit
				}
			}
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});
</script>
