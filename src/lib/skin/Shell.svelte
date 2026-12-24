<!--
	The top of every page. On the homepage the board does the navigating, so the
	bar only holds the tools; everywhere else the pages are a row of keys, the
	open one held down. Small screens fold them into the macro pad.
	Also the visitor's keyboard: a page's letter opens it from anywhere.
-->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { fly } from 'svelte/transition';
	import { loginHref } from '$lib/login-next';
	import { search } from '$lib/search.svelte';
	import { theme } from '$lib/theme.svelte';
	import { onRoute } from '$lib/site-nav';
	import KeyList from './KeyList.svelte';
	import Pad from './Pad.svelte';
	import { board, keyFor, pageKeys } from './keys.svelte';

	let { user, unread = 0 }: { user?: { name: string; role?: string | null }; unread?: number } =
		$props();

	const path = $derived(page.url.pathname);
	const onHome = $derived(path === '/');
	const onEnglish = $derived(onRoute(path, '/english'));
	const here = $derived(keyFor(path)?.letter);
	const dark = $derived(theme.current === 'dark');

	let menuOpen = $state(false);
	let badgeOpen = $state(false);
	let badgeEl: HTMLElement | undefined = $state();
	let menuBtn: HTMLButtonElement | undefined = $state();
	let tucked = $state(false);

	$effect(() => board.restore());
	$effect(() => {
		void page.url.href;
		menuOpen = false;
		badgeOpen = false;
		tucked = false;
	});
	$effect(() => {
		document.documentElement.style.overflow = menuOpen ? 'hidden' : '';
		return () => (document.documentElement.style.overflow = '');
	});
	// Out of the way while reading down, back on the way up.
	$effect(() => {
		let last = scrollY;
		const onScroll = () => {
			if (Math.abs(scrollY - last) <= 6) return;
			tucked = scrollY > last && scrollY > 160;
			last = scrollY;
		};
		addEventListener('scroll', onScroll, { passive: true });
		return () => removeEventListener('scroll', onScroll);
	});

	const typing = (t: EventTarget | null) =>
		t instanceof HTMLElement &&
		(t.isContentEditable || !!t.closest('input, textarea, select, dialog'));

	function onKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			if (menuOpen) menuBtn?.focus();
			menuOpen = false;
			badgeOpen = false;
		}
		if (typing(e.target) || search.open || board.help) return;
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if (!e.repeat) board.press(e.code);
		if (!board.shortcuts || e.repeat) return;
		if (e.key === '?') {
			board.help = true;
			return;
		}
		if (e.shiftKey || !e.code.startsWith('Key')) return;
		const letter = e.code.slice(3);
		const target = pageKeys.find((k) => k.letter === letter)?.href;
		if (target) go(target);
		else if (letter === 'H') go('/');
		else if (letter === 'E') go(onEnglish ? '/about' : '/english');
		else if (letter === 'L') go(user ? '/notifications' : loginHref(path + page.url.search));
		else if (letter === 'D') theme.toggle();
		else if (letter === 'S') {
			// So the letter doesn't land in the search box.
			e.preventDefault();
			search.open = true;
		}
	}
	// eslint-disable-next-line svelte/no-navigation-without-resolve -- app paths from the key map
	const go = (href: string) => void goto(href);

	function onWindowClick(e: MouseEvent) {
		if (badgeOpen && badgeEl && !badgeEl.contains(e.target as Node)) badgeOpen = false;
	}
</script>

<svelte:window
	onkeydown={onKeydown}
	onkeyup={(e) => board.release(e.code)}
	onblur={() => board.releaseAll()}
	onclick={onWindowClick}
/>

<header class="bar no-print" class:tucked={tucked && !menuOpen && !badgeOpen} class:onHome>
	<a href={resolve('/')} class="k brand" aria-label="Liam，回首頁">Liam</a>

	{#if !onHome}
		<nav class="keys" aria-label="主要頁面">
			<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the key map -->
			{#each pageKeys as k (k.letter)}
				<a
					href={k.href}
					class="k"
					class:down={here === k.letter || board.down[`Key${k.letter}`]}
					class:here={here === k.letter}
					aria-current={here === k.letter ? 'page' : undefined}
					title={k.note}><i aria-hidden="true">{k.letter}</i>{k.label}</a
				>
			{/each}
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</nav>
	{/if}

	<div class="tools">
		<button type="button" class="k tool" aria-label="搜尋" onclick={() => (search.open = true)}>
			<svg viewBox="0 0 24 24" aria-hidden="true"
				><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg
			>
		</button>
		{#if onEnglish}
			<a href={resolve('/about')} class="k tool lang" hreflang="zh-Hant" lang="zh-Hant">中文</a>
		{:else}
			<a href={resolve('/english')} class="k tool lang" hreflang="en" lang="en">EN</a>
		{/if}
		<button
			type="button"
			class="k tool"
			aria-label={dark ? '開燈（淺色）' : '關燈（深色）'}
			onclick={() => theme.toggle()}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				{#if dark}
					<circle cx="12" cy="12" r="4.5" /><path
						d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"
					/>
				{:else}<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />{/if}
			</svg>
		</button>
		<div bind:this={badgeEl} class="who-wrap">
			{#if user}
				<button
					type="button"
					class="k tool"
					aria-expanded={badgeOpen}
					aria-label={unread ? `${user.name}（${unread} 則新通知）` : user.name}
					onclick={() => (badgeOpen = !badgeOpen)}
				>
					<span class="who">{user.name.slice(0, 8)}</span>
					{#if unread}<span class="dot" aria-hidden="true"></span>{/if}
				</button>
				{#if badgeOpen}
					<div class="menu" transition:fly={{ y: -6, duration: 160 }}>
						<a href={resolve('/notifications')}
							>通知{#if unread}<span class="count">{unread}</span>{/if}</a
						>
						{#if user.role === 'Liam'}
							<a href={resolve('/admin/posts')}>後台</a>
							<a href={resolve('/admin/comments')}>留言審核</a>
						{/if}
						<form method="post" action="{resolve('/login')}?/signOut" use:enhance>
							<button type="submit">登出</button>
						</form>
					</div>
				{/if}
			{:else}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- loginHref() builds an app path -->
				<a href={loginHref(path + page.url.search)} class="k tool">登入</a>
			{/if}
		</div>
		{#if !onHome}
			<button
				bind:this={menuBtn}
				type="button"
				class="k tool menu-btn"
				aria-expanded={menuOpen}
				aria-controls="pad-menu"
				onclick={() => (menuOpen = !menuOpen)}>{menuOpen ? '關閉' : '選單'}</button
			>
		{/if}
	</div>
</header>

{#if menuOpen}
	<div id="pad-menu" class="pad-menu" transition:fly={{ y: -12, duration: 180 }}>
		<Pad onsearch={() => (menuOpen = false)} />
	</div>
{/if}

<KeyList />

<style>
	.bar {
		position: fixed;
		z-index: 50;
		inset: 0 0 auto;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.6rem max(1rem, env(safe-area-inset-right)) 0.75rem
			max(1rem, env(safe-area-inset-left));
		background: var(--bg);
		transition: translate 0.25s;
	}
	.bar.onHome {
		position: absolute;
		background: none;
	}
	.tucked {
		translate: 0 -110%;
	}
	.bar:focus-within {
		translate: none;
	}
	.keys {
		display: none;
		gap: 0.3rem;
		margin-inline: auto;
	}
	.k {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
		min-width: 2.75rem;
		min-height: 2.75rem;
		padding: 0 0.7rem;
		border-radius: 0.6rem;
		background: var(--cap-dish);
		box-shadow: 0 4px 0 var(--cap-side);
		color: var(--cap-ink);
		font-size: 0.95rem;
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
		cursor: pointer;
		transition:
			transform 0.08s,
			box-shadow 0.08s;
	}
	.k i {
		font-size: 0.75rem;
		font-style: normal;
		font-weight: 500;
		opacity: 0.7;
	}
	.k:hover {
		transform: translateY(-1px);
		box-shadow: 0 5px 0 var(--cap-side);
	}
	.k:active,
	.k.down {
		transform: translateY(3px);
		box-shadow: 0 1px 0 var(--cap-side);
	}
	.k:focus-visible {
		outline: 3px solid var(--focus);
		outline-offset: 2px;
	}
	.k.here,
	.brand {
		--cap-dish: #5f35e0;
		--cap-side: #3a1aa3;
		--cap-ink: #fff;
	}
	.brand {
		padding-inline: 1rem;
		font-size: 1.1rem;
		font-weight: 900;
	}
	.onHome .brand {
		visibility: hidden;
	}
	.tools {
		display: flex;
		gap: 0.35rem;
		margin-left: auto;
	}
	.keys + .tools {
		margin-left: auto;
	}
	.tool svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.who-wrap {
		position: relative;
	}
	.who {
		max-width: 5.5rem;
		overflow: hidden;
		padding-block: 0.2rem;
		text-overflow: ellipsis;
	}
	.dot {
		position: absolute;
		top: -0.2rem;
		right: -0.2rem;
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 50%;
		background: #ff6b2c;
	}
	.menu {
		position: absolute;
		top: calc(100% + 0.8rem);
		right: 0;
		min-width: 10rem;
		padding: 0.4rem;
		border-radius: 0.9rem;
		background: var(--card);
		color: var(--ink);
		box-shadow: var(--shadow-up);
	}
	.menu :is(a, button) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		min-height: 2.75rem;
		padding: 0 0.8rem;
		border-radius: 0.55rem;
		text-align: left;
	}
	.menu :is(a, button):hover {
		background: var(--card-2);
	}
	.count {
		padding: 0.1rem 0.5rem;
		border-radius: 1rem;
		background: #ff6b2c;
		color: #2a0d00;
		font-size: 0.8rem;
		font-weight: 700;
	}
	.pad-menu {
		position: fixed;
		z-index: 45;
		inset: 0;
		display: grid;
		align-content: start;
		justify-items: center;
		padding: 5rem 1rem 2rem;
		overflow-y: auto;
		background: var(--bg);
	}
	@media (max-width: 379px) {
		.lang {
			display: none;
		}
	}
	@media (min-width: 1080px) {
		.keys {
			display: flex;
		}
		.keys + .tools {
			margin-left: 0;
		}
		.menu-btn,
		.pad-menu {
			display: none;
		}
	}
	@media (min-width: 1080px) and (max-width: 1379px) {
		.keys .k {
			padding-inline: 0.55rem;
		}
		.keys i,
		.keys + .tools .lang {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar,
		.k {
			transition: none;
		}
	}
</style>
