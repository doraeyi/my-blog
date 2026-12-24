<!--
	The belt, on every page: the buckle goes home, the leather carries the pages,
	and the tools hang at the end. Small screens fold the pages into a list.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { fly } from 'svelte/transition';
	import { loginHref } from '$lib/login-next';
	import { search } from '$lib/search.svelte';
	import { theme } from '$lib/theme.svelte';
	import { onRoute } from '$lib/site-nav';
	import { things } from './things';

	let { user, unread = 0 }: { user?: { name: string; role?: string | null }; unread?: number } =
		$props();

	const path = $derived(page.url.pathname);
	const onEnglish = $derived(onRoute(path, '/english'));
	const here = $derived(
		path.startsWith('/moods') || page.url.search === '?cat=mood'
			? 'candy'
			: things.find((t) => [t.href, ...(t.match ?? [])].some((m) => onRoute(path, m)))?.id
	);
	const dark = $derived(theme.current === 'dark');

	let menuOpen = $state(false);
	let badgeOpen = $state(false);
	let badgeEl: HTMLElement | undefined = $state();
	let menuBtn: HTMLButtonElement | undefined = $state();
	let tucked = $state(false);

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

	function onKeydown(e: KeyboardEvent) {
		if (e.key !== 'Escape') return;
		if (menuOpen) menuBtn?.focus();
		menuOpen = false;
		badgeOpen = false;
	}
	function onWindowClick(e: MouseEvent) {
		if (badgeOpen && badgeEl && !badgeEl.contains(e.target as Node)) badgeOpen = false;
	}
</script>

<svelte:window onkeydown={onKeydown} onclick={onWindowClick} />

<header class="bar no-print" class:tucked={tucked && !menuOpen && !badgeOpen}>
	<a href={resolve('/')} class="brand" aria-label="Liam 的口袋，回首頁"><i></i>Liam</a>
	<nav class="pages" aria-label="主要頁面">
		<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the list -->
		{#each things as t (t.id)}
			<a href={t.href} class:on={here === t.id} aria-current={here === t.id ? 'page' : undefined}
				>{t.label}</a
			>
		{/each}
		<a href={resolve('/contents')} class:on={path === '/contents'}>目錄</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>
	<div class="kit">
		<button type="button" aria-label="搜尋" onclick={() => (search.open = true)}>
			<svg viewBox="0 0 24 24" aria-hidden="true"
				><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg
			>
		</button>
		{#if onEnglish}
			<a href={resolve('/about')} class="lang" hreflang="zh-Hant" lang="zh-Hant">中文</a>
		{:else}
			<a href={resolve('/english')} class="lang" hreflang="en" lang="en">EN</a>
		{/if}
		<button
			type="button"
			aria-label={dark ? '開燈（淺色）' : '關燈（深色）'}
			onclick={() => theme.toggle()}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true"
				><path d="M12 3v9M6.6 6.8a7.6 7.6 0 1 0 10.8 0" /></svg
			>
		</button>
		<div bind:this={badgeEl} class="who-wrap">
			{#if user}
				<button
					type="button"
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
				<a href={loginHref(path + page.url.search)}>登入</a>
			{/if}
		</div>
		<button
			bind:this={menuBtn}
			type="button"
			class="menu-btn"
			aria-expanded={menuOpen}
			aria-controls="page-menu"
			onclick={() => (menuOpen = !menuOpen)}>{menuOpen ? '關閉' : '選單'}</button
		>
	</div>
</header>

{#if menuOpen}
	<nav
		id="page-menu"
		class="sheet"
		aria-label="所有頁面"
		transition:fly={{ y: -12, duration: 180 }}
	>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the list -->
		{#each things as t (t.id)}
			<a href={t.href} class:on={here === t.id}><b>{t.label}</b><small>{t.what}</small></a>
		{/each}
		<a href={resolve('/contents')} class:on={path === '/contents'}
			><b>目錄</b><small>全部的頁面</small></a
		>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>
{/if}

<style>
	.bar {
		position: fixed;
		z-index: 50;
		inset: 0 0 auto;
		display: flex;
		align-items: center;
		height: 4rem;
		background: url('/skin/leather.webp');
		box-shadow:
			inset 0 2px 0 rgb(255 220 180 / 0.35),
			inset 0 -3px 0 rgb(40 16 0 / 0.5),
			0 5px 8px rgb(4 12 30 / 0.45);
		color: #fff;
		transition: translate 0.25s;
	}
	/* Two rows of saddle stitch */
	.bar::before {
		content: '';
		position: absolute;
		inset: 7px 0;
		border-block: 2px dashed #f3c089;
		opacity: 0.85;
		pointer-events: none;
	}
	.tucked {
		translate: 0 -115%;
	}
	.bar:focus-within {
		translate: none;
	}
	.brand {
		position: relative;
		display: grid;
		place-items: center;
		align-self: stretch;
		margin-left: clamp(0.5rem, 3vw, 2.5rem);
		padding: 0 1.5rem 0 1.9rem;
		color: #2b2f38;
		font-family: var(--sk-font-display);
		font-size: 1.35rem;
		font-weight: 900;
	}
	/* The buckle: a steel plate with its prong */
	.brand::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: -0.2rem 0 -0.45rem;
		border-radius: 0.8rem;
		background: #c8cfd8;
		box-shadow:
			inset 0 3px 0 #f4f7fa,
			inset 0 -4px 0 #8b94a1,
			0 4px 6px rgb(4 12 30 / 0.55);
	}
	.brand i {
		position: absolute;
		left: 0.75rem;
		width: 0.42rem;
		height: 1.7rem;
		border-radius: 1rem;
		background: #6d7685;
	}
	.bar {
		isolation: isolate;
	}
	.pages {
		display: none;
		flex: 1;
		justify-content: center;
		gap: 0.15rem;
	}
	.pages a {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 2.75rem;
		padding: 0 0.95rem;
		border-radius: 0.5rem;
		font-weight: 700;
		text-shadow: 0 -1px 0 rgb(40 16 0 / 0.8);
		white-space: nowrap;
	}
	.pages a:hover,
	.kit > :is(a, button):hover,
	.who-wrap > :is(a, button):hover {
		background: rgb(50 20 0 / 0.42);
	}
	/* Where you are: a cloth loop sewn over the belt */
	.pages a.on {
		align-self: stretch;
		background: var(--denim);
		border-radius: 0.2rem;
		box-shadow: 0 3px 5px rgb(4 12 30 / 0.6);
		text-shadow: none;
	}
	.pages a.on::after {
		content: '';
		position: absolute;
		inset: 0 4px;
		border-inline: 2px dashed #f39a2e;
	}
	.kit {
		position: relative;
		display: flex;
		align-items: center;
		margin-left: auto;
		padding-right: max(0.5rem, env(safe-area-inset-right));
	}
	.kit > :is(a, button),
	.who-wrap > :is(a, button) {
		position: relative;
		display: grid;
		place-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		padding: 0 0.6rem;
		border-radius: 0.5rem;
		font-weight: 700;
		text-shadow: 0 -1px 0 rgb(40 16 0 / 0.8);
		white-space: nowrap;
		cursor: pointer;
	}
	.bar :is(a, button):focus-visible,
	.sheet a:focus-visible {
		outline: 3px solid #fff;
		outline-offset: -2px;
	}
	.kit svg {
		width: 1.35rem;
		height: 1.35rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.4;
		stroke-linecap: round;
	}
	.kit .menu-btn {
		background: #fff;
		color: #1b1f2a;
		margin-left: 0.25rem;
		padding-inline: 0.9rem;
		text-shadow: none;
	}
	.kit .menu-btn:hover {
		background: #ffe0ba;
	}
	.who-wrap {
		position: relative;
	}
	.who {
		max-width: 5.5rem;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.dot {
		position: absolute;
		top: 0.4rem;
		right: 0.2rem;
		width: 0.65rem;
		height: 0.65rem;
		border-radius: 50%;
		background: #e4442f;
		box-shadow: 0 0 0 2px #fff;
	}
	.menu {
		position: absolute;
		top: calc(100% + 0.7rem);
		right: 0;
		min-width: 10.5rem;
		overflow: hidden;
		border-radius: 0.6rem;
		background: var(--card);
		color: var(--ink);
		box-shadow: var(--shadow-up);
	}
	.menu :is(a, button) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		min-height: 2.9rem;
		padding: 0 1rem;
		border-bottom: 1px dashed var(--line);
		text-align: left;
		cursor: pointer;
	}
	.menu :is(a, button):hover {
		background: var(--card-2);
	}
	.count {
		padding: 0 0.5rem;
		border-radius: 1rem;
		background: #e4442f;
		color: #fff;
		font-weight: 700;
	}
	.sheet {
		position: fixed;
		z-index: 45;
		inset: 4rem 0 0;
		display: grid;
		align-content: start;
		overflow-y: auto;
		padding: 0.6rem 1.25rem;
		background: var(--denim);
		color: #fff;
	}
	.sheet a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: max(3rem, calc((100dvh - 5.4rem) / 10));
		padding: 0 0.6rem;
		border-bottom: 3px dashed #f39a2e;
		text-shadow: 0 1px 2px rgb(4 12 30 / 0.7);
	}
	.sheet a:last-of-type {
		border: 0;
	}
	.sheet b {
		font-family: var(--sk-font-display);
		font-size: 1.5rem;
		font-weight: 900;
		white-space: nowrap;
	}
	.sheet small {
		font-size: 0.92rem;
		text-align: right;
	}
	.sheet a.on b {
		color: #ffb04a;
	}
	@media (max-width: 379px) {
		.brand {
			margin-left: 0.35rem;
			padding: 0 0.8rem 0 1.6rem;
		}
		.lang {
			display: none !important;
		}
	}
	@media (min-width: 1100px) {
		.pages {
			display: flex;
		}
		.menu-btn,
		.sheet {
			display: none !important;
		}
	}
	@media (min-width: 1100px) and (max-width: 1279px) {
		.pages a {
			padding-inline: 0.7rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			transition: none;
		}
	}
</style>
