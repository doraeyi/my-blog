<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import { reveal } from '$lib/actions/reveal';
	import { resolve } from '$app/paths';
	import Star from '@lucide/svelte/icons/star';
	import FolderGit2 from '@lucide/svelte/icons/folder-git-2';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<Seo title="作品" description="做過的專案與 GitHub 上的作品。" />

<div class="mx-auto max-w-5xl px-6 pb-16">
	<PageHeader title="作品" description="寫過的程式和 side project，原始碼都在 GitHub。" />

	{#if data.projects.length === 0}
		<p class="mt-8 text-sm text-ink-muted">作品還在整理，晚點再來看。</p>
	{/if}

	<!-- Every project, newest first. -->
	<div class="projects">
		{#each data.projects as project, index (project.id)}
			<a
				href={resolve('/portfolio/[id]', { id: project.id })}
				class="project"
				use:reveal={{ delay: (index % 3) * 110, y: 12 }}
			>
				<span class="project-no font-mono">No. {String(index + 1).padStart(2, '0')}</span>
				<span class="owner font-mono"
					><FolderGit2 class="size-3.5" />{project.githubOwner}</span
				>
				<h2 class="project-title font-display">
					<span class="ink-line">{project.githubRepo}</span>
				</h2>
				{#if project.description}
					<p class="project-desc">{project.description}</p>
				{/if}
				<span class="project-foot font-mono">
					<span class="flex items-center gap-1"><Star class="size-3.5" />{project.starCount}</span>
					{#if project.caseReport}<span class="report">有專案回顧</span>{/if}
					<span class="project-go" aria-hidden="true">看看 →</span>
				</span>
			</a>
		{/each}
	</div>
</div>
