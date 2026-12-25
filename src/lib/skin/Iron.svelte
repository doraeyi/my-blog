<!-- One pane of wrought iron: the same path three times, as edge, bar and shine. -->
<script lang="ts">
	import { ironFor, lattice } from './irons';
	let { id, plain = false }: { id?: string; plain?: boolean } = $props();
	const d = $derived(ironFor(id));
</script>

<svg class="iron" viewBox="-26 -26 152 152" aria-hidden="true">
	{#each plain ? [['', d]] : [['thin', lattice], ['', d]] as [weight, path] (weight)}
		<g class={weight}>
			<path class="cast" d={path} transform="translate(2 2.6)" />
			<path class="edge" d={path} />
			<path class="bar" d={path} />
			<path class="shine" d={path} transform="translate(-.5 -.5)" />
		</g>
	{/each}
</svg>

<style>
	.iron {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	path {
		vector-effect: non-scaling-stroke;
	}
	.cast {
		stroke: rgb(10 30 45 / 0.2);
		stroke-width: calc(var(--bar-w, 9px) - 2px);
	}
	.edge {
		stroke: #1d4a41;
		stroke-width: var(--bar-w, 9px);
	}
	.bar {
		stroke: var(--iron);
		stroke-width: calc(var(--bar-w, 9px) - 3px);
	}
	.shine {
		stroke: #fff;
		stroke-width: 1.4px;
		opacity: var(--shine);
	}
	.thin {
		--bar-w: 5.5px;
	}
	.thin .shine {
		stroke-width: 0.8px;
	}
</style>
