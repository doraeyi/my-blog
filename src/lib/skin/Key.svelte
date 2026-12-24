<!--
	A keycap. With an href it's a link, with an onpress it's a button, with
	neither it's part of the scenery (hidden from assistive tech). It sinks while
	its code is held down, whoever is holding it. Sized by --u (one key unit).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { board } from './keys.svelte';

	let {
		code = '',
		w = 1,
		x = 0,
		tone = 'white',
		href,
		onpress,
		held = false,
		label,
		onpoint,
		type = 0,
		children
	}: {
		code?: string;
		w?: number;
		x?: number;
		tone?: 'white' | 'tint' | 'purple' | 'orange' | 'gold' | 'black';
		href?: string;
		onpress?: () => void;
		held?: boolean;
		/** Accessible name, when what's printed on the key isn't enough. */
		label?: string;
		/** The pointer or focus is on it (true) or has left (false). */
		onpoint?: (on: boolean) => void;
		/** Its turn in the opening line being typed (1 = first letter). */
		type?: number;
		children?: Snippet;
	} = $props();

	const down = $derived(held || !!board.down[code]);
	const press = () => board.press(code || 'key');
	const release = () => board.release(code || 'key');
	const style = $derived(`--w: ${w}; --x: ${x}; --t: ${type}`);
</script>

{#snippet cap()}<span class="cap"><span class="face">{@render children?.()}</span></span>{/snippet}

{#if href}
	<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the key map -->
	<a
		{href}
		class="key {tone}"
		class:down
		class:typed={type > 0}
		{style}
		aria-label={label}
		data-code={code}
		onpointerdown={press}
		onpointerup={release}
		onpointercancel={release}
		onpointerenter={(e) => e.pointerType === 'mouse' && onpoint?.(true)}
		onpointerleave={() => {
			release();
			onpoint?.(false);
		}}
		onfocus={() => onpoint?.(true)}
		onblur={() => onpoint?.(false)}>{@render cap()}</a
	>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else if onpress}
	<button
		type="button"
		class="key {tone}"
		class:down
		class:typed={type > 0}
		{style}
		aria-label={label}
		data-code={code}
		onclick={onpress}
		onpointerdown={press}
		onpointerup={release}
		onpointercancel={release}
		onpointerenter={(e) => e.pointerType === 'mouse' && onpoint?.(true)}
		onpointerleave={() => {
			release();
			onpoint?.(false);
		}}
		onfocus={() => onpoint?.(true)}
		onblur={() => onpoint?.(false)}>{@render cap()}</button
	>
{:else}
	<span
		class="key {tone}"
		class:down
		class:typed={type > 0}
		{style}
		aria-hidden="true"
		onpointerdown={press}
		onpointerup={release}
		onpointerleave={release}>{@render cap()}</span
	>
{/if}

<style>
	.key {
		--side: #cfc8bb;
		--top: #f7f4ee;
		--dish: #fffdf8;
		--legend: #2a2633;
		position: relative;
		display: block;
		flex: none;
		width: calc(var(--w) * var(--u));
		height: var(--u);
		padding: calc(var(--u) * 0.035);
		color: var(--legend);
		text-align: left;
		cursor: pointer;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
	}
	span.key {
		cursor: default;
	}
	.tint {
		--side: #a593e6;
		--top: #ddd2ff;
		--dish: #e9e1ff;
		--legend: #2f1c78;
	}
	.purple {
		--side: #3a1aa3;
		--top: #5f35e0;
		--dish: #6d44ec;
		--legend: #fff;
	}
	.orange {
		--side: #b43a08;
		--top: #ff6b2c;
		--dish: #ff7d42;
		--legend: #2a0d00;
	}
	.gold {
		--side: #b27a00;
		--top: #ffc22e;
		--dish: #ffcd52;
		--legend: #2d1f00;
	}
	.black {
		--side: #0b0a0f;
		--top: #2c2836;
		--dish: #383344;
		--legend: #f4f0ff;
	}
	:global(:root[data-theme='dark']) .key:is(.white, .tint, .black) {
		--side: #050408;
		--top: #25212e;
		--dish: #2d2838;
		/* Lit from underneath: the hue runs across the board. */
		--legend: oklch(0.84 0.14 calc(290 + var(--x) * 20));
	}
	:global(:root[data-theme='dark']) .key.tint {
		--top: #332a4d;
		--dish: #3c325a;
	}
	.cap {
		position: relative;
		display: block;
		height: 100%;
		border-radius: calc(var(--u) * 0.13);
		background: var(--top);
		box-shadow:
			0 calc(var(--u) * 0.085) 0 var(--side),
			0 calc(var(--u) * 0.12) calc(var(--u) * 0.06) rgb(0 0 0 / 0.35);
		transform: translateY(calc(var(--u) * -0.05));
		transition:
			transform 0.09s ease-out,
			box-shadow 0.09s ease-out;
	}
	/* The dished top, a shade lighter and set in from the edge. */
	.face {
		position: absolute;
		inset: 3% calc(var(--u) * 0.07) 9%;
		display: block;
		padding: calc(var(--u) * 0.06) calc(var(--u) * 0.08);
		border-radius: calc(var(--u) * 0.1);
		background: var(--dish);
		line-height: 1.1;
	}
	:is(a, button).key:hover .cap {
		transform: translateY(calc(var(--u) * -0.085));
		box-shadow:
			0 calc(var(--u) * 0.12) 0 var(--side),
			0 calc(var(--u) * 0.17) calc(var(--u) * 0.1) rgb(0 0 0 / 0.35);
	}
	.key.down .cap {
		transform: translateY(calc(var(--u) * 0.025));
		box-shadow:
			0 calc(var(--u) * 0.01) 0 var(--side),
			0 calc(var(--u) * 0.02) calc(var(--u) * 0.02) rgb(0 0 0 / 0.4);
	}
	.key:focus-visible {
		outline: none;
	}
	.key:focus-visible .cap {
		outline: 3px solid var(--focus);
		outline-offset: 2px;
	}
	/* The opening line is typed on the real keys. */
	.typed .cap {
		animation: typed 0.24s calc(0.35s + var(--t) * 0.26s) ease-out;
	}
	@keyframes typed {
		35% {
			transform: translateY(calc(var(--u) * 0.025));
			box-shadow: 0 calc(var(--u) * 0.01) 0 var(--side);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.typed .cap {
			animation: none;
		}
		.cap {
			transition: none;
		}
	}
</style>
