<!-- The top of a page: its name, one line about it, and whatever the page adds. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Title from '$lib/skin/Title.svelte';

	let {
		title,
		description,
		children
	}: {
		title: string;
		description?: string;
		/** Extra content under the description (stats, search, …). */
		children?: Snippet;
	} = $props();
</script>

<header class="page-head">
	<Title text={title} />
	{#if description}<p class="page-desc">{description}</p>{/if}
	{#if children}<div class="page-extra">{@render children()}</div>{/if}
</header>
