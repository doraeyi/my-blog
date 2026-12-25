<!-- A page's name, as wide as its column, with a full stop: it's a sentence too. -->
<script lang="ts">
	import Letters from './Letters.svelte';
	import { wave } from './wave';
	let { text }: { text: string } = $props();
	let el: HTMLElement;
	const latin = $derived((text.match(/[\p{Script=Latin}\d\s.-]/gu) ?? []).length);
	/** How many characters wide it is; Latin letters are a little over half of one. */
	const wide = $derived(Math.max(2, text.length - latin * 0.4) + 0.8);
	$effect(() => {
		void text;
		return wave(el, { sweep: true });
	});
</script>

<div class="room">
	<h1 bind:this={el} class:short={text.length < 7} style="--n: {wide.toFixed(1)}">
		<Letters {text} w={800} /><span aria-hidden="true">。</span>
	</h1>
</div>

<style>
	.room {
		container-type: inline-size;
	}
	h1 {
		font-size: clamp(2.4rem, 100cqw / var(--n), 13rem);
		line-height: 1.12;
		letter-spacing: -0.02em;
		overflow-wrap: anywhere;
	}
	.short {
		white-space: nowrap;
	}
	h1 > span[aria-hidden] {
		font-weight: 250;
		margin-left: -0.08em;
		font-size: 0.6em;
	}
</style>
