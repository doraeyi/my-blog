<!-- A page's name, set in keycaps that drop onto the board one after another. -->
<script lang="ts">
	import { titleWords } from '$lib/title-words';

	let { text }: { text: string } = $props();
	const caps = $derived(
		titleWords(text)
			.map((w) => w.map((c) => c.ch).join(''))
			.filter((w) => w.trim())
	);
</script>

<h1 class="caps" class:many={caps.length > 5}>
	<span class="sr-only">{text}</span>
	{#each caps as cap, i (i)}
		<span class="kc" class:first={i === 0} style="--i: {Math.min(i, 12)}" aria-hidden="true"
			><span>{cap}</span></span
		>
	{/each}
</h1>

<style>
	.caps {
		--k: clamp(3.4rem, 9vw, 6.2rem);
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--k) * 0.12) calc(var(--k) * 0.07);
		view-transition-name: page-key;
		width: fit-content;
		max-width: 100%;
	}
	.many {
		--k: clamp(2.7rem, 6.4vw, 4.6rem);
	}
	.kc {
		display: block;
		min-width: var(--k);
		max-width: 100%;
		height: var(--k);
		padding: calc(var(--k) * 0.04) calc(var(--k) * 0.08) calc(var(--k) * 0.1);
		border-radius: calc(var(--k) * 0.15);
		background: var(--cap-top);
		color: var(--cap-ink);
		box-shadow: 0 calc(var(--k) * 0.1) 0 var(--cap-side);
		font-family: var(--font-display);
		font-size: calc(var(--k) * 0.52);
		font-weight: 900;
		line-height: 1;
		animation: drop 0.4s calc(var(--i) * 45ms) cubic-bezier(0.2, 1.4, 0.4, 1) both;
	}
	.kc span {
		display: grid;
		place-items: center;
		height: 100%;
		padding-inline: calc(var(--k) * 0.12);
		overflow: hidden;
		border-radius: calc(var(--k) * 0.11);
		background: var(--cap-dish);
		white-space: nowrap;
	}
	.first {
		--cap-top: #5f35e0;
		--cap-dish: #6d44ec;
		--cap-side: #3a1aa3;
		--cap-ink: #fff;
	}
	@keyframes drop {
		from {
			transform: translateY(calc(var(--k) * -0.35));
			box-shadow: 0 calc(var(--k) * 0.5) 0 -0.4rem rgb(0 0 0 / 0.12);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.kc {
			animation: none;
		}
	}
</style>
