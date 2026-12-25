<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import Home from '$lib/skin/Home.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo />
<Home home={data.home} />
