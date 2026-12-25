<script lang="ts">
	import './layout.css';
	import './skin.css';
	import { resolve } from '$app/paths';
	import { afterNavigate, goto, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { locales, localizeHref } from '$lib/paraglide/runtime';
	import type { Snippet } from 'svelte';
	import type { LayoutData } from './$types';
	import Shell from '$lib/skin/Shell.svelte';
	import Foot from '$lib/skin/Foot.svelte';
	import { THEME_COLOR } from '$lib/skin/skin';
	import SearchPalette from '$lib/components/SearchPalette.svelte';
	import BackToTop from '$lib/components/BackToTop.svelte';
	import GlobalFx from '$lib/components/GlobalFx.svelte';
	import { theme } from '$lib/theme.svelte';
	import { drawerFor } from '$lib/site-nav';
	import { SITE_DESCRIPTION, SITE_NAME_FULL, SITE_TITLE } from '$lib/site';

	let { children, data }: { children: Snippet; data: LayoutData } = $props();

	const onHome = $derived(page.url.pathname === '/');
	const section = $derived(drawerFor(page.url.pathname));

	// On a page inside a list (a post, a show, a tag), the way back to that list.
	const LIST_OF: Record<string, string> = {
		articles: '/blog?cat=article',
		moods: '/blog?cat=mood',
		blog: '/blog?cat=blog'
	};
	const backTo = $derived.by(() => {
		const segs = page.url.pathname.split('/').filter(Boolean);
		if (segs.length < 2 || !section || segs[0] === 'admin') return null;
		if (section.cards.some((c) => c.href === page.url.pathname)) return null;
		const href = LIST_OF[segs[0]] ?? `/${segs[0]}`;
		const card =
			section.cards.find((c) => c.href === href) ??
			section.cards.find((c) => c.href.split('?')[0] === `/${segs[0]}`);
		return card ?? { href: section.href, label: section.label };
	});

	// WebSite + Person JSON-LD so search engines pick up the site name and the
	// seal as its logo.
	const structuredData = $derived(
		`<script type="application/ld+json">${JSON.stringify({
			'@context': 'https://schema.org',
			'@graph': [
				{
					'@type': 'WebSite',
					name: SITE_TITLE,
					alternateName: SITE_NAME_FULL,
					url: page.url.origin,
					description: SITE_DESCRIPTION,
					inLanguage: 'zh-Hant-TW'
				},
				{
					'@type': 'Person',
					name: 'Liam',
					url: page.url.origin,
					jobTitle: '前端工程師',
					image: `${page.url.origin}/icon-512.png`,
					logo: `${page.url.origin}/icon-512.png`
				}
			]
		}).replace(/</g, '\\u003c')}</` + `script>`
	);

	let themed = $state(false);
	$effect(() => {
		theme.sync();
		themed = true;
	});

	// Page changes use the View Transitions API; what they look like is up to the
	// skin (skin.css). data-nav says which way: into a page, back home, or across.
	onNavigate((navigation) => {
		if (
			!document.startViewTransition ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		)
			return;
		const from = navigation.from?.url.pathname;
		const to = navigation.to?.url.pathname;
		if (from === to) return;
		const root = document.documentElement;
		root.dataset.nav = to === '/' ? 'out' : from === '/' ? 'into' : 'turn';
		// The plate that opened the page turns into the page's title.
		const plate =
			from === '/' &&
			[...document.querySelectorAll<HTMLElement>('.window .pane')]
				.find((p) => p.getAttribute('href') === to)
				?.querySelector<HTMLElement>('.plate');
		if (plate) plate.style.viewTransitionName = 'page-plate';
		return new Promise((resolve) => {
			const t = document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
			// A transition the browser skips (a hidden tab, a click mid-transition)
			// rejects `ready`; the page still changes, so there's nothing to report.
			t.ready.catch(() => {});
			t.finished.catch(() => {}).finally(() => delete root.dataset.nav);
		});
	});

	// Traffic beacon: one per page view, with the outside referrer on the first
	// page of a visit. The owner's own browsing isn't counted.
	afterNavigate((nav) => {
		if (data.user?.role === 'Liam' || !nav.to) return;
		fetch('/api/hit', {
			method: 'POST',
			keepalive: true,
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({
				p: nav.to.url.pathname,
				r: nav.type === 'enter' ? document.referrer : ''
			})
		}).catch(() => {});
	});

	const DOUBLE_TAP_MS = 600;
	const SKIP_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A']);
	let lastSpaceAt = 0;

	// Hidden shortcut: double-tap spacebar (while not typing/focused on a control) to jump to
	// the admin entry point — there's no visible "admin" link on the public site.
	function handleKeydown(event: KeyboardEvent) {
		if (event.code !== 'Space') return;

		const target = event.target as HTMLElement | null;
		if (target && (SKIP_TAGS.has(target.tagName) || target.isContentEditable)) return;

		const now = Date.now();
		if (now - lastSpaceAt < DOUBLE_TAP_MS) {
			event.preventDefault();
			lastSpaceAt = 0;
			goto(resolve(data.user?.role === 'Liam' ? '/admin/projects' : '/login'));
		} else {
			lastSpaceAt = now;
		}
	}
</script>

<svelte:head>
	<link rel="icon" href="/favicon.ico" sizes="48x48" />
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<link rel="manifest" href="/site.webmanifest" />
	<!-- The browser chrome takes the page's colour: by the system setting until the
	     app knows the visitor's own choice, then by that. -->
	{#if themed}
		<meta name="theme-color" content={THEME_COLOR[theme.current]} />
	{:else}
		<meta name="theme-color" content={THEME_COLOR.light} media="(prefers-color-scheme: light)" />
		<meta name="theme-color" content={THEME_COLOR.dark} media="(prefers-color-scheme: dark)" />
	{/if}
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- static JSON-LD built from site constants -->
	{@html structuredData}
	<link rel="alternate" type="application/rss+xml" title={SITE_TITLE} href="/rss.xml" />
	<link rel="webmention" href="/webmention" />
</svelte:head>

<svelte:window onkeydown={handleKeydown} />

<GlobalFx />
<!-- For keyboards: the first Tab offers a way past the bar, straight to the page. -->
<a href="#main" class="skip-link">跳到內容</a>
<Shell user={data.user} unread={data.unread} />
<SearchPalette />

<main id="main" tabindex="-1" class:page={!onHome}>
	{#if backTo}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- static app paths from site-nav -->
		<a href={backTo.href} class="back-link no-print">← {backTo.label}</a>
	{/if}
	{@render children()}
</main>
{#if !onHome}
	{#if !page.url.pathname.startsWith('/admin')}<Foot />{/if}
	<BackToTop />
{/if}

<div style="display:none">
	{#each locales as locale (locale)}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- localizeHref already yields a full app path -->
		<a href={localizeHref(page.url.pathname, { locale })}>{locale}</a>
	{/each}
</div>
