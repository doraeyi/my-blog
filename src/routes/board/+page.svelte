<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import PostMap from '$lib/components/PostMap.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const tagTotal = $derived(new Set(data.posts.flatMap((p) => p.tags)).size);
</script>

<Seo title="文章關聯圖" description="所有文章攤在同一張圖上，用共同的標籤連起來。" />

<div class="mx-auto max-w-[80rem] px-6 pb-16">
	<PageHeader
		title="文章關聯圖"
		description="每一篇文章都連到它的標籤。移到文章上看它有哪些標籤，移到標籤上看它串起哪幾篇。"
	>
		<p class="font-mono text-xs tracking-widest text-ink-muted">
			{data.posts.length} 篇文章 · {tagTotal} 個標籤
		</p>
	</PageHeader>

	{#if data.posts.length === 0}
		<EmptyState title="圖上還沒有文章" note="第一篇文章發布之後，線就會開始連。" />
	{:else}
		<p class="mb-2 font-mono text-xs tracking-widest text-ink-muted md:hidden">
			← 左右滑動看整張圖 →
		</p>
		<!-- On a phone the wall reaches out toward the edges of the sheet. -->
		<div class="-mx-4 sm:mx-0">
			<PostMap posts={data.posts} />
		</div>
	{/if}
</div>
