<!-- The top of a page: a stretch of that volume's cloth, ruled in foil. -->
<script lang="ts">
	import { clothOf } from './volumes';

	let { id }: { id?: string } = $props();
	let band: HTMLElement;

	// The foil takes its shine from where the pointer is.
	$effect(() => {
		const onMove = (e: PointerEvent) =>
			document.documentElement.style.setProperty('--glint', `${(e.clientX / innerWidth) * 100}%`);
		addEventListener('pointermove', onMove, { passive: true });
		return () => removeEventListener('pointermove', onMove);
	});
</script>

<div class="band no-print" bind:this={band} style="--cloth:{clothOf(id)}" aria-hidden="true">
	<svg
		><filter id="linen" x="0" y="0" width="100%" height="100%">
			<feTurbulence
				type="fractalNoise"
				baseFrequency=".035 .9"
				numOctaves="2"
				seed="3"
				result="a"
			/>
			<feTurbulence
				type="fractalNoise"
				baseFrequency=".9 .035"
				numOctaves="2"
				seed="8"
				result="b"
			/>
			<feComposite in="a" in2="b" operator="arithmetic" k2=".5" k3=".5" />
			<feColorMatrix values=".6 .6 0 0 -.1  .6 .6 0 0 -.1  .6 .6 0 0 -.1  0 0 0 0 1" />
		</filter></svg
	>
	<div class="cloth"></div>
	<div class="foil"></div>
</div>

<style>
	.band {
		position: relative;
		height: 18rem;
		overflow: hidden;
		background: var(--cloth);
	}
	svg {
		position: absolute;
		width: 0;
		height: 0;
	}
	.cloth {
		position: absolute;
		inset: 0;
		filter: url(#linen);
		mix-blend-mode: soft-light;
		opacity: 0.6;
	}
	.band::after {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(
			circle at 25% -20%,
			rgb(255 240 215 / 0.12),
			rgb(0 5 15 / 0.38) 80%
		);
	}
	.foil {
		position: absolute;
		z-index: 1;
		inset: auto 0 1rem;
		height: 0.6rem;
		background: var(--foil) var(--glint, 20%) 0 / 300% 100%;
		mask: linear-gradient(#000 0 1px, #0000 1px 3px, #000 3px 6px, #0000 6px 8.6px, #000 8.6px);
	}
	@media (max-width: 699px) {
		.band {
			height: 15rem;
		}
	}
</style>
