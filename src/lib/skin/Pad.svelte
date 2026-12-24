<!--
	The pocket version of the board: a macro pad with only the page keys, big
	enough for thumbs. It's the phone's homepage, and the menu on small screens.
-->
<script lang="ts">
	import Key from './Key.svelte';
	import { keyFor, pageKeys } from './keys.svelte';
	import { page } from '$app/state';
	import { search } from '$lib/search.svelte';
	import { theme } from '$lib/theme.svelte';

	let {
		latest,
		onsearch
	}: { latest?: { title: string; href: string } | null; onsearch?: () => void } = $props();

	const here = $derived(keyFor(page.url.pathname)?.letter);
	const dark = $derived(theme.current === 'dark');
</script>

<nav class="pad" aria-label="所有頁面">
	{#each pageKeys as k, i (k.letter)}
		<Key
			code="Key{k.letter}"
			x={(i % 3) * 5}
			tone={k.letter === 'C' ? 'white' : 'purple'}
			href={k.href}
			held={here === k.letter}
			label="{k.label}：{k.note}"
		>
			<span class="letter">{k.letter}</span><span class="name">{k.label}</span>
		</Key>
	{/each}
	<Key
		code="KeyD"
		x={10}
		tone="white"
		onpress={() => theme.toggle()}
		label={dark ? '開燈（淺色）' : '關燈（深色）'}
	>
		<span class="letter">D</span><span class="name">{dark ? '開燈' : '關燈'}</span>
	</Key>
	<div class="wide">
		<Key
			code="KeyS"
			tone="orange"
			onpress={() => {
				onsearch?.();
				search.open = true;
			}}
		>
			<span class="line">搜尋整個網站</span>
		</Key>
	</div>
	{#if latest}
		<div class="wide">
			<Key code="Space" tone="gold" href={latest.href} label="最新一篇：{latest.title}">
				<span class="line"><small>最新一篇</small>{latest.title}</span>
			</Key>
		</div>
	{/if}
</nav>

<style>
	.pad {
		--cols: 3;
		--gap: 0.35rem;
		--pad: 0.7rem;
		--u: 6rem;
		container-type: inline-size;
		display: grid;
		grid-template-columns: repeat(var(--cols), 1fr);
		gap: 0.5rem 0.35rem;
		width: 100%;
		max-width: 27rem;
		padding: var(--pad);
		border-radius: 1.5rem;
		background: var(--case);
		box-shadow: 0 0.6rem 0 var(--case-edge);
	}
	.pad :global(.key) {
		width: 100%;
		height: clamp(4.6rem, 25cqw, 6.4rem);
	}
	.wide {
		grid-column: 1 / -1;
	}
	.wide :global(.key) {
		height: 4.4rem;
	}
	.letter {
		position: absolute;
		top: 0.45rem;
		left: 0.6rem;
		font-size: 0.85rem;
		font-weight: 700;
		opacity: 0.8;
	}
	.name {
		position: absolute;
		inset: auto 0.55rem 0.45rem;
		font-size: 1.3rem;
		font-weight: 900;
		text-align: right;
	}
	.line {
		position: absolute;
		inset: 0 1rem;
		display: grid;
		align-content: center;
		overflow: hidden;
		font-weight: 700;
		line-height: 1.35;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.line small {
		font-size: 0.8rem;
		font-weight: 400;
	}
	/* A phone on its side: more keys to a row, so the pad stays on one screen. */
	@media (min-width: 560px) {
		.pad {
			--cols: 6;
			max-width: 46rem;
		}
		.pad :global(.key) {
			height: 4.6rem;
		}
		.wide {
			grid-column: span 3;
		}
	}
	/* A tablet held upright has room to spare: bigger keys, four to a row. */
	@media (min-width: 560px) and (min-height: 700px) {
		.pad {
			--cols: 4;
			--u: 8.5rem;
		}
		.pad :global(.key) {
			height: 8.5rem;
		}
		.wide {
			grid-column: 1 / -1;
		}
		.wide :global(.key) {
			height: 5.5rem;
		}
		.name {
			font-size: 1.8rem;
		}
	}
</style>
