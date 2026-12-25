<!-- The top of a page: a strip of the same gravel with that page's own rock in it. -->
<script lang="ts">
	import { page } from '$app/state';
	import { theme } from '$lib/theme.svelte';
	import { Sand, type Patch } from './sand';
	import { rocks } from './stones';

	let { id }: { id?: string } = $props();
	let band: HTMLElement;
	let canvas: HTMLCanvasElement | undefined = $state();
	let sand: Sand | undefined = $state.raw();
	const rock = $derived(rocks.find((k) => k.id === id));

	$effect(() => {
		const k = rock;
		void page.url.pathname;
		if (!canvas) return;
		let s: Sand;
		try {
			s = new Sand(canvas, {
				night: document.documentElement.dataset.theme === 'dark',
				calm: true
			});
		} catch {
			return;
		}
		const name = (): Patch[] => {
			const el = document.querySelector('.page-name');
			const [r, b] = [el?.getBoundingClientRect(), band.getBoundingClientRect()];
			if (!r || r.top > b.bottom - 20) return [];
			const long = Math.min(r.width, 130 + (el!.textContent?.length ?? 2) * 62);
			return [[r.left - b.left + long / 2 - 20, b.height - 46, long / 2, 36]];
		};
		const lay = () => {
			const { width: w, height: h } = band.getBoundingClientRect();
			const r = Math.min(h * 0.27, w * 0.16);
			s.lay(
				w,
				h,
				k
					? [
							{
								x: w < 700 ? w * 0.8 : Math.min(w * 0.82, w / 2 + 480),
								y: h * 0.56,
								rx: r * Math.sqrt(k.flat),
								ry: r / Math.sqrt(k.flat),
								turn: k.turn,
								seed: k.seed
							}
						]
					: [],
				// The page's name, where there is one, is read off a stretch brushed level.
				name()
			);
		};
		const ro = new ResizeObserver(lay);
		ro.observe(band);
		sand = s;
		return () => {
			ro.disconnect();
			sand = undefined;
			s.destroy();
		};
	});
	$effect(() => sand?.light(theme.current === 'dark'));
</script>

<div class="band no-print" bind:this={band} aria-hidden="true">
	{#key id}<canvas bind:this={canvas}></canvas>{/key}
</div>

<style>
	.band {
		position: relative;
		height: 18rem;
		overflow: hidden;
		background: var(--sand);
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	@media (max-width: 699px) {
		.band {
			height: 15rem;
		}
	}
</style>
