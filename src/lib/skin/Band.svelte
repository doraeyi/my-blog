<!--
	The top of a page: the same dial, close up. The blued hands keep the time and
	the red one stays on this page's hour.
-->
<script lang="ts">
	import { hands, hours } from './hours';

	let { id }: { id?: string } = $props();
	const mine = $derived(hours.findIndex((h) => h.id === id));
	let at = $state(hands());
	$effect(() => {
		at = hands();
		const t = setInterval(() => (at = hands()), 10_000);
		return () => clearInterval(t);
	});
</script>

<div class="band no-print" aria-hidden="true">
	<svg viewBox="-100 -100 200 200">
		<circle r="97.200" fill="none" stroke="#1d1a1c" stroke-width=".25" />
		{#each { length: 60 }, i}
			<path
				d="M0-97.200V{i % 5 ? -94 : -93.2}"
				transform="rotate({i * 6})"
				stroke="#1d1a1c"
				stroke-width=".4"
			/>
		{/each}
		{#each { length: 12 }, i}
			<g transform="rotate({i * 30})">
				<rect x="-1.500" y="-90.600" width="3.800" height="9" fill="#6d3a28" opacity=".35" />
				<rect x="-1.900" y="-91.500" width="3.800" height="9" fill="#e9eaec" />
				<rect class="lume" x="-1.100" y="-90.700" width="2.200" height="7.400" fill="#f3ead8" />
			</g>
		{/each}
		{#if mine >= 0}
			<g transform="rotate({mine * 30})" fill="#c1301a">
				<path d="M-.45 9H.45V-60H2.600L0-67-2.600-60H-.45Z" />
			</g>
		{/if}
		{#each [{ t: at.hour, l: 47, w: 3.4 }, { t: at.minute, l: 68, w: 2.7 }] as h (h.l)}
			<g transform="rotate({h.t * 360})">
				<path
					d="M{-h.w * 0.42} 11.500H{h.w * 0.42}L{h.w} {-h.l * 0.62} 0 {-h.l} {-h.w} {-h.l * 0.62}Z"
					fill="#1c3a7c"
				/>
				<path
					class="lume"
					d="M0 {-h.l * 0.84} {h.w * 0.45} {-h.l * 0.62} {h.w * 0.3} {-h.l * 0.3}H{-h.w *
						0.3}L{-h.w * 0.45} {-h.l * 0.62}Z"
					fill="#f3ead8"
				/>
			</g>
		{/each}
		<circle r="4.500" fill="#1c3a7c" /><circle r="1.600" fill="#e9eaec" />
	</svg>
</div>

<style>
	.band {
		position: relative;
		height: 18rem;
		overflow: hidden;
		background: var(--dial);
	}
	.band::before {
		content: '';
		position: absolute;
		left: var(--x);
		top: 9.5rem;
		width: 240vmax;
		aspect-ratio: 1;
		translate: -50% -50%;
		background: var(--sun);
	}
	.band {
		--x: min(80%, calc(50% + 28rem));
	}
	svg {
		position: absolute;
		left: var(--x);
		top: 9.5rem;
		width: 36rem;
		translate: -50% -50%;
		overflow: visible;
	}
	:global([data-theme='dark']) .lume {
		fill: #a5f7d5;
		filter: drop-shadow(0 0 2px #5fe8b4);
	}
	@media (max-width: 699px) {
		.band {
			--x: 88%;
			height: 15rem;
		}
		svg {
			width: 25rem;
		}
	}
</style>
