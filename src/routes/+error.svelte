<!--
	Something's missing or broken: the skin's own ErrorScene, then the ways back
	(home, search, the contents page, and signing in when that's what it takes).
-->
<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import ErrorScene from '$lib/skin/ErrorScene.svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { search } from '$lib/search.svelte';

	const missing = $derived(page.status === 404);
	const message = $derived(
		missing
			? '這一頁不在這裡。可能搬走了、改名了，或是網址少打一個字。'
			: (page.error?.message ?? '')
	);
</script>

<Seo title={missing ? '找不到這一頁' : `${page.status} 錯誤`} noindex />

<ErrorScene status={page.status} {message}>
	{#if page.status === 401}<a href={resolve('/login')} class="btn primary">前往登入</a>{/if}
	<a href={resolve('/')} class="btn" class:primary={page.status !== 401}>回首頁</a>
	<button type="button" class="btn" onclick={() => (search.open = true)}>搜尋</button>
	<a href={resolve('/contents')} class="btn">看目錄</a>
</ErrorScene>
