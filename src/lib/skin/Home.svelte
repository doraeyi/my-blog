<!--
	The homepage is a watch, and it tells the time. Each hour is a page; the red
	hand swings to the one being pointed at. The links lie on the dial as text.
-->
<script lang="ts">
	import type { HomeData } from '$lib/home';
	import { theme } from '$lib/theme.svelte';
	import { clock, hours } from './hours';
	import { countOf } from './pages';
	import type { Watch } from './watch';

	let { home }: { home: HomeData } = $props();
	let desk: HTMLElement;
	let dial: HTMLElement;
	let canvas: HTMLCanvasElement;
	let watch: Watch | undefined = $state.raw();
	let ready = $state(false);
	let over: number | null = $state(null);
	let time = $state(clock());

	const latest = $derived(home.latest.find((e) => e.kind !== 'mood'));
	const watching = $derived(home.shows.find((s) => s.watching));
	/** What's behind the hour being pointed at: the newest thing there, or what the page is for. */
	const says = $derived.by(() => {
		if (over === null) return { name: '', note: '前端工程師的部落格。每個鐘點，一頁。' };
		const h = hours[over];
		const n = countOf(h.id, home);
		const note =
			h.id === 'posts' && latest
				? `最新：${latest.title}`
				: h.id === 'shows' && watching
					? `正在看《${watching.title}》`
					: h.id === 'moods' && home.mood
						? `最近：${home.mood.title}`
						: h.note;
		return { name: n ? `${h.label} ${n}` : h.label, note };
	});

	$effect(() => {
		let gone = false;
		let w: Watch | undefined;
		const lay = () => {
			const [d, f] = [desk.getBoundingClientRect(), dial.getBoundingClientRect()];
			w?.place(
				d.width,
				d.height,
				f.left - d.left + f.width / 2,
				f.top - d.top + f.height / 2,
				f.width / 2
			);
		};
		const ro = new ResizeObserver(lay);
		const onShow = () => (document.hidden ? w?.stop() : w?.start());
		void import('./watch')
			.then((m) => {
				if (gone) return;
				w = new m.Watch(canvas, {
					night: document.documentElement.dataset.theme === 'dark',
					calm: matchMedia('(prefers-reduced-motion: reduce)').matches
				});
				ro.observe(desk);
				lay();
				watch = w;
				ready = true;
			})
			// Without WebGL the drawn dial underneath stays, links and all.
			.catch(() => {});
		document.addEventListener('visibilitychange', onShow);
		const minute = setInterval(() => (time = clock()), 5000);
		return () => {
			gone = true;
			ro.disconnect();
			clearInterval(minute);
			document.removeEventListener('visibilitychange', onShow);
			watch = undefined;
			w?.destroy();
		};
	});
	$effect(() => watch?.light(theme.current === 'dark'));
	$effect(() => watch?.point(over ?? 0));
</script>

<svelte:window
	onpointermove={(e) =>
		watch?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)}
/>

<div class="desk" class:ready bind:this={desk}>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
	<nav class="dial" aria-label="全部頁面" bind:this={dial}>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the page list -->
		{#each hours as h, i (h.id)}
			{@const a = (i / 12) * Math.PI * 2}
			<a
				href={h.href}
				class:on={over === i}
				style="left:{50 + Math.sin(a) * 34.5}%;top:{50 - Math.cos(a) * 34.5}%"
				onpointerenter={(e) => e.pointerType === 'mouse' && (over = i)}
				onpointerleave={() => (over = null)}
				onfocus={() => (over = i)}
				onblur={() => (over = null)}>{h.label}</a
			>
		{/each}
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>
	<div class="who">
		<h1>Liam</h1>
		<p class="note">
			{#if says.name}<b>{says.name}</b>{/if}{says.note}
		</p>
	</div>
	<p class="time">台灣時間 <b>{time}</b></p>
</div>

<style>
	.desk {
		position: relative;
		height: 100svh;
		min-height: 36rem;
		overflow: hidden;
		background: radial-gradient(circle at 34% 22%, var(--desk-lit), var(--desk) 75%);
		color: var(--on-desk);
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		transition: opacity 0.7s;
	}
	.ready canvas {
		opacity: 1;
	}
	.dial {
		--d: max(min(76svh, 54vw), 26rem);
		position: absolute;
		left: 50%;
		top: 50%;
		width: var(--d);
		aspect-ratio: 1;
		translate: -50% -50%;
		border-radius: 50%;
		background: conic-gradient(
			from 25deg,
			#b87a60,
			#e3b299 9%,
			#b87a60 22%,
			#c4876c 45%,
			#e0ae95 59%,
			#b87a60 74%,
			#b87a60
		);
		box-shadow: 0 0 0 calc(var(--d) * 0.06) #b9bcc0;
		color: #17161a;
	}
	.ready .dial {
		background: none;
		box-shadow: none;
	}
	a {
		position: absolute;
		display: grid;
		place-items: center;
		width: calc(var(--d) * 0.145);
		min-width: 3rem;
		min-height: 2.75rem;
		translate: -50% -50%;
		font-size: calc(var(--d) * 0.0355);
		font-weight: 500;
		letter-spacing: 0.08em;
		text-indent: 0.08em;
		transition: color 0.2s;
	}
	a:hover,
	a.on {
		color: #8e1d0c;
	}
	:global([data-theme='dark']) .ready a {
		color: #a9f5d6;
		text-shadow: 0 0 0.7em rgb(110 255 200 / 0.55);
	}
	:global([data-theme='dark']) .ready a:is(:hover, .on) {
		color: #fff;
	}
	.who {
		position: absolute;
		left: clamp(1.5rem, 3.5vw, 4rem);
		bottom: clamp(1.5rem, 6vh, 4rem);
		width: min(17rem, calc(50vw - 31svh - 3rem));
		pointer-events: none;
	}
	h1 {
		font-family: var(--font-display);
		font-size: clamp(2.75rem, 5.2vw, 5rem);
		font-weight: 400;
		line-height: 1;
	}
	.note {
		text-wrap: balance;
		min-height: 5.2em;
		margin-top: 1rem;
		line-height: 1.7;
	}
	.who b {
		display: block;
		font-size: 1.2rem;
		font-weight: 500;
	}
	.time {
		position: absolute;
		right: clamp(1.5rem, 3.5vw, 4rem);
		bottom: clamp(1.5rem, 6vh, 4rem);
	}
	.time b {
		margin-left: 0.4rem;
		font-family: var(--font-display);
		font-size: 1.5rem;
		font-weight: 400;
		font-variant-numeric: tabular-nums;
	}
	@media (max-aspect-ratio: 1/1) {
		.dial {
			--d: min(86vw, 62svh);
			top: 45%;
		}
		a {
			font-size: max(0.95rem, calc(var(--d) * 0.04));
		}
		/* The strap goes under a ledge that carries the words. */
		.who {
			inset: auto 0 0;
			width: auto;
			padding: 1rem 7.5rem 1rem 1.25rem;
			background: var(--menu);
		}
		h1 {
			position: absolute;
			clip-path: inset(50%);
		}
		.note {
			min-height: 3.4em;
			margin: 0;
		}
		.time {
			right: 1.25rem;
			bottom: 1rem;
			display: grid;
			justify-items: end;
			min-height: 3.4rem;
			font-size: 0.875rem;
		}
		:global(.bar.onHome) {
			background: var(--menu);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		canvas {
			transition: none;
		}
	}
</style>
