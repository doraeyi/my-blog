<!--
	The homepage is a dry garden: ten rocks in raked gravel, one for each page.
	Moving across it rakes the sand; left alone it settles back.
-->
<script lang="ts">
	import type { HomeData } from '$lib/home';
	import { theme } from '$lib/theme.svelte';
	import { countOf, pages } from './pages';
	import { Sand, type Patch } from './sand';
	import { rocks } from './stones';

	let { home }: { home: HomeData } = $props();
	let garden: HTMLElement;
	let canvas: HTMLCanvasElement;
	let sand: Sand | undefined = $state.raw();
	let plain = $state(false);

	const byId = Object.fromEntries(pages.map((p) => [p.id, p]));

	$effect(() => {
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let s: Sand;
		try {
			s = new Sand(canvas, {
				night: document.documentElement.dataset.theme === 'dark',
				calm
			});
		} catch {
			plain = true;
			return;
		}
		const lay = () => {
			const { width: w, height: h, left, top } = garden.getBoundingClientRect();
			const tall = w < 700 && h > w;
			const short = Math.min(w, h);
			const patches = [...garden.querySelectorAll<HTMLElement>('[data-level]')].map((el): Patch => {
				const r = el.getBoundingClientRect();
				return [
					r.left - left + r.width / 2,
					r.top - top + r.height / 2,
					r.width / 2 + 8,
					r.height / 2 + 2
				];
			});
			s.lay(
				w,
				h,
				rocks.map((k) => {
					const [x, y, r] = tall ? k.tall : k.wide;
					return {
						x: x * w,
						y: y * h,
						rx: r * short * Math.sqrt(k.flat),
						ry: (r * short) / Math.sqrt(k.flat),
						turn: k.turn,
						seed: k.seed
					};
				}),
				patches
			);
		};
		lay();
		const ro = new ResizeObserver(lay);
		ro.observe(garden);
		void document.fonts?.ready.then(lay);
		document.fonts?.addEventListener('loadingdone', lay);
		sand = s;
		return () => {
			ro.disconnect();
			document.fonts?.removeEventListener('loadingdone', lay);
			sand = undefined;
			s.destroy();
		};
	});
	$effect(() => sand?.light(theme.current === 'dark'));

	function onMove(e: PointerEvent) {
		const r = garden.getBoundingClientRect();
		sand?.rake(e.clientX - r.left, e.clientY - r.top);
	}
</script>

<div
	class="garden"
	role="presentation"
	class:plain
	bind:this={garden}
	onpointermove={onMove}
	onpointerleave={() => sand?.lift()}
	onpointerup={(e) => e.pointerType !== 'mouse' && sand?.lift()}
>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	<nav aria-label="全部頁面">
		<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the page list -->
		{#each rocks as k, i (k.id)}
			{@const p = byId[k.id]}
			<a
				href={p.href}
				style="--wx:{k.wide[0]};--wy:{k.wide[1]};--wr:{k.wide[2]};--tx:{k.tall[0]};--ty:{k
					.tall[1]};--tr:{k.tall[2]};--flat:{Math.sqrt(k.flat)}"
				onpointerenter={(e) => e.pointerType === 'mouse' && sand?.point(i)}
				onpointerleave={() => sand?.point(null)}
				onfocus={() => sand?.point(i)}
				onblur={() => sand?.point(null)}
			>
				<span class="name" data-level>
					<b>{p.label}</b>{#if countOf(p.id, home)}<small>{countOf(p.id, home)}</small>{/if}
				</span>
			</a>
		{/each}
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>
	<div class="who" data-level>
		<h1>Liam</h1>
		<p>前端工程師的部落格。每塊石頭是一頁。</p>
	</div>
</div>

<style>
	.garden {
		position: relative;
		height: 100svh;
		min-height: 34rem;
		overflow: hidden;
		background: var(--sand);
		color: var(--on-sand);
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	a {
		--r: calc(var(--wr) * min(100vw, max(100svh, 34rem)));
		position: absolute;
		left: calc(var(--wx) * 100%);
		top: calc(var(--wy) * 100%);
		display: grid;
		justify-items: center;
		align-content: end;
		width: max(calc(var(--r) * 2 * var(--flat)), 5.5rem);
		padding-top: calc(var(--r) * 2 / var(--flat) + 1.1rem);
		translate: -50% calc(var(--r) / var(--flat) * -1 - 0.25rem);
	}
	.name {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		padding: 0.15rem 0.3rem;
		white-space: nowrap;
	}
	b {
		font-family: var(--font-display);
		font-size: 1.45rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		margin-right: -0.12em;
		background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat;
		transition: background-size 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	a:hover b,
	a:focus-visible b {
		background-size: 100% 1px;
	}
	small {
		font-size: 0.9rem;
	}
	.who {
		position: absolute;
		left: clamp(1.5rem, 4vw, 4rem);
		bottom: clamp(1.25rem, 5vh, 3rem);
		pointer-events: none;
	}
	h1 {
		font-family: var(--font-display);
		font-size: clamp(3rem, 6.5vw, 6rem);
		font-weight: 400;
		letter-spacing: 0.01em;
		line-height: 1;
	}
	p {
		margin-top: 0.7rem;
		font-weight: 500;
	}
	.plain canvas {
		display: none;
	}
	.plain {
		background: repeating-linear-gradient(var(--sand) 0 9px, var(--line) 9px 13px);
	}
	.plain a::before {
		content: '';
		position: absolute;
		inset: 0.25rem 0 auto;
		height: calc(var(--r) * 2 / var(--flat));
		border-radius: 48% 52% 44% 56%;
		background: #4a4c4c;
	}
	.plain :is(.name, .who) {
		background: var(--sand);
	}
	@media (max-width: 699px) and (orientation: portrait) {
		.garden {
			min-height: 44rem;
			touch-action: pan-y;
		}
		a {
			--r: calc(var(--tr) * 100vw);
			left: calc(var(--tx) * 100%);
			top: calc(var(--ty) * 100%);
			padding-top: calc(var(--r) * 2 / var(--flat) + 0.7rem);
		}
		b {
			font-size: 1.25rem;
		}
		small {
			font-size: 0.85rem;
		}
		.who {
			left: 1.25rem;
			bottom: 1rem;
		}
		h1 {
			display: none;
		}
		p {
			margin: 0;
			font-size: 0.95rem;
		}
	}
	@media (max-height: 560px) {
		b {
			font-size: 1.15rem;
		}
		h1 {
			font-size: 2.5rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		b {
			transition: none;
		}
	}
</style>
