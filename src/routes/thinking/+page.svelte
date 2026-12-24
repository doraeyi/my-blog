<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import { reveal } from '$lib/actions/reveal';
	import { timeAgo } from '$lib/format';
	import Globe from '@lucide/svelte/icons/globe';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo title="筆記" description="想到什麼寫什麼，看完什麼順手丟上來。" />

<div class="mx-auto max-w-3xl px-6 pb-16">
	<PageHeader title="筆記" description="想到什麼寫什麼，看完什麼順手丟上來。" />

	{#if data.thoughts.length === 0}
		<EmptyState title="還沒有筆記" note="安靜也是一種狀態，下次來可能就有了。" />
	{:else}
		<!-- One slip per thought, newest first -->
		<div class="slips">
			{#each data.thoughts as t, i (t.id)}
				<div class="slip" class:right={i % 2} use:reveal={{ delay: 60, y: 12 }}>
					<p class="slip-time font-mono">
						<time datetime={t.createdAt.toISOString()} title={t.createdAt.toLocaleString('zh-TW')}>
							{timeAgo(t.createdAt)}
						</time>
						<span>No.{String(data.thoughts.length - i).padStart(3, '0')}</span>
					</p>
					<p class="slip-body">{t.body}</p>
					{#if t.linkUrl}
						<!-- eslint-disable svelte/no-navigation-without-resolve -- external link the author attached -->
						<a href={t.linkUrl} target="_blank" rel="noopener" class="slip-link">
							<Globe class="size-4 shrink-0" />
							<span class="truncate">{t.linkHost}</span>
							<ArrowUpRight class="arrow ml-auto size-4 shrink-0" />
						</a>
						<!-- eslint-enable svelte/no-navigation-without-resolve -->
					{/if}
				</div>
			{/each}
		</div>
		<p class="mt-14 text-center text-sm text-ink-muted/80 italic">更多時候，只是想說給空氣聽。</p>
	{/if}
</div>
