<!--
	The homepage is a stir-fry place: the order slip is the navigation, and the
	tiled wall is papered with what's new, each on its own fluorescent strip.
-->
<script lang="ts">
	import type { HomeData } from '$lib/home';
	import Slip from './Slip.svelte';
	import { hangOn } from './wind';
	import type { Paper } from './papers';

	let { home }: { home: HomeData } = $props();
	let wall: HTMLElement;

	interface Strip {
		text: string;
		tag: string;
		href: string;
		paper: Paper;
	}
	const strips = $derived.by(() => {
		const on = home.shows.find((s) => s.watching);
		const posts = home.latest
			.slice(0, 6)
			.map((e) => ({ text: e.title, tag: e.kindLabel, href: e.href }));
		const works = home.projects
			.slice(0, 4)
			.map((p) => ({ text: p.name, tag: '作品', href: p.href }));
		const shows = home.shows
			.filter((s) => !s.watching)
			.slice(0, 3)
			.map((s) => ({ text: s.title, tag: '看完了', href: s.href }));
		// Dealt out in turn, so the wall mixes writing, work and shows.
		const mixed: Omit<Strip, 'paper'>[] = on
			? [{ text: on.title, tag: '正在看', href: on.href }]
			: [];
		for (let i = 0; i < 6; i++)
			for (const pile of [posts, works, shows]) if (pile[i]) mixed.push(pile[i]);
		const turn: Paper[] = [
			'orange',
			'yellow',
			'pink',
			'white',
			'green',
			'orange',
			'yellow',
			'pink',
			'white',
			'orange',
			'green',
			'yellow',
			'pink'
		];
		return mixed.map((s, i): Strip => ({ ...s, paper: turn[i % turn.length] }));
	});

	$effect(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		return hangOn(wall);
	});
</script>

<div class="shop" bind:this={wall}>
	<div class="counter"><Slip {home} heading="h1" /></div>
	<section class="wall" aria-labelledby="new">
		<ul>
			<li class="board"><h2 id="new">今天有什麼</h2></li>
			{#each strips as s, i (s.href)}
				<li style="--i: {i}">
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- entry, show and project paths are full app paths -->
					<a href={s.href} class="strip paper-{s.paper}" class:long={s.text.length > 14} data-paper>
						<span class="t">{s.text}</span>
						<span class="tag">{s.tag}</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
</div>

<style>
	.shop {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-height: 100svh;
		padding: 5.5rem 1rem 3rem;
		overflow: hidden;
	}
	.counter {
		position: relative;
		z-index: 2;
		display: grid;
		justify-items: center;
		align-self: center;
	}
	.wall {
		position: relative;
		margin-top: 3rem;
		min-width: 0;
	}
	/* The painted board the specials hang beside. */
	h2 {
		display: grid;
		place-items: center;
		height: 100%;
		padding: 1rem 0.5rem;
		writing-mode: vertical-rl;
		background: #d8232a;
		box-shadow:
			inset 0 0 0 4px #d8232a,
			inset 0 0 0 6px #ffe53b;
		color: #ffe53b;
		font-family: var(--font-display);
		font-size: clamp(2.6rem, 3.6vw, 4.6rem);
		line-height: 1.2;
		white-space: nowrap;
	}
	.wall ul {
		display: flex;
		gap: 0.9rem;
		margin-inline: -1rem;
		padding: 0.6rem 1.25rem 2rem;
		overflow-x: auto;
		scrollbar-width: none;
	}
	li {
		flex: none;
	}
	.strip {
		--swing: 0deg;
		position: relative;
		display: flex;
		justify-content: space-between;
		gap: 0.9rem;
		height: 25rem;
		padding: 1.5rem 0.55rem 0.9rem;
		writing-mode: vertical-rl;
		background: var(--paper);
		box-shadow: 0 0.35rem 0.7rem rgb(40 20 10 / 0.28);
		color: var(--paper-ink);
		transform: rotate(calc(var(--tilt, 0deg) + var(--swing)));
		transform-origin: 50% 0;
	}
	li:nth-child(3n) .strip {
		--tilt: 0.9deg;
	}
	li:nth-child(4n + 1) .strip {
		--tilt: -1.1deg;
	}
	/* Tape */
	.strip::before {
		content: '';
		position: absolute;
		top: -0.45rem;
		left: calc(50% - 1.3rem);
		width: 2.6rem;
		height: 1.1rem;
		background: var(--tape);
	}
	.t {
		max-height: 100%;
		overflow: hidden;
		font-family: var(--font-display);
		font-size: clamp(2.4rem, 2.9vw, 4rem);
		line-height: 1.12;
		text-orientation: mixed;
	}
	.long .t {
		font-size: clamp(1.45rem, 1.75vw, 2.4rem);
		line-height: 1.3;
	}
	.tag {
		flex: none;
		align-self: center;
		padding: 0.6rem 0.2rem;
		border: 2px solid currentColor;
		border-radius: 1rem;
		font-size: 0.85rem;
		font-weight: 700;
		line-height: 1.2;
	}
	.strip:is(:hover, :focus-visible) {
		z-index: 1;
		box-shadow:
			inset 0 0 0 4px var(--paper-ink),
			0 0.8rem 1.4rem rgb(40 20 10 / 0.4);
	}
	.strip:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}
	@media (min-width: 900px) {
		.shop {
			grid-template-columns: minmax(23rem, 30rem) minmax(0, 1fr);
			gap: 2.5rem;
			padding: 5.25rem 0 2rem 2.5rem;
		}
		.counter {
			align-self: start;
			rotate: -1.2deg;
		}
		.wall {
			margin-top: 0;
		}
		.wall ul {
			flex-wrap: wrap;
			align-content: flex-start;
			gap: 1.1rem 0.9rem;
			margin: 0;
			padding: 0.6rem 2rem 1rem 0.5rem;
			overflow: visible;
		}
		.strip,
		.board {
			height: calc((max(100svh - 7rem, 40rem) - 3.5rem) / 2);
		}
		li:nth-child(5n + 2) .strip {
			margin-top: 0.8rem;
		}
	}
	@media (min-width: 900px) and (max-height: 820px) {
		.strip,
		.board {
			height: 19rem;
		}
		.t {
			font-size: 2.1rem;
		}
		.long .t {
			font-size: 1.3rem;
		}
	}
</style>
