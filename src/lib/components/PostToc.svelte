<!--
	Table of contents for an article, read from the rendered headings inside
	`container`. Desktop: sticky beside the text, a marker sliding along to the
	section being read. Phones: collapsed above the body. Hidden when the post
	has fewer than two headings.
-->
<script lang="ts">
	import { ensureHeadingIds, headingText } from '$lib/actions/prose';

	let {
		container,
		variant
	}: {
		container: HTMLElement | undefined;
		/** `side` = sticky desktop column, `inline` = collapsible card for small screens. */
		variant: 'side' | 'inline';
	} = $props();

	interface Item {
		id: string;
		text: string;
		level: number;
	}

	let items = $state<Item[]>([]);
	let activeId = $state<string | null>(null);
	let open = $state(false);
	let listEl: HTMLOListElement | undefined = $state();
	let markY = $state<number | null>(null);

	// Where the marker sits: level with the current section's line.
	$effect(() => {
		const id = activeId;
		const li = listEl
			?.querySelector<HTMLElement>(`[href="#${CSS.escape(id ?? '')}"]`)
			?.closest<HTMLElement>('li');
		markY = li ? li.offsetTop + li.offsetHeight / 2 : null;
	});

	const minLevel = $derived(items.length ? Math.min(...items.map((i) => i.level)) : 2);

	$effect(() => {
		const root = container;
		if (!root) return;
		let observer: IntersectionObserver | undefined;

		function read() {
			ensureHeadingIds(root!);
			const headings = Array.from(root!.querySelectorAll<HTMLElement>('h2, h3'));
			items = headings.map((h) => ({
				id: h.id,
				text: headingText(h),
				level: Number(h.tagName[1])
			}));

			observer?.disconnect();
			observer = new IntersectionObserver(
				(entries) => {
					const hit = entries.find((e) => e.isIntersecting);
					if (hit) activeId = hit.target.id;
				},
				{ rootMargin: '-15% 0px -70% 0px' }
			);
			headings.forEach((h) => observer!.observe(h));
		}

		// The body is inserted by {@html} / a component; read once it is in place,
		// and again if it changes (navigating between posts reuses this page).
		const raf = requestAnimationFrame(read);
		const mo = new MutationObserver(() => read());
		mo.observe(root, { childList: true });
		return () => {
			cancelAnimationFrame(raf);
			mo.disconnect();
			observer?.disconnect();
		};
	});

	function jump(e: MouseEvent, id: string) {
		const el = document.getElementById(id);
		if (!el) return;
		e.preventDefault();
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
		history.replaceState(history.state, '', `#${id}`);
		activeId = id;
		open = false;
	}
</script>

{#snippet list()}
	<ol class="toc-list" bind:this={listEl}>
		{#if markY !== null}
			<li class="toc-mark" style:top="{markY}px" aria-hidden="true"></li>
		{/if}
		{#each items as item (item.id)}
			<li>
				<a
					href="#{item.id}"
					onclick={(e) => jump(e, item.id)}
					class="toc-link"
					class:is-active={activeId === item.id}
					aria-current={activeId === item.id ? 'location' : undefined}
					style:padding-left="{(item.level - minLevel) * 0.9 + 1}rem"
				>
					{item.text}
				</a>
			</li>
		{/each}
	</ol>
{/snippet}

{#if items.length >= 2}
	{#if variant === 'side'}
		<nav aria-label="這篇的目錄" class="toc-card">
			<p class="toc-head">這篇的目錄</p>
			{@render list()}
		</nav>
	{:else}
		<nav aria-label="這篇的目錄" class="toc-card mt-8 inline">
			<button
				type="button"
				class="toc-head toc-toggle"
				aria-expanded={open}
				onclick={() => (open = !open)}
			>
				這篇的目錄 <span class="toc-count">· {items.length} 節</span>
				<span aria-hidden="true" class="toc-caret" class:open>▾</span>
			</button>
			{#if open}
				{@render list()}
			{/if}
		</nav>
	{/if}
{/if}

<style>
	.toc-card.inline {
		padding: 0.25rem 1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--card);
	}
	.toc-head {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		min-height: 2.75rem;
		font-weight: 700;
		text-align: left;
	}
	.toc-count {
		color: var(--muted);
		font-size: 0.8rem;
		font-weight: 400;
	}
	.toc-caret {
		margin-left: auto;
		transition: rotate 0.2s;
	}
	.toc-caret.open {
		rotate: 180deg;
	}
	.toc-list {
		position: relative;
		max-height: calc(100vh - 14rem);
		padding-block: 0.25rem 0.75rem;
		overflow-y: auto;
	}
	.toc-mark {
		position: absolute;
		z-index: 1;
		left: 0;
		width: 4px;
		height: 1.3rem;
		translate: 0 -50%;
		border-radius: 2px;
		background: var(--accent);
		transition: top 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.toc-link {
		display: block;
		padding-block: 0.35rem;
		color: var(--muted);
		font-size: 0.9rem;
		line-height: 1.45;
	}
	.toc-link:hover,
	.toc-link.is-active {
		color: var(--ink);
	}
	.toc-link.is-active {
		font-weight: 700;
	}
	@media (prefers-reduced-motion: reduce) {
		.toc-mark {
			transition: none;
		}
	}
</style>
