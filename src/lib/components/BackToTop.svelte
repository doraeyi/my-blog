<!-- Back to the top, once you're a couple of screens into a page. -->
<script lang="ts">
	let shown = $state(false);

	$effect(() => {
		const onScroll = () => (shown = scrollY > innerHeight * 1.8);
		onScroll();
		addEventListener('scroll', onScroll, { passive: true });
		return () => removeEventListener('scroll', onScroll);
	});

	function toTop() {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
		// Keyboard users land at the start of the page, not left on a button that's gone.
		document.getElementById('main')?.focus({ preventScroll: true });
	}
</script>

<button
	type="button"
	class="btn to-top no-print"
	class:shown
	onclick={toTop}
	aria-label="回到頁面頂端"
	tabindex={shown ? 0 : -1}
>
	<span aria-hidden="true">↑</span>回頂端
</button>

<style>
	.to-top {
		position: fixed;
		z-index: 40;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(1rem, env(safe-area-inset-bottom));
		opacity: 0;
		visibility: hidden;
		translate: 0 0.5rem;
		transition:
			opacity 0.2s,
			translate 0.2s,
			visibility 0.2s;
	}
	.to-top.shown {
		opacity: 1;
		visibility: visible;
		translate: 0 0;
	}
</style>
