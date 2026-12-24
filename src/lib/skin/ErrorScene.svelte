<!-- An empty pocket, turned inside out: white lining, a bit of lint, the message. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Stitch from './Stitch.svelte';
	let { status, message, children }: { status: number; message: string; children: Snippet } =
		$props();
</script>

<section class="scene">
	<div class="lining">
		<svg viewBox="0 0 400 460" preserveAspectRatio="none" aria-hidden="true">
			<path
				class="bag"
				d="M20 0H380C376 120 398 260 372 380C350 452 270 456 200 456S50 452 28 380C2 260 24 120 20 0Z"
			/>
			<path
				class="sew"
				d="M34 0C38 124 18 260 42 372C62 438 134 442 200 442S338 438 358 372C382 260 362 124 366 0"
			/>
		</svg>
		<div class="in">
			<h1><Stitch text={String(status)} /></h1>
			<p class="big">{status === 404 ? '口袋是空的' : '口袋破了一個洞'}</p>
			<p>{message}</p>
			<div class="ways">{@render children()}</div>
		</div>
	</div>
</section>

<style>
	.scene {
		display: grid;
		justify-items: center;
		min-height: 80svh;
		padding: 0 1rem 4rem;
		background: var(--denim);
	}
	.lining {
		position: relative;
		display: grid;
		place-items: center;
		width: min(34rem, 100%);
		min-height: 34rem;
		color: #1b1f2a;
		transform-origin: top;
		animation: turn-out 0.6s cubic-bezier(0.2, 1.3, 0.4, 1);
	}
	@keyframes turn-out {
		from {
			transform: scaleY(0);
		}
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 10px 12px rgb(4 12 30 / 0.5));
	}
	.bag {
		fill: #f3f5f8;
	}
	.sew {
		fill: none;
		stroke: #9aa8bd;
		stroke-width: 2;
		stroke-dasharray: 7 5;
		vector-effect: non-scaling-stroke;
	}
	.in {
		position: relative;
		padding: 2rem 3.25rem;
		text-align: center;
	}
	h1 {
		font-size: 6rem;
		line-height: 1;
	}
	.big {
		margin-top: 0.6rem;
		font-size: 1.7rem;
		font-weight: 900;
	}
	.ways {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
		margin-top: 1.5rem;
	}
	.ways :global(.btn:not(.primary)) {
		background: #fff;
		color: #1b1f2a;
	}
	@media (prefers-reduced-motion: reduce) {
		.lining {
			animation: none;
		}
	}
</style>
