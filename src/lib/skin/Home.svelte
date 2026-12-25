<!--
	The homepage is one sentence, set as large as the screen allows. Its words
	are the way in; pointing at one gives the whole screen that page's colour and
	finishes the thought underneath.
-->
<script lang="ts">
	import type { HomeData } from '$lib/home';
	import Letters from './Letters.svelte';
	import { pages } from './pages';
	import { tone } from './tone.svelte';
	import { wave } from './wave';

	let { home }: { home: HomeData } = $props();
	let box: HTMLElement;
	let line: HTMLElement;

	const c = $derived(home.counts);
	/** The sentence: plain text, or [words, page id]. What can't be counted is said without a number. */
	const says = $derived<(string | [string, string])[]>([
		'我是 ',
		['Liam', 'about'],
		'，在 MSI 寫前端。做過',
		[c.projects ? `${c.projects} 個作品` : '一些作品', 'works'],
		'、寫了',
		[c.posts ? `${c.posts} 篇文章` : '幾篇文章', 'posts'],
		'、看過',
		[c.shows ? `${c.shows} 部劇` : '不少劇', 'shows'],
		'，偶爾記',
		['心情', 'moods'],
		'，每天用',
		['這些裝備', 'setup'],
		'。想說什麼，',
		['留言給我', 'messages'],
		'。'
	]);
	const hrefOf = (id: string) => pages.find((p) => p.id === id)!.href;

	const more = $derived.by((): string => {
		const on = home.shows.find((s) => s.watching);
		const post = home.latest.find((e) => e.kind !== 'mood');
		switch (tone.over) {
			case 'about':
				return '本名李俊逸，前端工程師。';
			case 'works':
				return (
					home.projects
						.map((p) => p.name)
						.slice(0, 4)
						.join('、') + '。'
				);
			case 'posts':
				return post ? `最近一篇：${post.title}` : '技術文章和長文。';
			case 'shows':
				return on ? `正在看《${on.title}》。` : '看過的都在這裡。';
			case 'moods':
				return home.mood ? `最近一則：${home.mood.title}` : '當下的狀態。';
			case 'setup':
				return (
					home.gear
						.map((g) => g.name)
						.slice(0, 4)
						.join('、') + '。'
				);
			case 'messages':
				return '路過打聲招呼也可以。';
			default:
				return '';
		}
	});

	/** The largest size at which the sentence still fits between the bar and the last line. */
	function fit() {
		let [lo, hi] = [28, 260];
		while (hi - lo > 1) {
			const mid = (lo + hi) / 2;
			line.style.fontSize = `${mid}px`;
			if (line.scrollHeight <= box.clientHeight && line.scrollWidth <= box.clientWidth) lo = mid;
			else hi = mid;
		}
		line.style.fontSize = `${Math.floor(lo)}px`;
	}

	$effect(() => {
		fit();
		const ro = new ResizeObserver(fit);
		ro.observe(box);
		void document.fonts?.ready.then(fit);
		return () => {
			ro.disconnect();
			tone.over = null;
		};
	});
	$effect(() => wave(line, { sweep: true }));
</script>

<div class="one">
	<div class="box" bind:this={box}>
		<h1 bind:this={line} class:aimed={tone.over}>
			{#each says as s, i (i)}{#if typeof s === 'string'}<span class="plain"
						><Letters text={s} w={250} /></span
					>{:else}<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- app paths from the page list --><a
						href={hrefOf(s[1])}
						class:on={tone.over === s[1]}
						onpointerenter={(e) => e.pointerType === 'mouse' && (tone.over = s[1])}
						onpointerleave={() => (tone.over = null)}
						onfocus={() => (tone.over = s[1])}
						onblur={() => (tone.over = null)}><Letters text={s[0]} w={800} /></a
					>{/if}{/each}
		</h1>
	</div>
	<p class="more">
		{#if more}{more}{:else}<span class="far">指著粗的字，看後半句。</span><span class="touch"
				>點粗的字就會到。</span
			>{/if}
	</p>
</div>

<style>
	.one {
		display: grid;
		grid-template-rows: 1fr auto;
		min-height: 100svh;
		height: 100svh;
		padding: 4.75rem clamp(1rem, 3vw, 3rem) 1.25rem;
	}
	.box {
		min-height: 0;
		min-width: 0;
	}
	h1 {
		font-size: min(8.2vw, 14.5svh);
		line-height: 1.24;
		line-break: strict;
		letter-spacing: -0.01em;
	}
	.plain {
		transition: opacity 0.3s;
	}
	.aimed .plain,
	.aimed a:not(.on) {
		opacity: 0.38;
	}
	a {
		white-space: nowrap;
		text-decoration: underline;
		text-decoration-thickness: 0.07em;
		text-underline-offset: 0.13em;
		text-decoration-skip-ink: none;
		transition: opacity 0.3s;
	}
	a:hover {
		text-decoration-thickness: 0.16em;
	}
	a:focus-visible {
		outline: 0.06em solid currentColor;
		outline-offset: 0.04em;
	}
	.more {
		display: flex;
		align-items: end;
		min-height: 3.6rem;
		font-size: clamp(1.1rem, 1.7vw, 1.6rem);
		font-weight: 500;
		line-height: 1.4;
	}
	.touch {
		display: none;
	}
	@media (hover: none) {
		.far {
			display: none;
		}
		.touch {
			display: inline;
		}
	}
	/* A phone on its side: let it scroll rather than shrink to nothing. */
	@media (max-height: 460px) {
		.one {
			height: auto;
		}
		.box {
			min-height: 24rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.plain,
		a {
			transition: none;
		}
	}
</style>
