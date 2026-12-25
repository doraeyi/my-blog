<!-- An error: a dial with no hour on it, hands stopped. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	let { status, message, children }: { status: number; message: string; children: Snippet } =
		$props();
</script>

<section class="stopped">
	<h1><span class="sr-only">錯誤 </span>{status}</h1>
	<p class="what">{status === 404 ? '錶面上沒有這個鐘點。' : '錶停了，等一下再來。'}</p>
	<p class="why">{message}</p>
	<div class="ways">{@render children()}</div>
</section>

<style>
	.stopped {
		max-width: 72rem;
		margin-inline: auto;
		padding: 3.5rem 1.5rem 4rem;
	}
	h1 {
		font-family: var(--font-display);
		font-size: clamp(5rem, 15vw, 11rem);
		font-weight: 300;
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}
	.what {
		margin-top: 1.25rem;
		font-size: clamp(1.4rem, 3.2vw, 2rem);
		font-weight: 300;
	}
	.why {
		margin-top: 0.75rem;
		color: var(--muted);
	}
	.ways {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
		margin-top: 2rem;
	}
</style>
