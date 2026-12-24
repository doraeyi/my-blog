<!--
	The homepage is Liam's keyboard. Purple keys are pages: press them on your own
	keyboard or click them. Pointing at one puts its name, and a look inside, on
	the big line above. 1–8 are the newest posts, space is the newest one, enter
	picks one at random. Small screens get the macro pad instead (Pad.svelte).
-->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { loginHref } from '$lib/login-next';
	import { search } from '$lib/search.svelte';
	import { theme } from '$lib/theme.svelte';
	import type { HomeData, HomeEntry } from '$lib/home';
	import Key from './Key.svelte';
	import Pad from './Pad.svelte';
	import { board, pageKeys, rows, ZHUYIN, type Slot } from './keys.svelte';

	let { home }: { home: HomeData } = $props();

	const dark = $derived(theme.current === 'dark');
	const user = $derived(page.data.user);
	const newest = $derived(home.latest[0]);
	const day = (d: Date) => `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;

	interface Shown {
		big: string;
		small: string;
		letter?: string;
	}
	interface Bound extends Shown {
		name: string;
		tone: 'tint' | 'purple' | 'orange' | 'gold';
		href?: string;
		run?: () => void;
	}

	const random = () => {
		const pick = home.latest[Math.floor(Math.random() * home.latest.length)];
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- path from the content index
		void goto(pick?.href ?? '/blog');
	};
	const post = (e: HomeEntry): Shown => ({ big: e.title, small: `${e.kindLabel}，${day(e.date)}` });

	/** What each key does here. Keys not in the list are just keys. */
	const bound = $derived.by(() => {
		const map: Record<string, Bound> = {};
		for (const k of pageKeys)
			map[`Key${k.letter}`] = {
				name: k.label,
				big: k.label,
				small: k.note,
				letter: k.letter,
				tone: 'purple',
				href: k.href
			};
		map.KeyS = {
			name: '搜尋',
			big: '搜尋',
			small: '找文章、作品、看過的劇',
			tone: 'purple',
			run: () => (search.open = true)
		};
		map.KeyD = {
			name: dark ? '開燈' : '關燈',
			big: dark ? '開燈' : '關燈',
			small: dark ? '換回亮的桌面' : '看看背光鍵盤的樣子',
			tone: 'purple',
			run: () => theme.toggle()
		};
		map.KeyE = {
			name: 'EN',
			big: 'English',
			small: 'A short profile in English',
			tone: 'purple',
			href: '/english'
		};
		map.KeyL = user
			? {
					name: '通知',
					big: '通知',
					small: '誰回了你的留言',
					tone: 'purple',
					href: '/notifications'
				}
			: {
					name: '登入',
					big: '登入',
					small: '登入後可以留言和推薦文章',
					tone: 'purple',
					href: loginHref('/')
				};
		home.latest.slice(0, 9).forEach((e, i) => {
			map[`Digit${i + 1}`] = { ...post(e), name: '', tone: 'tint', href: e.href };
		});
		map.CapsLock = {
			name: board.sound ? '有聲' : '靜音',
			big: board.sound ? '關掉敲鍵聲' : '打開敲鍵聲',
			small: '茶軸，不會太吵',
			tone: 'tint',
			run: () => board.toggleSound()
		};
		map.ShiftRight = {
			name: '全部按鍵',
			big: '全部按鍵',
			small: '哪個鍵去哪一頁，也可以把快捷鍵關掉',
			tone: 'tint',
			run: () => (board.help = true)
		};
		if (home.latest.length > 1)
			map.Enter = {
				name: '隨便看一篇',
				big: '隨便看一篇',
				small: '不知道看什麼就按這顆',
				tone: 'orange',
				run: random
			};
		if (newest)
			map.Space = { ...post(newest), name: newest.title, tone: 'gold', href: newest.href };
		return map;
	});

	let pointed = $state<string | null>(null);
	const shown = $derived(pointed ? bound[pointed] : undefined);
	const typing: Record<string, number> = { KeyL: 1, KeyI: 2, KeyA: 3, KeyM: 4 };

	const say = (s: Slot, b: Bound) =>
		s.code === 'Space' ? `最新一篇：${b.big}` : `${b.big}：${b.small}`;

	// Space, enter and 1–8 only work here; the letters work on every page (Shell).
	function onKeydown(e: KeyboardEvent) {
		if (!board.shortcuts || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
		if (search.open || board.help || !desk?.offsetParent) return;
		if (!/^(Digit\d|Space|Enter)$/.test(e.code)) return;
		// A focused link or button keeps its own space and enter.
		if ((e.target as HTMLElement).closest('a, button, input, textarea, select')) {
			if (!e.code.startsWith('Digit')) return;
		}
		const b = bound[e.code];
		if (!b) return;
		e.preventDefault();
		if (b.run) b.run();
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- app path from the key map
		else if (b.href) void goto(b.href);
	}
	let desk: HTMLElement | undefined = $state();
</script>

<svelte:window onkeydown={onKeydown} />

<div class="home">
	<div class="screen">
		<div class="line" class:away={!!shown}>
			<h1>
				嗨，我是 <span class="liam" aria-label="Liam"
					>{#each ['L', 'i', 'a', 'm'] as ch, i (i)}<span aria-hidden="true" style="--t: {i + 1}"
							>{ch}</span
						>{/each}</span
				><span class="caret" aria-hidden="true"></span>
			</h1>
			<p class="who">前端工程師，在微星上班。這是我的部落格，也是我的鍵盤。</p>
			<p class="how on-desk">
				在你的鍵盤上按 <kbd>B</kbd> 看文章、<kbd>W</kbd> 看我在追什麼劇。滑鼠點也可以。
			</p>
		</div>
		{#if shown}
			<div class="line shown" aria-hidden="true">
				<p class="big" class:long={shown.big.length > 12}>{shown.big}</p>
				<p class="who">{shown.small}</p>
			</div>
			<!-- A look inside the page the key opens -->
			<div class="peek" aria-hidden="true">
				{#if shown.letter === 'W'}
					<div class="prints">
						{#each home.shows.filter((s) => s.poster).slice(0, 4) as s, i (s.href)}
							<img src={s.poster} alt="" style="--i: {i}" />
						{/each}
					</div>
				{:else if shown.letter === 'G'}
					<div class="things">
						{#each home.gear.slice(0, 4) as g, i (g.name)}
							<img src={g.photo} alt="" style="--i: {i}" />
						{/each}
					</div>
				{:else if shown.letter === 'B'}
					<ul>
						{#each home.latest.slice(0, 4) as e (e.href)}<li>{e.title}</li>{/each}
					</ul>
				{:else if shown.letter === 'P'}
					<ul>
						{#each home.projects.slice(0, 5) as p (p.href)}<li>{p.name}</li>{/each}
					</ul>
				{:else if shown.letter === 'N' && home.thought}
					<ul><li>{home.thought.body}</li></ul>
				{:else if shown.letter === 'F'}
					<ul>
						{#each home.friends.slice(0, 5) as f (f.url)}<li>{f.name}</li>{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>

	<div class="case on-desk" bind:this={desk}>
		<!-- The coiled cable, off the top of the desk -->
		<svg class="cable" viewBox="0 0 300 330" aria-hidden="true">
			<path
				d="M250 334V214c0-26-30-20-44-36{Array.from(
					{ length: 9 },
					() => 'c-26-22-46 8-26 20s34-22 8-40'
				).join('')}c-20-14-30-160-20-400"
			/>
		</svg>
		{#each rows as row, r (r)}
			<div class="row">
				{#each row as s (s.code)}
					{@const b = bound[s.code]}
					<Key
						code={s.code}
						w={s.w}
						x={s.x}
						type={typing[s.code]}
						tone={b?.tone ?? (s.w > 1 || s.code === 'Escape' ? 'black' : 'white')}
						href={b?.href}
						onpress={b?.run}
						label={b ? say(s, b) : undefined}
						onpoint={b
							? (on) => (pointed = on ? s.code : pointed === s.code ? null : pointed)
							: undefined}
					>
						{#if s.code === 'Space'}
							<span class="bar"><small>空白鍵 最新一篇</small>{newest?.title ?? ''}</span>
						{:else}
							<span class="letter" class:word={s.text.length > 1}>{s.text}</span>
							{#if b?.name}<span class="name" class:small={b.name.length > 2}>{b.name}</span>
							{:else if ZHUYIN[s.text]}<span class="zhuyin">{ZHUYIN[s.text]}</span>{/if}
							{#if s.code === 'CapsLock'}<span class="led" class:lit={board.sound}></span>{/if}
						{/if}
					</Key>
				{/each}
			</div>
		{/each}
	</div>

	<div class="pocket"><Pad latest={newest} /></div>
</div>

<style>
	.home {
		--u: min(calc((100vw - 5rem) / 15), calc((100svh - 19rem) / 5.3), 8.2rem);
		display: grid;
		align-content: space-between;
		justify-items: center;
		gap: 1.25rem;
		min-height: 100svh;
		padding: 5.5rem 1.5rem 2.25rem;
		overflow: hidden;
		background: var(--bg);
	}

	/* ── The line above ── */
	.screen {
		position: relative;
		z-index: 2;
		display: grid;
		width: 100%;
		max-width: calc(var(--u) * 15 + 1.5rem);
		min-height: 12rem;
		align-items: center;
	}
	.line {
		grid-area: 1 / 1;
		max-width: 100%;
		transition: opacity 0.12s;
	}
	.line.away {
		opacity: 0;
	}
	h1,
	.big {
		font-family: var(--font-display);
		font-size: clamp(2.9rem, 8vw, 7.6rem);
		font-weight: 900;
		line-height: 1.08;
		letter-spacing: -0.02em;
	}
	.big.long {
		display: -webkit-box;
		max-width: 62%;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		font-size: clamp(1.8rem, 3.6vw, 3.4rem);
		line-height: 1.25;
		letter-spacing: 0;
	}
	.liam {
		white-space: nowrap;
		color: var(--liam);
	}
	.liam span {
		animation: show 0.01s calc(0.44s + var(--t) * 0.26s) both;
	}
	@keyframes show {
		from {
			opacity: 0;
		}
	}
	.caret {
		display: inline-block;
		width: 0.09em;
		height: 0.86em;
		margin-left: 0.08em;
		translate: 0 0.1em;
		background: var(--caret);
		animation: blink 1.1s steps(1) 12;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
	.who {
		margin-top: 0.9rem;
		font-size: clamp(1.05rem, 1.5vw, 1.4rem);
		font-weight: 500;
	}
	.how {
		margin-top: 0.4rem;
		color: var(--on-bg-muted);
	}
	kbd {
		display: inline-block;
		min-width: 1.6rem;
		padding: 0.05rem 0.4rem 0.1rem;
		border-radius: 0.35rem;
		background: #5f35e0;
		box-shadow: 0 2px 0 #3a1aa3;
		color: #fff;
		font-family: inherit;
		font-size: 0.95em;
		font-weight: 700;
		text-align: center;
	}
	.cable {
		position: absolute;
		z-index: -1;
		right: 17%;
		bottom: calc(100% - 4px);
		width: clamp(12rem, 21vw, 20rem);
		overflow: visible;
		fill: none;
		stroke: var(--case);
		stroke-width: 9;
		stroke-linecap: round;
		pointer-events: none;
	}
	.line {
		z-index: 1;
	}

	/* ── A look inside ── */
	.peek {
		position: absolute;
		z-index: 2;
		inset: 0 0 0 auto;
		display: grid;
		align-items: center;
		max-width: 36%;
	}
	.peek ul {
		display: grid;
		gap: 0.4rem;
	}
	.peek li {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		padding: 0.5rem 0.9rem;
		border-radius: 0.6rem;
		background: var(--card);
		box-shadow: 0 3px 0 var(--cap-side);
		color: var(--ink);
		font-weight: 600;
		line-height: 1.4;
	}
	.prints,
	.things {
		display: flex;
		align-items: center;
	}
	.prints img {
		width: clamp(5.5rem, 8vw, 8.5rem);
		aspect-ratio: 2 / 3;
		margin-left: -1.4rem;
		border: 4px solid #fff;
		border-radius: 0.5rem;
		object-fit: cover;
		rotate: calc((var(--i) - 1.5) * 5deg);
		box-shadow: 0 8px 18px rgb(0 0 0 / 0.3);
	}
	.things img {
		width: clamp(6rem, 9vw, 9.5rem);
		height: 9rem;
		margin-left: -1.2rem;
		object-fit: contain;
		filter: drop-shadow(0 8px 8px rgb(0 0 0 / 0.35));
	}
	.peek :is(img, li) {
		animation: up 0.28s calc(var(--i, 0) * 35ms) cubic-bezier(0.2, 1.3, 0.4, 1) backwards;
	}
	@keyframes up {
		from {
			opacity: 0;
			transform: translateY(1.2rem);
		}
	}

	/* ── The board ── */
	.case {
		position: relative;
		z-index: 1;
		padding: calc(var(--u) * 0.16) calc(var(--u) * 0.14) calc(var(--u) * 0.2);
		border-radius: calc(var(--u) * 0.24);
		background: var(--case);
		box-shadow:
			0 calc(var(--u) * 0.17) 0 var(--case-edge),
			0 calc(var(--u) * 0.36) calc(var(--u) * 0.4) var(--case-shadow);
		animation: arrive 0.6s cubic-bezier(0.2, 0.9, 0.3, 1.1) backwards;
	}
	@keyframes arrive {
		from {
			transform: translateY(3rem);
		}
	}
	.row {
		display: flex;
	}
	/* Lights off: the glow leaks out between the keys. */
	:global(:root[data-theme='dark']) .case {
		background: linear-gradient(90deg in oklch longer hue, oklch(0.5 0.17 290), oklch(0.5 0.17 230))
			var(--case);
		border: 2px solid #000;
	}
	.letter {
		position: absolute;
		top: 0.1em;
		left: 0.36em;
		font-size: calc(var(--u) * 0.27);
		font-weight: 700;
	}
	.word {
		top: auto;
		bottom: 0.7em;
		left: 0.8em;
		font-size: calc(var(--u) * 0.15);
		font-weight: 500;
	}
	.zhuyin {
		position: absolute;
		right: 0.35em;
		bottom: 0.25em;
		font-size: calc(var(--u) * 0.2);
		opacity: 0.8;
	}
	.name {
		position: absolute;
		right: 0.3em;
		bottom: 0.28em;
		font-size: calc(var(--u) * 0.265);
		font-weight: 900;
		white-space: nowrap;
	}
	.name.small {
		font-size: calc(var(--u) * 0.22);
	}
	.led {
		position: absolute;
		top: 14%;
		left: calc(var(--u) * 0.12);
		width: calc(var(--u) * 0.1);
		height: calc(var(--u) * 0.1);
		border-radius: 50%;
		background: rgb(0 0 0 / 0.28);
	}
	.led.lit {
		background: #17a34a;
		box-shadow: 0 0 0 3px rgb(23 163 74 / 0.3);
	}
	.bar {
		position: absolute;
		inset: 0 calc(var(--u) * 0.25);
		display: block;
		align-content: center;
		overflow: hidden;
		font-size: calc(var(--u) * 0.23);
		font-weight: 700;
		line-height: 1.35;
		text-align: center;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.bar small {
		display: block;
		font-size: calc(var(--u) * 0.155);
		font-weight: 500;
	}

	/* ── Small screens: the macro pad ── */
	.pocket {
		display: none;
	}
	@media (max-width: 899px), (max-height: 559px) {
		.home {
			align-content: start;
			min-height: 0;
			padding: 5.25rem 1rem 3rem;
		}
		.screen {
			max-width: 27rem;
			min-height: 0;
		}
		.on-desk,
		.cable,
		.shown,
		.peek {
			display: none;
		}
		.line.away {
			opacity: 1;
		}
		h1 {
			font-size: clamp(2.6rem, 13vw, 3.6rem);
		}
		.pocket {
			display: grid;
			justify-items: center;
			width: 100%;
		}
	}
	@media (min-width: 560px) and (max-width: 899px), (min-width: 560px) and (max-height: 559px) {
		.screen {
			max-width: 46rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.case,
		.liam span,
		.caret,
		.peek :is(img, li) {
			animation: none;
		}
	}
</style>
