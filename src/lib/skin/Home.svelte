<!--
	The homepage is a jeans pocket: everything Liam carries drops in, and every
	thing is a page. Grab them, throw them, or just click one. Without scripts or
	with reduced motion they're laid out flat instead.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import type { HomeData } from '$lib/home';
	import type { Heap } from './heap';
	import Stitch from './Stitch.svelte';
	import ThingArt from './Thing.svelte';
	import { fit, things, type Thing } from './things';

	let { home }: { home: HomeData } = $props();

	let box: HTMLElement;
	let live = $state(false);
	let flat = $state(false);
	let near = $state<Thing | null>(null);
	let heap: Heap | undefined;

	const flatShare = () => (box.clientWidth < 700 ? 0.44 : 0.36);
	function layFlat() {
		flat = true;
		fit(box, flatShare());
	}

	$effect(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			layFlat();
			const ro = new ResizeObserver(() => fit(box, flatShare()));
			ro.observe(box);
			return () => ro.disconnect();
		}
		let gone = false;
		void import('./heap')
			.then(async ({ startHeap }) => {
				if (gone) return;
				// The class changes the sizes, so it has to be in place before they're measured.
				live = true;
				await tick();
				heap = startHeap(box, [...box.querySelectorAll<HTMLElement>('.thing')]);
			})
			.catch(() => {
				live = false;
				layFlat();
			});
		return () => {
			gone = true;
			heap?.stop();
		};
	});
</script>

<div class="jeans">
	<svg class="seams" aria-hidden="true">
		<line x1="0" x2="100%" y1="14" y2="14" /><line x1="0" x2="100%" y1="26" y2="26" />
	</svg>
	<div class="says">
		<h1><Stitch text="Liam 的口袋" /></h1>
		<p aria-live="polite">
			{#if near}<b>{near.label}</b
				>{near.what}{:else}口袋裡每樣東西都是一頁。點一下進去看，也可以抓起來丟。{/if}
		</p>
	</div>
	<div class="pocket">
		<svg class="shape" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
			<path class="cut" d="M0 0H1000V930L500 1000L0 930Z" />
			<path class="thread" d="M8 0V922L500 990L992 922V0" />
			<path class="thread" d="M20 0V912L500 978L980 912V0" />
		</svg>
		{#if live}<button type="button" class="shake" onclick={() => heap?.shake()}>搖一搖</button>{/if}
		<i class="rivet"></i><i class="rivet r"></i>
		<div class="heap" class:live class:flat bind:this={box}>
			{#each things as t (t.id)}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the list -->
				<a
					href={t.href}
					class="thing"
					style="--w: {t.w}; --h: {t.h}"
					draggable="false"
					aria-label="{t.label}：{t.what}"
					onpointerenter={() => (near = t)}
					onpointerleave={() => (near = null)}
					onfocus={(e) => {
						near = t;
						heap?.nudge(e.currentTarget);
					}}
					onblur={() => (near = null)}><ThingArt thing={t} {home} /></a
				>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/each}
		</div>
	</div>
</div>

<style>
	.jeans {
		--u: 0.75;
		position: relative;
		display: grid;
		grid-template-rows: auto 1fr;
		height: 100svh;
		min-height: 30rem;
		padding-top: 4rem;
		overflow: hidden;
		background: var(--denim);
		color: #fff;
	}
	.seams {
		position: absolute;
		top: 4rem;
		width: 100%;
		height: 2.5rem;
	}
	.seams line,
	.thread {
		fill: none;
		stroke: #f39a2e;
		stroke-width: 3.5;
		stroke-dasharray: 13 6;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
		filter: drop-shadow(0 1.5px 0.5px rgb(4 12 30 / 0.6));
	}
	.says {
		position: relative;
		z-index: 2;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.2rem 2.5rem;
		padding: 3.4rem clamp(1.25rem, 5vw, 5rem) 1.4rem;
		pointer-events: none;
	}
	h1 {
		font-size: clamp(2.7rem, min(9vw, 14svh), 8rem);
		line-height: 1.1;
		white-space: nowrap;
	}
	.says p {
		flex: 1 1 18rem;
		max-width: 27rem;
		min-height: 3.2em;
		font-size: clamp(1rem, 1.5vw, 1.3rem);
		font-weight: 700;
		line-height: 1.6;
		text-shadow: 0 1px 3px rgb(4 12 30 / 0.7);
	}
	.says b {
		margin-right: 0.6em;
		padding: 0.1em 0.6em;
		border-radius: 0.3em;
		background: #fff;
		color: #1b1f2a;
		text-shadow: none;
	}
	.pocket {
		position: relative;
		min-height: 0;
		margin: 0 clamp(0.6rem, 4vw, 4.5rem) clamp(0.6rem, 2vh, 1.4rem);
	}
	.shape {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.cut {
		fill: rgb(6 18 46 / 0.2);
		filter: drop-shadow(0 3px 5px rgb(4 12 30 / 0.55));
	}
	.rivet {
		position: absolute;
		z-index: 1;
		top: -0.65rem;
		left: -0.15rem;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: #c9743a;
		box-shadow:
			inset 0 0 0 0.28rem #a55a28,
			inset 0 0 0 0.42rem #e39a62,
			0 2px 3px rgb(4 12 30 / 0.7);
	}
	.rivet.r {
		right: -0.15rem;
		left: auto;
	}
	.heap {
		position: absolute;
		inset: 0 1.3rem 0.9rem;
	}
	.thing {
		position: absolute;
		top: 0;
		left: 0;
		width: calc(var(--w) * var(--u) * 1px);
		height: calc(var(--h) * var(--u) * 1px);
		border-radius: 0.5rem;
		font-family:
			'Chiron GoRound TC', 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif;
		font-size: calc(var(--u) * 16px);
		filter: drop-shadow(0 5px 6px rgb(4 12 30 / 0.5));
		cursor: grab;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
		will-change: transform;
	}
	.thing:hover,
	.thing:focus-visible {
		filter: drop-shadow(0 12px 12px rgb(4 12 30 / 0.6)) brightness(1.06);
	}
	.thing:focus-visible {
		outline: 4px solid #fff;
		outline-offset: 4px;
	}
	.heap:global(.grabbing) .thing {
		cursor: grabbing;
	}
	@media (scripting: enabled) {
		.heap:not(.live, .flat) .thing {
			visibility: hidden;
		}
	}
	/* Laid out flat: reduced motion, or no script */
	.heap:not(.live) {
		display: flex;
		flex-wrap: wrap;
		align-content: center;
		align-items: center;
		justify-content: center;
		gap: 0.6rem 1.2rem;
	}
	.heap:not(.live) .thing {
		position: relative;
	}
	.heap.flat .thing:nth-child(odd) {
		rotate: -4deg;
	}
	.heap.flat .thing:nth-child(3n) {
		rotate: 5deg;
	}
	.shake {
		position: absolute;
		z-index: 30;
		/* A leather tab sewn over the pocket's edge */
		top: -1.45rem;
		right: 2.6rem;
		min-height: 2.9rem;
		padding: 0 1.3rem;
		border-radius: 0.6rem;
		background: url('/skin/leather.webp');
		color: #fff;
		font-weight: 700;
		outline: 2px dashed #f3c089;
		outline-offset: -6px;
		box-shadow: 0 4px 8px rgb(4 12 30 / 0.55);
		cursor: pointer;
	}
	.shake:active {
		translate: 0 2px;
	}
	.shake:focus-visible {
		outline: 3px solid #fff;
		outline-offset: 3px;
	}
	@media (max-width: 640px) {
		.jeans {
			--u: 0.44;
			min-height: 40rem;
		}
		.says {
			padding: 3rem 1.25rem 2rem;
		}
	}
	@media (max-height: 560px) {
		.jeans {
			--u: 0.4;
			min-height: 22rem;
			padding-top: 3.5rem;
		}
		.seams {
			top: 3.5rem;
		}
		.says {
			padding: 2.4rem 1.5rem 0.4rem;
		}
		h1 {
			font-size: 2.2rem;
		}
		.says p {
			min-height: 1.6em;
			max-width: none;
			font-size: 0.95rem;
		}
	}
</style>
