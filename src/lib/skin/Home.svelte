<!--
	The homepage is the window of Liam's flat. The grille has one pane per page;
	the view behind it keeps Taiwan time, and the rail underneath slides it.
-->
<script lang="ts">
	import type { HomeData } from '$lib/home';
	import Iron from './Iron.svelte';
	import Plate from './Plate.svelte';
	import Scene from './Scene.svelte';
	import { countOf, pages } from './pages';
	import { clock, partOfDay, sky } from './sky.svelte';

	let { home }: { home: HomeData } = $props();

	// How the panes sit in the frame, left to right, top to bottom.
	const ORDER = [
		'posts',
		'works',
		'shows',
		'about',
		'moods',
		'notes',
		'messages',
		'setup',
		'books',
		'friends'
	];
	const panes = ORDER.map((id) => pages.find((p) => p.id === id)!);
	const watching = $derived(home.shows.find((s) => s.watching));

	let dx = $state(0);
	let dy = $state(0);
	let raf = 0;
	function look(e: PointerEvent) {
		if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(() => {
			dx = 1 - (e.clientX / innerWidth) * 2;
			dy = 1 - (e.clientY / innerHeight) * 2;
		});
	}

	$effect(() => {
		sky.tick();
		const t = setInterval(() => sky.tick(), 30_000);
		return () => {
			clearInterval(t);
			sky.picked = null;
		};
	});

	const minutes = $derived(Math.round(sky.hour * 60) % 1440);
	const slide = (e: Event) =>
		(sky.picked = Number((e.currentTarget as HTMLInputElement).value) / 60);
	// The light through the window leans away from the sun.
	const lean = $derived(Math.max(-1, Math.min(1, (sky.hour - 12) / 6)));
	const day = $derived(
		new Intl.DateTimeFormat('zh-TW', { month: 'numeric', day: 'numeric', timeZone: 'Asia/Taipei' })
	);
</script>

<div class="home" onpointermove={look} role="presentation">
	<section class="wall">
		<h1 class="sr-only">Liam 的部落格</h1>
		<nav class="window" aria-label="全部頁面">
			<div class="view"><Scene {dx} {dy} /></div>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the page list -->
			{#each panes as p (p.id)}
				<a href={p.href} class="pane p-{p.id}" data-pane={p.id}>
					<Iron id={p.id} />
					<span class="tag"><Plate label={p.label} note={countOf(p.id, home) || p.note} /></span>
				</a>
			{/each}
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</nav>
		<div class="sill">
			<p class="says">
				我是 Liam，寫前端的。<span>每一格窗花是一頁，窗外是台灣現在的天色。</span>
			</p>
			<div class="time">
				<label for="hour">{partOfDay(sky.hour)} <b>{clock(sky.hour)}</b></label>
				<input
					id="hour"
					type="range"
					min="0"
					max="1439"
					step="5"
					value={minutes}
					oninput={slide}
					aria-valuetext="{partOfDay(sky.hour)} {clock(sky.hour)}"
					style="--at: {(minutes / 1439) * 100}%"
				/>
				{#if sky.picked === null}
					<span class="tip">拉看看，天會黑</span>
				{:else}
					<button type="button" onclick={() => (sky.picked = null)}>回到現在</button>
				{/if}
			</div>
		</div>
	</section>

	<section
		class="floor"
		style="--lean: {(lean * 32).toFixed(1)}deg; --sunlight: {sky.look.day.toFixed(2)}"
	>
		<div class="patch" aria-hidden="true"></div>
		<div class="papers">
			<h2>最近寫的</h2>
			<ul>
				{#each home.latest.slice(0, 5) as e (e.href)}
					<li>
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- entry paths are full app paths -->
						<a href={e.href}>
							<time datetime={e.date.toISOString()}>{day.format(e.date)}</time>
							<span class="t">{e.title}</span>
							<span class="k">{e.kindLabel}</span>
						</a>
					</li>
				{/each}
			</ul>
			{#if watching}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- show paths are full app paths -->
				<a class="on" href={watching.href}>
					{#if watching.poster}<img
							src={watching.poster}
							alt=""
							width="96"
							height="144"
							loading="lazy"
						/>{/if}
					<span>正在看<b>{watching.title}</b></span>
				</a>
			{/if}
		</div>
	</section>
</div>

<style>
	.home {
		background: var(--bg);
	}
	.wall {
		display: flex;
		flex-direction: column;
		min-height: 100svh;
		padding: 4.25rem 1rem 0;
	}
	.window {
		position: relative;
		flex: 1;
		display: grid;
		grid-template-columns: repeat(20, 1fr);
		grid-template-rows: 1.15fr 1fr;
		width: 100%;
		max-width: 100rem;
		min-height: 27rem;
		margin-inline: auto;
		border: 0.7rem solid var(--frame);
		border-radius: 0.3rem;
		box-shadow:
			0 0 0 2px var(--frame-edge),
			inset 0 0 0 2px var(--frame-edge),
			0 1.2rem 2.2rem rgb(10 40 35 / 0.28);
	}
	.view {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.pane {
		position: relative;
		overflow: hidden;
		border: 2px solid #1d4a41;
		box-shadow:
			inset 0 0 0 3px var(--iron),
			inset 0 0 0 4.5px rgb(29 74 65 / 0.7);
	}
	.p-posts,
	.p-shows {
		grid-column: span 6;
	}
	.p-works,
	.p-about,
	.pane {
		grid-column: span 4;
	}
	.p-posts {
		grid-column: span 6;
	}
	.p-shows {
		grid-column: span 5;
	}
	.p-about {
		grid-column: span 4;
	}
	.p-works {
		grid-column: span 5;
	}
	.p-moods,
	.p-notes,
	.p-setup,
	.p-books {
		grid-column: span 3;
	}
	.p-messages,
	.p-friends {
		grid-column: span 4;
	}
	.pane :global(.iron) {
		transition: transform 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2);
	}
	.pane:is(:hover, :focus-visible) {
		z-index: 1;
		background: rgb(255 246 214 / 0.3);
	}
	.pane:is(:hover, :focus-visible) :global(.iron) {
		--iron: #fff6da;
		transform: scale(1.05);
	}
	.pane:focus-visible {
		outline: 4px solid #ffd23e;
		outline-offset: -4px;
	}
	.tag {
		position: absolute;
		bottom: 0.9rem;
		left: 50%;
		width: max-content;
		max-width: calc(100% - 1rem);
		translate: -50%;
		transform-origin: 50% -1.5rem;
		transition: transform 0.4s cubic-bezier(0.3, 1.8, 0.5, 1);
	}
	.pane:hover .tag {
		transform: rotate(-2.5deg) translateY(-3px);
	}
	.pane:active .tag {
		transform: translateY(2px);
	}
	.sill {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 2rem;
		width: calc(100% + 1rem);
		max-width: 102rem;
		margin: 0 -0.5rem;
		align-self: center;
		padding: 0.8rem 1.6rem;
		border-radius: 0 0 0.4rem 0.4rem;
		background: var(--stone);
		box-shadow:
			inset 0 0.35rem 0 rgb(255 255 255 / 0.35),
			0 0.5rem 0 var(--stone-edge);
		color: var(--stone-ink);
	}
	.says {
		font-family: var(--font-display);
		font-size: clamp(1.25rem, 2vw, 1.65rem);
	}
	.says span {
		font-family: var(--font-sans);
		font-size: 1rem;
	}
	.time {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.time label {
		min-width: 7.6rem;
		text-align: right;
	}
	.time b {
		font-size: 1.25rem;
		font-variant-numeric: tabular-nums;
	}
	.time button,
	.tip {
		display: inline-flex;
		align-items: center;
		min-width: 7.5rem;
		min-height: 2.75rem;
	}
	.time button {
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	input[type='range'] {
		appearance: none;
		width: clamp(9rem, 20vw, 17rem);
		height: 2.75rem;
		background: linear-gradient(
				90deg,
				#141d45 0 18%,
				#f3a57e 24%,
				#86c2f0 34% 64%,
				#ff9150 74%,
				#141d45 82%
			)
			center / 100% 0.7rem no-repeat;
		cursor: grab;
	}
	input[type='range']::-webkit-slider-thumb {
		appearance: none;
		width: 1.9rem;
		height: 1.9rem;
		border: 3px solid #1d4a41;
		border-radius: 50%;
		background: #ffe08a;
	}
	input[type='range']::-moz-range-thumb {
		width: 1.6rem;
		height: 1.6rem;
		border: 3px solid #1d4a41;
		border-radius: 50%;
		background: #ffe08a;
	}
	input[type='range']:focus-visible {
		outline: 3px solid var(--accent);
	}

	/* The floor, with the window lying across it in light. */
	.floor {
		position: relative;
		overflow: hidden;
		margin-top: 0.5rem;
		padding: 5rem 1rem 4rem;
	}
	.patch {
		position: absolute;
		inset: -2rem 12% 0;
		background:
			repeating-linear-gradient(
				90deg,
				transparent 0 calc(25% - 10px),
				var(--bg) calc(25% - 10px) 25%
			),
			linear-gradient(transparent 48%, var(--bg) 48% 50.5%, transparent 50.5%), var(--ray);
		opacity: calc(var(--sunlight) * var(--ray-on));
		transform: skewX(var(--lean));
		transform-origin: top;
	}
	.papers {
		position: relative;
		display: grid;
		gap: 1rem 3rem;
		max-width: 68rem;
		margin-inline: auto;
	}
	h2 {
		font-family: var(--font-display);
		font-size: 2rem;
	}
	li a {
		display: grid;
		grid-template-columns: 3.6rem 1fr auto;
		align-items: baseline;
		gap: 0.75rem;
		padding: 0.95rem 0;
		border-bottom: 1.5px solid color-mix(in srgb, var(--on-bg) 28%, transparent);
		color: var(--on-bg);
	}
	li time,
	.k {
		font-variant-numeric: tabular-nums;
		color: var(--on-bg-muted);
	}
	.t {
		font-size: 1.15rem;
		font-weight: 700;
		line-height: 1.5;
	}
	li a:hover .t {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.25em;
	}
	h2,
	.on {
		color: var(--on-bg);
	}
	.on {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.on img {
		width: 6rem;
		border: 0.35rem solid #fff;
		box-shadow: 0 0.5rem 1rem rgb(10 40 35 / 0.3);
	}
	.on b {
		display: block;
		font-family: var(--font-display);
		font-size: 1.5rem;
		font-weight: 400;
	}
	@media (min-width: 900px) {
		.papers {
			grid-template-columns: 1fr 15rem;
		}
		h2 {
			grid-column: 1 / -1;
		}
		.on {
			flex-direction: column;
			align-items: flex-start;
			align-self: start;
		}
		.on img {
			width: 11rem;
		}
	}
	@media (max-width: 1099px) {
		.tip {
			display: none;
		}
	}
	@media (max-width: 899px) {
		.window {
			grid-template-columns: repeat(2, 1fr);
			grid-template-rows: none;
			grid-auto-rows: minmax(9.5rem, 1fr);
			border-width: 0.5rem;
		}
		.view {
			position: absolute;
		}
		.pane {
			grid-column: auto;
		}
		.sill {
			padding-inline: 1rem;
		}
		.time {
			width: 100%;
		}
		.time label {
			min-width: 0;
			white-space: nowrap;
		}
		input[type='range'] {
			flex: 1;
			width: auto;
			min-width: 0;
		}
		.time button {
			min-width: 0;
			white-space: nowrap;
		}
		.wall {
			padding-inline: 0.75rem;
		}
	}
	@media (max-width: 599px) {
		.tag {
			bottom: 0.6rem;
		}
		.tag :global(.plate) {
			padding-block: 0.3rem 0.35rem;
		}
		.tag :global(b) {
			font-size: 1.3rem;
		}
		.tag :global(small) {
			display: none;
		}
	}
	@media (max-width: 899px) and (min-width: 600px) {
		.window {
			grid-template-columns: repeat(5, 1fr);
			grid-template-rows: 1fr 1fr;
		}
		.tag :global(.plate) {
			padding-inline: 1.1rem;
		}
		.tag :global(small) {
			display: none;
		}
	}
	@media (max-width: 1239px) {
		.tag :global(small) {
			font-size: 0.75rem;
			max-width: 6.5rem;
			white-space: normal;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pane :global(.iron),
		.tag {
			transition: none;
		}
	}
</style>
