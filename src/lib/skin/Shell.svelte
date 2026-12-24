<!--
	The station bar on every inner page: the logo back to the set, the channels
	by number, and the tools. The homepage has the remote instead. Small screens
	fold the channels into a list.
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
	import { channelFor, channels } from './channels';

	let { user, unread = 0 }: { user?: { name: string; role?: string | null }; unread?: number } =
		$props();

	const path = $derived(page.url.pathname);
	const onHome = $derived(path === '/');
	const onEnglish = $derived(onRoute(path, '/english'));
	const here = $derived(channelFor(page.url)?.no);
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

{#if !onHome}
	<header class="bar no-print" class:tucked={tucked && !menuOpen && !badgeOpen}>
		<a href={resolve('/')} class="brand" aria-label="Liam 台，回首頁">Liam 台</a>
		<nav class="chs" aria-label="主要頁面">
			<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the channel list -->
			{#each channels as c (c.no)}
				<a href={c.href} class:on={here === c.no} aria-current={here === c.no ? 'page' : undefined}
					><b>{c.no}</b>{c.label}</a
				>
			{/each}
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
				aria-controls="ch-menu"
				onclick={() => (menuOpen = !menuOpen)}>{menuOpen ? '關閉' : '選台'}</button
			>
		</div>
	</header>

	{#if menuOpen}
		<nav
			id="ch-menu"
			class="sheet"
			aria-label="所有頁面"
			transition:fly={{ y: -12, duration: 180 }}
		>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- app paths from the channel list -->
			{#each channels as c (c.no)}
				<a href={c.href} class:on={here === c.no}
					><b>{c.no}</b><span>{c.label}</span><small>{c.station}</small></a
				>
			{/each}
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</nav>
	{/if}
{/if}

<style>
	.bar {
		position: fixed;
		z-index: 50;
		inset: 0 0 auto;
		display: flex;
		align-items: stretch;
		height: 3.5rem;
		background: #111;
		color: #fff;
		transition: translate 0.25s;
	}
	.tucked {
		translate: 0 -100%;
	}
	.bar:focus-within {
		translate: none;
	}
	.brand {
		display: grid;
		place-items: center;
		padding: 0 1.6rem 0 1.1rem;
		background: #e60023;
		font-size: 1.25rem;
		font-weight: 900;
		white-space: nowrap;
		clip-path: polygon(0 0, 100% 0, calc(100% - 0.9rem) 100%, 0 100%);
	}
	.chs {
		display: none;
		flex: 1;
		justify-content: center;
	}
	.chs a {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0 0.95rem;
		font-weight: 700;
		white-space: nowrap;
	}
	.chs b {
		color: #ffe400;
		font-weight: 900;
	}
	.chs a:hover {
		background: #2c2f39;
	}
	.chs a.on {
		background: #ffe400;
		color: #111;
		clip-path: polygon(0.6rem 0, 100% 0, calc(100% - 0.6rem) 100%, 0 100%);
	}
	.chs .on b {
		color: #e60023;
	}
	.kit {
		display: flex;
		margin-left: auto;
		padding-right: max(0.4rem, env(safe-area-inset-right));
	}
	.kit > :is(a, button),
	.who-wrap > :is(a, button) {
		position: relative;
		display: grid;
		place-items: center;
		min-width: 2.75rem;
		height: 100%;
		padding: 0 0.6rem;
		font-weight: 700;
		white-space: nowrap;
		cursor: pointer;
	}
	.kit > :is(a, button):hover,
	.who-wrap > :is(a, button):hover {
		background: #2c2f39;
	}
	.bar :is(a, button):focus-visible,
	.sheet a:focus-visible {
		outline: 3px solid #ffe400;
		outline-offset: -3px;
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
		background: #ffe400;
		color: #111;
		margin-right: -0.4rem;
		padding-inline: 0.9rem;
	}
	.kit .menu-btn:hover {
		background: #fff06b;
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
		top: 0.7rem;
		right: 0.2rem;
		width: 0.65rem;
		height: 0.65rem;
		border-radius: 50%;
		background: #e60023;
	}
	.menu {
		position: absolute;
		top: 100%;
		right: 0;
		min-width: 10.5rem;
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
		border-bottom: 1px solid var(--line);
		text-align: left;
	}
	.menu :is(a, button):hover {
		background: #ffe400;
		color: #111;
	}
	.count {
		padding: 0 0.5rem;
		background: #e60023;
		color: #fff;
		font-weight: 700;
	}
	.sheet {
		position: fixed;
		z-index: 45;
		inset: 3.5rem 0 0;
		display: grid;
		align-content: start;
		overflow-y: auto;
		background: #0a2fa8;
		color: #fff;
	}
	.sheet a {
		display: grid;
		grid-template-columns: 3rem auto 1fr;
		align-items: center;
		gap: 0.6rem;
		min-height: max(3rem, calc((100dvh - 3.5rem) / 10));
		padding: 0 1.25rem;
		border-bottom: 2px solid #0f3fd6;
	}
	.sheet b {
		color: #ffe400;
		font-size: 2rem;
		font-weight: 900;
	}
	.sheet span {
		font-size: 1.4rem;
		font-weight: 900;
	}
	.sheet small {
		justify-self: end;
		color: #cfd9ff;
		font-size: 0.95rem;
	}
	.sheet a.on {
		background: #e60023;
	}
	@media (max-width: 379px) {
		.lang {
			display: none !important;
		}
	}
	@media (min-width: 1100px) {
		.chs {
			display: flex;
		}
		.menu-btn,
		.sheet {
			display: none !important;
		}
	}
	@media (min-width: 1100px) and (max-width: 1279px) {
		.chs a {
			padding-inline: 0.7rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			transition: none;
		}
	}
</style>
