<!-- An error: raked gravel, and a mark where a rock used to be. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	let { status, message, children }: { status: number; message: string; children: Snippet } =
		$props();
</script>

<section class="gone">
	<h1><span class="sr-only">錯誤 </span>{status}</h1>
	<p class="what">{status === 404 ? '這裡沒有石頭，只有沙。' : '沙子亂了，等一下再來。'}</p>
	<p class="why">{message}</p>
	<div class="ways">{@render children()}</div>
</section>

<style>
	.gone {
		max-width: 72rem;
		margin-inline: auto;
		padding: 3.5rem 1.5rem 4rem;
	}
	h1 {
		font-family: var(--font-display);
		font-size: clamp(5rem, 15vw, 11rem);
		font-weight: 400;
		line-height: 1;
	}
	.what {
		margin-top: 1.5rem;
		font-family: var(--font-display);
		font-size: clamp(1.5rem, 3.5vw, 2.25rem);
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
