<!-- A page's name, brushed on a fluorescent strip and taped up. -->
<script lang="ts">
	import { page } from '$app/state';
	import { pageFor } from './pages';
	import { paperFor } from './papers';
	let { text }: { text: string } = $props();
</script>

<h1 class="sheet paper-{paperFor(pageFor(page.url)?.id)}" class:long={text.length > 9}>{text}</h1>

<style>
	.sheet {
		position: relative;
		width: fit-content;
		max-width: 100%;
		padding: 0.12em 0.45em 0.18em;
		background: var(--paper);
		box-shadow: 0 0.4rem 0.8rem rgb(40 20 10 / 0.25);
		color: var(--paper-ink);
		font-family: var(--font-display);
		font-size: clamp(3.2rem, 10vw, 6.5rem);
		font-weight: 400;
		line-height: 1.15;
		overflow-wrap: anywhere;
		rotate: -1.6deg;
		transform-origin: 8% 0;
		animation: slap 0.45s cubic-bezier(0.2, 1.3, 0.4, 1) backwards;
	}
	.long {
		font-size: clamp(2.1rem, 6vw, 3.8rem);
	}
	.sheet::before,
	.sheet::after {
		content: '';
		position: absolute;
		top: -0.7rem;
		left: 1.2rem;
		width: 4rem;
		height: 1.4rem;
		background: var(--tape);
		rotate: -4deg;
	}
	.sheet::after {
		right: 1.2rem;
		left: auto;
		rotate: 3deg;
	}
	@keyframes slap {
		from {
			transform: rotate(9deg) translateY(-1.5rem);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sheet {
			animation: none;
		}
	}
</style>
