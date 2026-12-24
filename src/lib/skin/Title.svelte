<!-- A page's name, embroidered. -->
<script lang="ts">
	import Stitch from './Stitch.svelte';
	let { text }: { text: string } = $props();
</script>

<h1><Stitch {text} /></h1>

<style>
	h1 {
		font-size: clamp(2.9rem, 9vw, 6.4rem);
		line-height: 1.15;
	}
</style>
