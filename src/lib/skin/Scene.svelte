<!-- Outside: sky, sun or moon, clouds, two rows of apartment blocks. Colours follow the hour. -->
<script lang="ts">
	import { far, near, stars, washing, type Block } from './scene';
	import { sky } from './sky.svelte';

	let {
		view = '0 0 1600 900',
		dx = 0,
		dy = 0
	}: { view?: string; dx?: number; dy?: number } = $props();
	const uid = $props.id();
	const l = $derived(sky.look);
	const shift = (k: number) => `translate(${(dx * k).toFixed(1)} ${(dy * k * 0.5).toFixed(1)})`;
</script>

{#snippet block(b: Block, tone: string)}
	<g class={tone} style="--w: {b.wall}">
		{#if b.mast}
			<path class="wire" d="M{b.mast} {b.y}v-52m-16 8h32m-26 10h20" />
		{/if}
		{#if b.shed}
			{@const s = b.shed}
			<g style="--w: {s.c}">
				<path class="wall" d="M{s.x} {b.y}v{-s.h}l{s.w} {-s.h * 0.3}v{s.h * 1.3}z" />
				<path
					class="rib"
					d={Array.from(
						{ length: Math.floor(s.w / 9) },
						(_, i) =>
							`M${(s.x + 9 * (i + 0.7)).toFixed(1)} ${b.y}v${(-s.h - ((9 * (i + 0.7)) / s.w) * s.h * 0.3).toFixed(1)}`
					).join('')}
				/>
			</g>
		{/if}
		{#if b.tank !== null}
			{@const k = tone === 'near' ? 34 : 15}
			<g style="--w: #cfd8dc">
				<path class="wire" d="M{b.tank + 3} {b.y}v{-k * 0.5}M{b.tank + k - 3} {b.y}v{-k * 0.5}" />
				<rect class="wall" x={b.tank} y={b.y - k * 1.75} width={k} height={k * 1.3} rx={k * 0.16} />
				<path
					class="rib"
					d="M{b.tank} {b.y - k * 1.4}h{k}M{b.tank} {b.y - k * 1.05}h{k}M{b.tank} {b.y -
						k * 0.75}h{k}"
				/>
			</g>
		{/if}
		<rect class="wall" x={b.x} y={b.y} width={b.w} height={920 - b.y} />
		<rect class="lip" x={b.x - 3} y={b.y} width={b.w + 6} height={tone === 'near' ? 9 : 4} />
		{#each b.panes as p, i (i)}
			<rect class="glass" x={p.x} y={p.y} width={p.w} height={p.h} />
			<rect class="lamp g{p.g}" x={p.x} y={p.y} width={p.w} height={p.h} />
			{#if tone === 'near'}
				<path
					class="cage"
					d="M{p.x - 3} {p.y - 3}h{p.w + 6}v{p.h + 6}h{-p.w - 6}zM{p.x + p.w * 0.25} {p.y -
						3}v{p.h + 6}M{p.x + p.w * 0.5} {p.y - 3}v{p.h + 6}M{p.x + p.w * 0.75} {p.y - 3}v{p.h +
						6}M{p.x - 3} {p.y + p.h / 2}h{p.w + 6}"
				/>
				{#if p.ac}
					<g style="--w: #e9ecec"
						><rect
							class="wall"
							x={p.x + 4}
							y={p.y + p.h + 5}
							width="24"
							height="15"
							rx="1.5"
						/><circle class="rib" cx={p.x + 14} cy={p.y + p.h + 12.5} r="5" /></g
					>
				{/if}
			{/if}
		{/each}
	</g>
{/snippet}

<svg
	class="scene"
	viewBox={view}
	preserveAspectRatio="xMidYMid slice"
	aria-hidden="true"
	style="--top: {l.top}; --mid: {l.mid}; --low: {l.low}; --day: {(l.day * 100).toFixed(
		0
	)}%; --lit: {l.lit.toFixed(2)}; --stars: {Math.max(0, 1 - l.day * 2.6).toFixed(2)}"
>
	<defs>
		<linearGradient id="{uid}-sky" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" class="s-top" /><stop offset=".52" class="s-mid" /><stop
				offset=".82"
				class="s-low"
			/>
		</linearGradient>
	</defs>
	<rect x="-100" y="-100" width="1800" height="1000" fill="url(#{uid}-sky)" />
	<g class="stars">
		{#each stars as s, i (i)}<circle cx={s.x} cy={s.y} r={s.r} />{/each}
	</g>
	{#if l.moon.up && l.day < 0.7}
		<path
			class="moon"
			transform="translate({l.moon.x} {l.moon.y})"
			d="M20 -34a40 40 0 1 0 14 60a34 34 0 0 1 -14 -60z"
		/>
	{/if}
	{#if l.sun.up}
		<circle class="halo" cx={l.sun.x} cy={l.sun.y} r="92" />
		<circle class="sun" cx={l.sun.x} cy={l.sun.y} r="50" />
	{/if}
	<g transform={shift(4)}>
		<g class="clouds">
			<path
				d="M120 210h250a34 34 0 0 0 0-68 60 60 0 0 0-110-26 46 46 0 0 0-84 26 34 34 0 0 0-56 68z"
			/>
			<path
				d="M980 150h210a28 28 0 0 0 0-56 50 50 0 0 0-92-20 38 38 0 0 0-70 20 28 28 0 0 0-48 56z"
			/>
			<path
				d="M620 330h170a22 22 0 0 0 0-44 40 40 0 0 0-74-16 30 30 0 0 0-56 16 22 22 0 0 0-40 44z"
			/>
			<path
				d="M1720 280h210a28 28 0 0 0 0-56 50 50 0 0 0-92-20 38 38 0 0 0-70 20 28 28 0 0 0-48 56z"
			/>
		</g>
	</g>
	<path
		class="hill"
		transform={shift(7)}
		d="M-80 640C80 560 190 520 330 500C420 488 470 440 560 452C660 466 700 520 820 516C960 512 1010 420 1130 408C1240 398 1330 500 1460 516C1560 528 1640 560 1700 590V920H-80Z"
	/>
	<g class="birds">
		<path
			d="M0 0q9 -9 16 0q9 -9 16 0M40 16q8 -8 14 0q8 -8 14 0M24 34q7 -7 12 0q7 -7 12 0M66 -8q7 -7 12 0q7 -7 12 0"
		/>
	</g>
	<g transform={shift(12)}
		>{#each far as b (b.x)}{@render block(b, 'far')}{/each}</g
	>
	<g transform={shift(22)}>
		{#each near as b (b.x)}{@render block(b, 'near')}{/each}
		<path class="wire" d="M560 690Q760 726 960 684" />
		<g class="washing">
			{#each washing as c, i (i)}
				<path
					style="--w: {c}; --i: {i}"
					class="wall cloth"
					transform="translate({600 + i * 46} {699 + Math.sin((i / 6) * Math.PI) * 9})"
					d={i % 3 === 2
						? 'M0 0h26v46h-10l-3 -30l-3 30h-10z'
						: i % 3 === 1
							? 'M0 0h30v38h-30z'
							: 'M4 0h22l10 10l-7 7l-3 -3v28h-22v-28l-3 3l-7 -7z'}
				/>
			{/each}
		</g>
	</g>
</svg>

<style>
	.scene {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.s-top {
		stop-color: var(--top);
	}
	.s-mid {
		stop-color: var(--mid);
	}
	.s-low {
		stop-color: var(--low);
	}
	.stars {
		fill: #fff;
		opacity: var(--stars);
	}
	.moon {
		fill: #fff3cf;
	}
	.sun {
		fill: #fff6d8;
	}
	.halo {
		fill: #fff2c0;
		opacity: 0.32;
	}
	.clouds {
		fill: color-mix(in srgb, #fff var(--day), color-mix(in srgb, var(--mid) 75%, #fff));
		opacity: 0.88;
		animation: drift 120s linear infinite alternate;
	}
	.hill {
		fill: color-mix(in srgb, color-mix(in srgb, #5f9a86 62%, var(--low)) var(--day), #1a2350);
	}
	.wall {
		fill: color-mix(in srgb, var(--w) var(--day), #1d2650);
	}
	.near .wall {
		fill: color-mix(in srgb, var(--w) var(--day), #121a3d);
	}
	.far .wall {
		fill: color-mix(in srgb, color-mix(in srgb, var(--w) 80%, var(--low)) var(--day), #1d2650);
	}
	.lip {
		fill: rgb(0 0 0 / 0.16);
	}
	.rib,
	.cage,
	.wire {
		fill: none;
		stroke: rgb(0 0 0 / 0.2);
		stroke-width: 1.4;
	}
	.wire {
		stroke: color-mix(in srgb, #55606a var(--day), #0a1030);
		stroke-width: 2.4;
	}
	.cage {
		stroke: color-mix(in srgb, #fff var(--day), #0a1030);
		stroke-width: 1.6;
	}
	.glass {
		fill: color-mix(in srgb, #55707d var(--day), #0c1230);
	}
	.lamp {
		fill: #ffd27a;
		opacity: 0;
	}
	.g0 {
		opacity: calc((var(--lit) - 0.05) * 2);
	}
	.g1 {
		fill: #fff0c4;
		opacity: calc((var(--lit) - 0.35) * 3);
	}
	.g2 {
		opacity: calc((var(--lit) - 0.7) * 4);
	}
	.birds {
		fill: none;
		stroke: color-mix(in srgb, #30424c var(--day), #0a1030);
		stroke-width: 3;
		stroke-linecap: round;
		animation: fly 34s linear infinite;
	}
	.cloth {
		transform-box: fill-box;
	}
	.washing {
		animation: sway 5s ease-in-out infinite alternate;
		transform-box: fill-box;
		transform-origin: top;
	}
	@keyframes sway {
		from {
			transform: skewX(-3deg);
		}
		to {
			transform: skewX(4deg);
		}
	}
	@keyframes drift {
		from {
			transform: translateX(-160px);
		}
		to {
			transform: translateX(120px);
		}
	}
	@keyframes fly {
		from {
			transform: translate(-140px, 330px);
		}
		50% {
			transform: translate(820px, 210px);
		}
		to {
			transform: translate(1760px, 300px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.clouds,
		.washing {
			animation: none;
		}
		.birds {
			display: none;
		}
	}
</style>
