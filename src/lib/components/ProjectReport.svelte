<!-- A project written up: the brief, Liam's role, then problem, process, solution and result. -->
<script lang="ts">
	import { reveal } from '$lib/actions/reveal';
	import { proseEnhance } from '$lib/actions/prose';

	let {
		brief,
		role,
		sections
	}: {
		brief: string;
		role: string;
		sections: { key: string; html: string }[];
	} = $props();

	const LABELS: Record<string, string> = {
		problem: '問題',
		investigation: '過程',
		solution: '解法',
		result: '成果'
	};
</script>

<section class="report" aria-labelledby="case-report-title">
	<header use:reveal class="report-head">
		<h2 id="case-report-title" class="font-display text-2xl text-case-900">專案回顧</h2>
		{#if brief}
			<p class="mt-2 text-case-800">{brief}</p>
		{/if}
		{#if role}
			<p class="mt-3 text-sm text-ink-muted">
				我的角色 · <span class="text-case-900">{role}</span>
			</p>
		{/if}
	</header>

	<ol class="mt-6 space-y-5">
		{#each sections as s, i (s.key)}
			<li use:reveal={{ delay: i * 80, y: 10 }} class="index-card report-card rounded-sm">
				<p class="report-label">
					<span class="report-no">{String(i + 1).padStart(2, '0')}</span>
					{LABELS[s.key] ?? s.key}
				</p>
				<div class="prose prose-sm max-w-none text-case-900" use:proseEnhance={s.html}>
					<!-- eslint-disable-next-line svelte/no-at-html-tags -- rendered via renderMarkdown() + rehype-sanitize from admin-written Markdown -->
					{@html s.html}
				</div>
			</li>
		{/each}
	</ol>
</section>

<style>
	.report {
		margin-top: 2.5rem;
	}
	.report-card {
		padding: 1.25rem 1.5rem;
	}
	.report-label {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
		margin-bottom: 0.5rem;
		font-family: var(--font-display);
		font-size: 1.2rem;
		font-weight: var(--display-weight);
	}
	.report-no {
		color: var(--accent);
	}
</style>
