<!-- The top of every page: the name, the pages, and a few tools. Kept quiet. -->
<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { fly } from 'svelte/transition';
	import { loginHref } from '$lib/login-next';
	import { search } from '$lib/search.svelte';
	import { theme } from '$lib/theme.svelte';
	import { onRoute } from '$lib/site-nav';
	import { pageFor, pages } from './pages';
	import Band from './Band.svelte';

	let { user, unread = 0 }: { user?: { name: string; role?: string | null }; unread?: number } =
		$props();

	const path = $derived(page.url.pathname);
	const onHome = $derived(path === '/');
	const onEnglish = $derived(onRoute(path, '/english'));
	const here = $derived(pageFor(page.url)?.id);
	const dark = $derived(theme.current === 'dark');

	let menuOpen = $state(false);
	let whoOpen = $state(false);
	let whoEl: HTMLElement | undefined = $state();
	let menuBtn: HTMLButtonElement | undefined = $state();
	let tucked = $state(false);
	let atTop = $state(true);

	$effect(() => {
		void page.url.href;
		menuOpen = false;
		whoOpen = false;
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
			atTop = scrollY < 24;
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
		whoOpen = false;
	}
	function onWindowClick(e: MouseEvent) {
		if (whoOpen && whoEl && !whoEl.contains(e.target as Node)) whoOpen = false;
	}
</script>

<svelte:window onkeydown={onKeydown} onclick={onWindowClick} />

<header
	class="bar no-print"
	class:tucked={tucked && !menuOpen && !whoOpen}
	class:onHome
	class:atTop
>
	<a href={resolve('/')} class="brand" aria-label="Liam，回首頁">Liam</a>

	<nav class="nav" aria-label="主要頁面">
		<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the page list -->
		{#each pages.filter((p) => !p.minor) as p (p.id)}
			<a href={p.href} class:here={here === p.id} aria-current={here === p.id ? 'page' : undefined}
				>{p.label}</a
			>
		{/each}
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</nav>

	<div class="tools">
		<button type="button" class="tool" aria-label="搜尋" onclick={() => (search.open = true)}>
			<svg viewBox="0 0 24 24" aria-hidden="true"
				><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg
			>
		</button>
		{#if onEnglish}
			<a href={resolve('/about')} class="tool lang" hreflang="zh-Hant" lang="zh-Hant">中文</a>
		{:else}
			<a href={resolve('/english')} class="tool lang" hreflang="en" lang="en">EN</a>
		{/if}
		<button
			type="button"
			class="tool"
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
		<div bind:this={whoEl} class="who-wrap">
			{#if user}
				<button
					type="button"
					class="tool"
					aria-expanded={whoOpen}
					aria-label={unread ? `${user.name}（${unread} 則新通知）` : user.name}
					onclick={() => (whoOpen = !whoOpen)}
				>
					<span class="who">{user.name.slice(0, 8)}</span>
					{#if unread}<span class="dot" aria-hidden="true"></span>{/if}
				</button>
				{#if whoOpen}
					<div class="who-menu" transition:fly={{ y: -6, duration: 160 }}>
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
				<a href={loginHref(path + page.url.search)} class="tool">登入</a>
			{/if}
		</div>
		<button
			bind:this={menuBtn}
			type="button"
			class="tool menu-btn"
			aria-expanded={menuOpen}
			aria-controls="site-menu"
			onclick={() => (menuOpen = !menuOpen)}>{menuOpen ? '關閉' : '選單'}</button
		>
	</div>
</header>

{#if menuOpen}
	<div id="site-menu" class="menu" transition:fly={{ y: -12, duration: 180 }}>
		<nav class="list" aria-label="全部頁面">
			<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the page list -->
			{#each pages as p (p.id)}
				<a href={p.href} class:here={here === p.id}><b>{p.label}</b><span>{p.note}</span></a>
			{/each}
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
			<a href={resolve('/contents')} class="all">全部頁面的目錄</a>
		</nav>
	</div>
{/if}

{#if !onHome}<Band id={here} />{/if}

<style>
	.bar {
		position: fixed;
		z-index: 50;
		inset: 0 0 auto;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		height: 4rem;
		padding: 0 max(1rem, env(safe-area-inset-right)) 0 max(1rem, env(safe-area-inset-left));
		transition:
			translate 0.25s,
			background-color 0.25s;
	}
	.tucked {
		translate: 0 -110%;
	}
	.bar:focus-within {
		translate: none;
	}
	.brand,
	.nav a,
	.tool {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		white-space: nowrap;
		cursor: pointer;
	}
	.nav {
		display: none;
		margin-inline: auto;
	}
	.tools {
		display: flex;
		margin-left: auto;
	}
	.tool {
		position: relative;
		padding: 0 0.6rem;
		font-weight: 500;
	}
	.tool svg {
		width: 1.35rem;
		height: 1.35rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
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
		top: 0.3rem;
		right: 0;
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 50%;
		background: #e5341f;
	}
	.who-menu {
		position: absolute;
		top: calc(100% + 0.4rem);
		right: 0;
		min-width: 10rem;
		padding: 0.4rem;
		border-radius: var(--radius-card);
		background: var(--card);
		color: var(--ink);
		box-shadow: var(--shadow-up);
	}
	.who-menu :is(a, button) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		min-height: 2.75rem;
		padding: 0 0.8rem;
		text-align: left;
	}
	.who-menu :is(a, button):hover {
		background: var(--card-2);
	}
	.count {
		padding: 0.1rem 0.5rem;
		border-radius: 1rem;
		background: #c22615;
		color: #fff;
		font-size: 0.8rem;
		font-weight: 700;
	}
	.menu {
		position: fixed;
		z-index: 45;
		inset: 0;
		padding: 5rem 1rem 2rem;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	@media (max-width: 379px) {
		.lang {
			display: none;
		}
	}
	@media (min-width: 1000px) {
		.nav {
			display: flex;
		}
		.tools {
			margin-left: 0;
		}
		.menu-btn,
		.menu {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			transition: none;
		}
	}
	.bar {
		background: var(--bar);
		color: var(--on-bar);
	}
	.brand {
		padding-inline: 0.4rem;
		font-family: var(--font-display);
		font-size: 1.45rem;
		letter-spacing: 0.02em;
	}
	.nav {
		gap: 0.35rem;
	}
	@media (orientation: landscape) {
		.onHome .brand {
			visibility: hidden;
		}
	}
	/* The homepage is the navigation. */
	.onHome .nav {
		visibility: hidden;
	}
	.nav a {
		position: relative;
		padding-inline: 0.8rem;
	}
	.nav a::after {
		content: '';
		position: absolute;
		inset: auto 0.8rem 0.5rem;
		height: 1px;
		background: currentColor;
		scale: 0 1;
		transform-origin: 0;
		transition: scale 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.nav a:hover::after,
	.nav a.here::after {
		scale: 1;
	}
	.menu {
		background: var(--menu);
		color: var(--on-menu);
	}
	.list {
		display: grid;
		max-width: 34rem;
		margin-inline: auto;
	}
	.list a {
		display: flex;
		align-items: baseline;
		gap: 1.25rem;
		min-height: 3.5rem;
		padding-block: 0.6rem;
		border-bottom: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.list b {
		min-width: 3.5rem;
		font-family: var(--font-display);
		font-size: 1.5rem;
		font-weight: var(--display-weight);
	}
	.list span {
		opacity: 0.75;
	}
	.list .here b {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.3em;
	}
	.list .all {
		align-items: center;
		border: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.nav a::after {
			transition: none;
		}
	}
</style>
