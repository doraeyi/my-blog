<!-- An error: a sentence that breaks off. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Letters from './Letters.svelte';
	import { wave } from './wave';
	let { status, message, children }: { status: number; message: string; children: Snippet } =
		$props();
	let el: HTMLElement;
	$effect(() => wave(el, { sweep: true }));
</script>

<section class="cut">
	<h1 bind:this={el}>
		<Letters text={status === 404 ? '這一句沒有' : '這一句說到一半'} w={800} /><span class="gone"
			>{status === 404 ? '下文' : '卡住了'}</span
		>
	</h1>
	<p><b>{status}</b> {message}</p>
	<div class="ways">{@render children()}</div>
</section>

<style>
	.cut {
		padding: clamp(3rem, 12svh, 8rem) clamp(1.25rem, 4vw, 4rem) 4rem;
		background: var(--tone);
		color: var(--on-tone);
		min-height: 75svh;
	}
	h1 {
		font-size: clamp(2.9rem, 12.4vw, 13rem);
		line-height: 1.1;
		letter-spacing: -0.02em;
	}
	/* The rest of it, only just there. */
	.gone {
		white-space: nowrap;
		font-weight: 100;
		opacity: 0.45;
	}
	p {
		margin-top: 2rem;
		font-size: 1.25rem;
	}
	.ways {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
		margin-top: 1.75rem;
	}
</style>
