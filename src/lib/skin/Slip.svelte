<!--
	The order slip: every page is a dish. Ticking one draws the pen mark, then
	opens it; whatever was opened in this visit stays ticked.
-->
<script lang="ts">
	import { goto } from '$app/navigation';
	import type { HomeData } from '$lib/home';
	import { countOf, pages } from './pages';
	import { table } from './table.svelte';

	let { home, heading = 'h2' }: { home?: HomeData; heading?: 'h1' | 'h2' } = $props();
	let marking = $state('');

	const today = new Intl.DateTimeFormat('zh-TW', {
		month: 'numeric',
		day: 'numeric',
		timeZone: 'Asia/Taipei'
	}).format(Date.now());

	function pick(e: MouseEvent & { currentTarget: HTMLAnchorElement }) {
		const { href } = e.currentTarget;
		const id = e.currentTarget.dataset.id ?? '';
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
		if (table.ordered.includes(id) || matchMedia('(prefers-reduced-motion: reduce)').matches)
			return;
		e.preventDefault();
		marking = id;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- app paths from the page list
		setTimeout(() => void goto(href).finally(() => (marking = '')), 260);
	}
</script>

<nav class="slip-pad" aria-label="點菜單，全部頁面">
	<div class="top">
		<svelte:element this={heading} class="name">Liam <span>點菜單</span></svelte:element>
		<p>日期 <u>{today}</u></p>
	</div>
	<div class="cols" aria-hidden="true"><span>劃記</span><span>菜名</span><span>份量</span></div>
	<ul>
		{#each pages as p (p.id)}
			{@const done = table.ordered.includes(p.id)}
			<li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- app paths from the page list -->
				<a href={p.href} class:done class:marking={marking === p.id} data-id={p.id} onclick={pick}>
					<span class="box">
						<svg viewBox="0 0 40 30" aria-hidden="true"
							><path pathLength="1" d="M5 15C9 17 12 21 15 26C20 14 27 7 37 3" /></svg
						>
						{#if done}<span class="sr-only">看過了</span>{/if}
					</span>
					<span class="dish"><b>{p.label}</b><small>{p.note}</small></span>
					<span class="much">{(home && countOf(p.id, home)) || ''}</span>
				</a>
			</li>
		{/each}
	</ul>
	<div class="end">
		{#if table.ordered.length}
			<span>點了 {table.ordered.length} 樣</span>
			<button type="button" onclick={() => table.clear()}>擦掉重劃</button>
		{:else}
			<span>劃下去就上菜，不用等</span>
		{/if}
	</div>
</nav>

<style>
	.slip-pad {
		--rule: #d8232a;
		position: relative;
		width: 100%;
		max-width: 30rem;
		padding: 1.4rem 1.1rem 0.6rem;
		background: var(--slip);
		box-shadow:
			0 2px 0 #fff,
			0 4px 0 #d9cfc4,
			0 6px 0 #fff,
			0 8px 0 #d9cfc4,
			0 1.4rem 2.4rem rgb(30 15 10 / 0.35);
		color: var(--slip-ink);
	}
	/* The glued edge the slips tear off from. */
	.slip-pad::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 0.55rem;
		background: #d8232a;
	}
	.top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding-block: 0.3rem 0.6rem;
		color: var(--slip-rule);
	}
	.name {
		font-family: var(--font-display);
		font-size: 2rem;
		font-weight: 400;
		line-height: 1.1;
	}
	u {
		padding-inline: 0.5rem;
		color: var(--slip-ink);
		text-underline-offset: 0.25em;
	}
	.cols,
	a {
		display: grid;
		grid-template-columns: 3.4rem 1fr 3.8rem;
		align-items: stretch;
	}
	.cols {
		border: 1.5px solid var(--slip-rule);
		color: var(--slip-rule);
		font-size: 0.8rem;
		text-align: center;
	}
	.cols span {
		padding: 0.15rem;
	}
	.cols span + span,
	.dish,
	.much {
		border-left: 1.5px solid var(--slip-rule);
	}
	ul {
		border: 1.5px solid var(--slip-rule);
		border-top: 0;
	}
	li + li {
		border-top: 1.5px solid var(--slip-rule);
	}
	a {
		min-height: 3.1rem;
	}
	a:hover,
	a:focus-visible {
		background: #ffe53b;
		color: #17100e;
	}
	a:focus-visible {
		outline: 3px solid #17100e;
		outline-offset: -3px;
	}
	.box {
		display: grid;
		place-items: center;
	}
	svg {
		width: 2.6rem;
		overflow: visible;
		fill: none;
		stroke: var(--pen);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
	}
	.done svg,
	.marking svg {
		stroke-dashoffset: 0;
	}
	.marking svg {
		transition: stroke-dashoffset 0.24s ease-in;
	}
	a:is(:hover, :focus-visible) svg {
		stroke: #1c3fae;
	}
	a:hover:not(.done, .marking) svg {
		stroke-dashoffset: 0;
		opacity: 0.18;
	}
	.dish {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		min-width: 0;
		padding: 0.2rem 0.7rem;
	}
	b {
		flex: none;
		font-family: var(--font-display);
		font-size: 1.45rem;
		font-weight: 400;
		line-height: 1.2;
	}
	small {
		font-size: 0.82rem;
		line-height: 1.3;
	}
	.much {
		display: grid;
		place-items: center;
		font-size: 0.9rem;
		font-weight: 700;
		white-space: nowrap;
	}
	.end {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 2.9rem;
		color: var(--slip-rule);
		font-weight: 700;
	}
	.end button {
		min-height: 2.75rem;
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	@media (max-height: 820px) and (min-width: 900px) {
		a {
			min-height: 2.5rem;
		}
		b {
			font-size: 1.3rem;
		}
	}
</style>
