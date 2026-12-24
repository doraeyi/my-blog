<!-- The posts on either side of this one, and a few related ones. -->
<script lang="ts">
	import type { PostNav } from '$lib/server/content-index';
	import { reveal } from '$lib/actions/reveal';

	let { nav }: { nav: PostNav } = $props();

	const kindLabel = { blog: '文章', article: '技術文章', mood: '心情' } as const;
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- paths come from the server-built content index -->
{#if nav.prev || nav.next}
	<nav aria-label="上一篇與下一篇" class="mt-16">
		<div class="sides">
			{#if nav.prev}
				<a href={nav.prev.path} class="side" use:reveal={{ y: 12 }}>
					<span class="side-kicker font-mono">← 上一篇</span>
					<span class="side-title font-display"><span class="ink-line">{nav.prev.title}</span></span
					>
				</a>
			{:else}
				<span class="hidden sm:block"></span>
			{/if}
			{#if nav.next}
				<a href={nav.next.path} class="side next" use:reveal={{ delay: 120, y: 12 }}>
					<span class="side-kicker font-mono">下一篇 →</span>
					<span class="side-title font-display"><span class="ink-line">{nav.next.title}</span></span
					>
				</a>
			{/if}
		</div>
	</nav>
{/if}

{#if nav.related.length > 0}
	<section class="mt-16">
		<h2 class="related-head font-mono">你可能也會想看</h2>
		<div class="related">
			{#each nav.related as item, i (item.path)}
				<a
					href={item.path}
					class="rel kind-{item.kind}"
					use:reveal={{ delay: i * 110, y: 12 }}
				>
					<span class="rel-kind font-mono">{kindLabel[item.kind]}</span>
					<span class="rel-title font-display"><span class="ink-line">{item.title}</span></span>
					<span class="rel-date font-mono">{item.date.toLocaleDateString('zh-TW')}</span>
				</a>
			{/each}
		</div>
	</section>
{/if}

<!-- eslint-enable svelte/no-navigation-without-resolve -->
