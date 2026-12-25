<!--
	The homepage is a set of ten cloth-bound books, one for each page. The foil on
	their spines catches the light as the pointer moves; a book slides out when
	it's pointed at. On a phone they lie in a pile.
-->
<script lang="ts">
	import type { HomeData } from '$lib/home';
	import { theme } from '$lib/theme.svelte';
	import { countOf } from './pages';
	import type { Shelf, Spot } from './shelf';
	import { volumes } from './volumes';

	let { home }: { home: HomeData } = $props();
	let room: HTMLElement;
	let caption: HTMLElement;
	let canvas: HTMLCanvasElement;
	let shelf: Shelf | undefined = $state.raw();
	let spots: Spot[] = $state.raw([]);
	let over: number | null = $state(null);

	const latest = $derived(home.latest.find((e) => e.kind !== 'mood'));
	const watching = $derived(home.shows.find((s) => s.watching));
	const says = $derived.by(() => {
		if (over === null) return null;
		const v = volumes[over];
		if (v.id === 'posts' && latest) return `最新一篇：${latest.title}`;
		if (v.id === 'shows' && watching) return `正在看《${watching.title}》`;
		if (v.id === 'moods' && home.mood) return `最近一則：${home.mood.title}`;
		return v.note;
	});

	$effect(() => {
		let gone = false;
		let s: Shelf | undefined;
		let pile: boolean | undefined;
		const lay = () => {
			if (!s) return;
			const { width: w, height: h } = room.getBoundingClientRect();
			const lying = h > w * 1.05;
			if (lying !== pile) s.bind((pile = lying));
			spots = s.place(w, h, caption.offsetHeight + (lying ? 14 : 22));
		};
		const ro = new ResizeObserver(lay);
		// The titles are drawn onto the cloth, so the face has to be here first;
		// after two seconds they're cut in whatever there is.
		const face = Promise.race([
			(async () => {
				while (![...document.fonts].some((f) => f.family.includes('Noto Serif TC')))
					await new Promise((r) => setTimeout(r, 80));
				const words = volumes.map((v) => v.label).join('') + '0123456789篇個部則站';
				await Promise.all(
					[500, 600].map((w) => document.fonts.load(`${w} 20px 'Noto Serif TC'`, words))
				);
			})(),
			new Promise((r) => setTimeout(r, 2500))
		]);
		void Promise.all([import('./shelf'), face])
			.then(([m]) => {
				if (gone) return;
				s = new m.Shelf(
					canvas,
					volumes,
					volumes.map((v) => countOf(v.id, home)),
					{
						night: document.documentElement.dataset.theme === 'dark',
						calm: matchMedia('(prefers-reduced-motion: reduce)').matches
					}
				);
				lay();
				ro.observe(room);
				ro.observe(caption);
				shelf = s;
			})
			// Without WebGL the plain spines underneath stay, links and all.
			.catch(() => {});
		return () => {
			gone = true;
			ro.disconnect();
			shelf = undefined;
			s?.destroy();
		};
	});
	$effect(() => {
		shelf?.light(theme.current === 'dark');
		shelf?.nudge();
	});
	$effect(() => {
		shelf?.point(over);
		shelf?.nudge();
	});
</script>

<svelte:window
	onpointermove={(e) => {
		shelf?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
		shelf?.nudge();
	}}
/>

<div class="room" class:bound={shelf} bind:this={room}>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	<nav aria-label="全部頁面">
		<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the page list -->
		{#each volumes as v, i (v.id)}
			{@const s = spots[i]}
			<a
				href={v.href}
				style="--cloth:{v.cloth};--thick:{v.thick};--tall:{v.tall};{s
					? `left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px`
					: ''}"
				onpointerenter={(e) => e.pointerType === 'mouse' && (over = i)}
				onpointerleave={() => (over = null)}
				onfocus={() => (over = i)}
				onblur={() => (over = null)}><span>{v.label}</span></a
			>
		{/each}
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>
	<div class="caption" bind:this={caption}>
		<h1>Liam</h1>
		<p>{says ?? '前端工程師的部落格，一共十冊。'}</p>
	</div>
</div>

<style>
	.room {
		position: relative;
		height: 100svh;
		min-height: 34rem;
		overflow: hidden;
		background: linear-gradient(var(--wall-lit), var(--wall) 82%);
		color: var(--on-wall);
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	nav {
		position: absolute;
		inset: 6rem 7% 8.5rem;
		display: flex;
		align-items: end;
		gap: 2px;
	}
	a {
		flex: var(--thick) 1 0;
		height: calc(var(--tall) * 100%);
		padding-top: 18%;
		background: var(--cloth);
		color: #f0d9a8;
		font-family: var(--font-display);
		font-size: clamp(1.2rem, 3vw, 2.6rem);
		font-weight: 600;
	}
	a span {
		display: block;
		margin-inline: auto;
		writing-mode: vertical-rl;
		letter-spacing: 0.2em;
	}
	/* Once the books are there, the links are only the places to press. */
	.bound nav {
		inset: 0;
		display: block;
	}
	.bound a {
		position: absolute;
		padding: 0;
		background: none;
	}
	.bound span {
		position: absolute;
		clip-path: inset(50%);
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}
	.caption {
		position: absolute;
		inset: auto 7% 0;
		display: flex;
		align-items: baseline;
		gap: 0 2rem;
		padding-block: 0.5rem clamp(1.25rem, 4.5vh, 2.75rem);
		pointer-events: none;
	}
	h1 {
		font-family: var(--font-display);
		font-size: clamp(2.25rem, 4vw, 3.75rem);
		font-weight: 500;
		line-height: 1;
	}
	p {
		overflow: hidden;
		font-size: 1.1rem;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	@media (max-aspect-ratio: 20/21) {
		.room {
			min-height: 42rem;
		}
		nav {
			inset: 4.5rem 5% 4.5rem;
			flex-direction: column;
			align-items: stretch;
		}
		a {
			display: grid;
			align-items: center;
			height: auto;
			padding: 0 12%;
		}
		a span {
			margin: 0;
			writing-mode: initial;
		}
		.caption {
			inset-inline: 1.25rem;
			justify-content: center;
			padding-bottom: 1.1rem;
		}
		h1 {
			position: absolute;
			clip-path: inset(50%);
		}
	}
	@media (max-height: 560px) {
		h1 {
			font-size: 1.75rem;
		}
	}
</style>
