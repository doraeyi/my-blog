<!-- 目錄: every section and the pages inside it, from site-nav. -->
<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import { reveal } from '$lib/actions/reveal';
	import { chapters } from '$lib/site-nav';
</script>

<Seo title="目錄" description="這個網站有哪些頁面：關於、作品收藏、文章、筆記和留言。" />

<div class="mx-auto max-w-4xl px-6 pb-16">
	<PageHeader
		title="目錄"
		description="整個網站的頁面都在這裡。"
	/>

	<ol class="chapters">
		{#each chapters as d, i (d.id)}
			<li class="chapter" use:reveal={{ delay: i * 70, y: 10 }} style="--c: {d.color}">
				<!-- eslint-disable svelte/no-navigation-without-resolve -- static app paths (some with a query) from site-nav -->
				<a href={d.href} class="chapter-line">
					<span class="chapter-no">{d.no}</span>
					<span class="chapter-name">{d.label}</span>
					<span class="leader" aria-hidden="true"></span>
				</a>
				{#if d.cards.length}
					<ul class="entries">
						{#each d.cards as c (c.href)}
							<li>
								<a href={c.href} class="entry">
									<span class="entry-name"
										>{c.plain ?? c.label}{#if c.plain && c.plain !== c.label}<span
												class="entry-alias">{c.label}</span
											>{/if}</span
									>
									<span class="entry-note">{c.note}</span>
								</a>
							</li>
						{/each}
					</ul>
				{:else if d.blurb}
					<p class="entry-note blurb">{d.blurb}</p>
				{/if}
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</li>
		{/each}
	</ol>
</div>
