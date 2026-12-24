<!-- The top of a post: what kind it is, its title, the facts, and its tags. -->
<script lang="ts">
	import { resolve } from '$app/paths';

	let {
		kind,
		title,
		date,
		minutes,
		views,
		tags = []
	}: {
		kind: 'blog' | 'article' | 'mood';
		title: string;
		/** Display date, e.g. 2026-07-01 or 2026/7/1. */
		date: string;
		minutes?: number;
		views: number;
		tags?: string[];
	} = $props();

	const kindLabel = { blog: '長文', article: '技術文章', mood: '心情' } as const;
</script>

<header class="post-head kind-{kind}">
	<p class="post-kind">{kindLabel[kind]}</p>
	<h1 class="post-title">{title}</h1>
	<p class="post-facts">
		<span>{date}</span>
		{#if minutes}<span>讀完約 {minutes} 分鐘</span>{/if}
		<span>{views} 次瀏覽</span>
	</p>
	{#if tags.length}
		<ul class="post-tags" aria-label="標籤">
			{#each tags as tag (tag)}
				<li><a href={resolve('/tags/[tag]', { tag })} class="chip">#{tag}</a></li>
			{/each}
		</ul>
	{/if}
</header>
