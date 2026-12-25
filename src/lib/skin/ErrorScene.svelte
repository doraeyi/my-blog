<!-- An error: that dish is off, struck through on the wall. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	let { status, message, children }: { status: number; message: string; children: Snippet } =
		$props();
</script>

<section class="off">
	<div class="strips" aria-hidden="true">
		{#each [...String(status)] as d, i (i)}
			<span class="paper-{['yellow', 'pink', 'green'][i % 3]}" style="--r: {[-3, 1.5, 4][i % 3]}deg"
				>{d}</span
			>
		{/each}
		<svg viewBox="0 0 300 60" preserveAspectRatio="none"
			><path pathLength="1" d="M4 40C70 22 120 50 170 26S260 30 296 12" /></svg
		>
	</div>
	<h1>
		<span class="sr-only">錯誤 {status}，</span>{status === 404
			? '這道菜今天沒有'
			: '廚房出了點狀況'}
	</h1>
	<p>{message}</p>
	<div class="ways">{@render children()}</div>
</section>

<style>
	.off {
		display: grid;
		justify-items: center;
		padding: 3.5rem 1.25rem 4rem;
		text-align: center;
	}
	.strips {
		position: relative;
		display: flex;
		gap: 0.8rem;
	}
	.strips span {
		display: grid;
		place-items: center;
		width: clamp(5rem, 22vw, 9rem);
		aspect-ratio: 5 / 8;
		background: var(--paper);
		box-shadow: 0 0.4rem 0.9rem rgb(40 20 10 / 0.3);
		color: var(--paper-ink);
		font-family: var(--font-display);
		font-size: clamp(5rem, 20vw, 9rem);
		rotate: var(--r);
	}
	svg {
		position: absolute;
		inset: 30% -4% auto;
		width: 108%;
		height: 40%;
		fill: none;
		stroke: #d8232a;
		stroke-width: 9;
		stroke-linecap: round;
		stroke-dasharray: 1;
		animation: strike 0.5s 0.4s ease-in backwards;
	}
	@keyframes strike {
		from {
			stroke-dashoffset: 1;
		}
	}
	h1 {
		margin-top: 2rem;
		font-family: var(--font-display);
		font-size: clamp(2rem, 6vw, 3.2rem);
		font-weight: 400;
	}
	p {
		max-width: 32rem;
		margin-top: 0.5rem;
		color: var(--muted);
		font-size: 1.05rem;
	}
	.ways {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.7rem;
		margin-top: 1.75rem;
	}
	@media (prefers-reduced-motion: reduce) {
		svg {
			animation: none;
		}
	}
</style>
