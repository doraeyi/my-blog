<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Seo from '$lib/components/Seo.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Heart from '@lucide/svelte/icons/heart';
	import MessageCircle from '@lucide/svelte/icons/message-circle';
	import Share2 from '@lucide/svelte/icons/share-2';
	import Eye from '@lucide/svelte/icons/eye';
	import Check from '@lucide/svelte/icons/check';
	import X from '@lucide/svelte/icons/x';
	import { reveal } from '$lib/actions/reveal';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let query = $state('');
	let showAllTags = $state(false);
	let copiedPath = $state<string | null>(null);

	const sorts = [
		{ key: 'new', label: '最新' },
		{ key: 'old', label: '最舊' },
		{ key: 'hot', label: '最常被閱讀' }
	] as const;

	/** Current URL with some params swapped — keeps filters composable. */
	function withParams(changes: Record<string, string | null>) {
		// Scratch copy for building an href, never stored in state.
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const params = new URLSearchParams(page.url.searchParams);
		for (const [k, v] of Object.entries(changes)) {
			if (v === null) params.delete(k);
			else params.set(k, v);
		}
		const qs = params.toString();
		return `${resolve('/blog')}${qs ? `?${qs}` : ''}`;
	}

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return data.list;
		return data.list.filter((e) =>
			`${e.title} ${e.excerpt} ${e.tags.join(' ')}`.toLowerCase().includes(q)
		);
	});

	// Guide cards between months (one guide for the whole list when sorted by reads).
	const groups = $derived.by(() => {
		const out: { label: string; items: typeof filtered }[] = [];
		for (const e of filtered) {
			const label =
				data.sort === 'hot'
					? '依閱讀次數'
					: `${e.date.getFullYear()} · ${String(e.date.getMonth() + 1).padStart(2, '0')}`;
			const last = out.at(-1);
			if (last?.label === label) last.items.push(e);
			else out.push({ label, items: [e] });
		}
		return out;
	});

	const visibleTags = $derived(showAllTags ? data.tags : data.tags.slice(0, 10));

	const stampDate = (d: Date) =>
		`${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;

	async function share(path: string, title: string) {
		const url = page.url.origin + path;
		if (navigator.share) {
			try {
				await navigator.share({ title, url });
				return;
			} catch {
				// user dismissed the sheet — fall through to copying
			}
		}
		await navigator.clipboard.writeText(url);
		copiedPath = path;
		setTimeout(() => (copiedPath = null), 1600);
	}

	const pageTitle = $derived(
		data.tag ? `#${data.tag}` : (data.categories.find((c) => c.key === data.cat)?.label ?? '文章')
	);
</script>

<Seo
	title={data.cat || data.tag ? `${pageTitle} · 文章` : '文章'}
	description="記錄技術探索、開發心得與生活碎片。"
/>

<div class="mx-auto max-w-4xl px-6 pb-16">
	<PageHeader
		title={pageTitle}
		description="踩過的坑、做東西的過程，還有一些當下的心情。"
	>
				<div class="space-y-4 font-mono text-sm text-ink-muted">
			<label class="flex items-baseline gap-3">
				<span class="shrink-0 tracking-widest">找文章</span>
				<input
					bind:value={query}
					type="search"
					placeholder="標題、內容或標籤…"
					class="w-full border-0 border-b border-dashed border-border-case bg-transparent px-0 py-1 font-sans text-base text-ink placeholder:text-ink-muted/60 focus:border-accent focus:ring-0"
				/>
			</label>
			<!-- Sorting and the clue tags are the second thing you reach for: folded
			     away until asked for (or already in use), so the list starts sooner. -->
			<details class="more" open={data.sort !== 'new' || !!data.tag}>
				<summary class="tracking-widest">
					排序與標籤<span class="more-hint">
						共 {data.totals.posts} 篇 · {data.totals.tags} 個標籤 · 讀過 {data.totals.views} 次</span
					>
				</summary>
				<div class="mt-3 space-y-4">
					<p class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
						<span class="tracking-widest">排序</span>
						{#each sorts as s, i (s.key)}
							{#if i > 0}<span aria-hidden="true">/</span>{/if}
							<!-- eslint-disable svelte/no-navigation-without-resolve -- withParams() builds on resolve('/blog') -->
							<a
								href={withParams({ sort: s.key === 'new' ? null : s.key })}
								data-sveltekit-noscroll
								class="underline-offset-4 {data.sort === s.key
									? 'text-ink underline decoration-accent decoration-2'
									: 'hover:text-ink'}"
							>
								{s.label}
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						{/each}
					</p>
					{#if data.tags.length}
						<p class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
							<span class="tracking-widest">標籤</span>
							{#each visibleTags as t (t.name)}
								<!-- eslint-disable svelte/no-navigation-without-resolve -- withParams() builds on resolve('/blog') -->
								<a
									href={withParams({ tag: data.tag === t.name ? null : t.name })}
									class="tag-link {data.tag === t.name ? 'is-on' : ''}"
								>
									#{t.name}<sup class="ml-0.5 text-[0.6rem] opacity-60">{t.count}</sup>
								</a>
								<!-- eslint-enable svelte/no-navigation-without-resolve -->
							{/each}
							{#if data.tags.length > 10}
								<button
									type="button"
									class="text-xs underline underline-offset-4 hover:text-ink"
									onclick={() => (showAllTags = !showAllTags)}
								>
									{showAllTags ? '收起' : `其餘 ${data.tags.length - 10} 個`}
								</button>
							{/if}
						</p>
					{/if}
				</div>
			</details>
		</div>
	</PageHeader>

	<!-- Categories: the open one is marked -->
	<nav class="cats" aria-label="分類">
		{#each data.categories as c (c.label)}
			<!-- eslint-disable svelte/no-navigation-without-resolve -- withParams() builds on resolve('/blog') -->
			<a
				href={withParams({ cat: c.key })}
				class="cat"
				class:is-on={data.cat === c.key}
				aria-current={data.cat === c.key ? 'page' : undefined}
				data-sveltekit-noscroll
			>
				{c.label}<span class="cat-count">{c.count}</span>
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{/each}
	</nav>

	{#if data.tag}
		<!-- eslint-disable svelte/no-navigation-without-resolve -- withParams() builds on resolve('/blog') -->
		<a
			href={withParams({ tag: null })}
			class="mt-5 inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-ink"
		>
			只看 #{data.tag}
			<X class="size-3" />
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	{/if}

	{#if filtered.length === 0}
		<p class="py-16 text-center font-mono text-sm text-ink-muted">
			{query ? `找不到跟「${query}」有關的文章。` : '這一類還沒有文章。'}
		</p>
	{/if}

	{#each groups as group (group.label)}
		{@const [year, month] = group.label.split(' · ')}
		<section class="month">
			<h2 class="month-head" aria-label={group.label}>
				{#if month}
					<span class="month-no font-display">{month}</span>
					<span class="month-year font-mono">{year}</span>
				{:else}
					<span class="month-year font-mono">{group.label}</span>
				{/if}
				<span class="month-rule" aria-hidden="true"></span>
				<span class="month-count font-mono">{group.items.length} 篇</span>
			</h2>
			<div class="files">
				{#each group.items as entry, k (entry.path)}
					{@const n = filtered.indexOf(entry)}
					<article
						class="file kind-{entry.kind}"
						use:reveal={{ delay: (k % 4) * 90, y: 12 }}
					>
						<p class="file-meta font-mono">
							<span class="file-kind">{entry.kindLabel}</span>
							<time datetime={entry.date.toISOString()}>{stampDate(entry.date)}</time>
						</p>
						<h3 class="file-title font-display">
							<!-- eslint-disable svelte/no-navigation-without-resolve -- entry.path is a full app path -->
							<a href={entry.path} class="after:absolute after:inset-0"
								><span class="ink-line">{entry.title}</span></a
							>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						</h3>
						{#if entry.excerpt}
							<p class="file-excerpt">{entry.excerpt}</p>
						{/if}
						{#if entry.tags.length}
							<p class="file-tags font-mono">
								{#each entry.tags as t (t)}<span>#{t}</span>{/each}
							</p>
						{/if}
						<div class="file-foot font-mono">
							<span class="flex items-center gap-1" title="按讚"
								><Heart class="size-3.5" />{entry.likes}</span
							>
							<!-- eslint-disable svelte/no-navigation-without-resolve -- entry.path is a full app path -->
							<a href="{entry.path}#comments" class="foot-btn">
								<MessageCircle class="size-3.5" />{entry.comments ? entry.comments : '留言'}
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
							<button type="button" onclick={() => share(entry.path, entry.title)} class="foot-btn">
								{#if copiedPath === entry.path}
									<Check class="size-3.5" /> 已複製
								{:else}
									<Share2 class="size-3.5" /> 分享
								{/if}
							</button>
							<span class="views ml-auto flex items-center gap-1" title="閱讀次數">
								<Eye class="size-3.5" />{entry.views}
							</span>
							<span class="file-go" aria-hidden="true">打開 →</span>
						</div>
					</article>
				{/each}
			</div>
		</section>
	{/each}
</div>
