<script lang="ts">
	import { resolve } from '$app/paths';
	import Seo from '$lib/components/Seo.svelte';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import ParticlePortrait from '$lib/components/ParticlePortrait.svelte';
	import BrandIcon from '$lib/components/icons/BrandIcon.svelte';
	import { reveal } from '$lib/actions/reveal';
	import { socialLinks, contactEmail } from '$lib/social-links';
	import { experience, education } from '$lib/profile';
	import Mail from '@lucide/svelte/icons/mail';
	import Timer from '@lucide/svelte/icons/timer';
	import Hand from '@lucide/svelte/icons/hand';
	import MoonStar from '@lucide/svelte/icons/moon-star';
	import seal from '$lib/assets/brand/seal.svg';
	import logo from '$lib/assets/logo-mark.jpg';
	import {
		siSvelte,
		siTypescript,
		siTailwindcss,
		siThreedotjs,
		siDrizzle,
		siBetterauth,
		siSqlite,
		siNodedotjs,
		siVite,
		siPnpm,
		siEslint,
		siPrettier
	} from 'simple-icons';

	// Draft copy — swap this for your own wording.
	const notes = [
		'我是李俊逸，目前在 MSI 微星科技擔任前端工程師，平常的工作是把想法變成使用者真的願意點下去的介面。',
		'比起把功能做完，我更在意做完之後好不好用——動畫的時機、卡片的手感、深色模式底下顏色還準不準，都算數。',
		'這個網站本身也是實驗場：首頁的互動、換頁的過場，還有這頁的粒子效果，都是自己動手做的。'
	];

	const focus = [
		{
			icon: Timer,
			title: '動畫的時機',
			body: '快一點太躁、慢一點拖沓，過場要剛好落在眼睛跟得上的節奏。'
		},
		{
			icon: Hand,
			title: '操作的手感',
			body: 'hover、按壓、回饋——每個互動都該讓人知道「有東西回應了我」。'
		},
		{
			icon: MoonStar,
			title: '兩種主題都準',
			body: '深色模式不是把顏色反過來，而是重新確認每個對比與層次。'
		}
	];

	// 經歷 and 學歷 as one case history, newest first, each tagged with its kind.
	const history = [
		...experience.map((e, i) => ({ ...e, kind: i === 0 ? '現職' : '專案' })),
		...education.map((e) => ({ ...e, kind: '學歷' }))
	];

	// SvelteKit has no distinct logo in simple-icons, so it's left out here —
	// Svelte itself already stands in for the framework.
	const techGroups = [
		{
			label: '前端',
			items: [siSvelte, siTypescript, siTailwindcss, siThreedotjs]
		},
		{
			label: '後端',
			items: [siDrizzle, siBetterauth, siSqlite, siNodedotjs]
		},
		{ label: '工具', items: [siVite, siPnpm, siEslint, siPrettier] }
	];

	// A couple of brand colors (Three.js's is pure black) vanish on dark
	// surfaces — draw those in the ink color instead of their brand hex.
	function isNearBlack(hex: string) {
		const r = parseInt(hex.slice(0, 2), 16);
		const g = parseInt(hex.slice(2, 4), 16);
		const b = parseInt(hex.slice(4, 6), 16);
		return 0.2126 * r + 0.7152 * g + 0.0722 * b < 40;
	}
</script>

<Seo
	title="關於我"
	description="李俊逸，MSI 微星科技前端工程師。在意動畫的時機、操作的手感，以及兩種主題下都準確的顏色。"
	alternates={[
		{ hreflang: 'zh-Hant', href: '/about' },
		{ hreflang: 'en', href: '/english' }
	]}
/>

<div class="about">
	<section class="about-hero">
		<div class="portrait"><ParticlePortrait photoSrc={logo} logoSrc={seal} /></div>
		<div class="about-intro">
			<PageHeader title="李俊逸" description="Liam，MSI 微星科技的前端工程師。" />
			<div class="about-notes">
				{#each notes as note (note)}<p>{note}</p>{/each}
			</div>
			<div class="about-links">
				<a href="mailto:{contactEmail}" class="btn primary"><Mail class="size-4" />寫信給我</a>
				{#each socialLinks as link (link.name)}
					<!-- eslint-disable svelte/no-navigation-without-resolve -- external social links, not app routes -->
					<a
						href={link.href}
						aria-label={link.name}
						target="_blank"
						rel="noopener noreferrer"
						class="icon-btn"><BrandIcon name={link.icon} class="size-4" /></a
					>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/each}
				<a href={resolve('/english')} class="btn" hreflang="en" lang="en">English</a>
			</div>
		</div>
	</section>

	<section class="about-block">
		<h2 class="section-title">做過什麼</h2>
		<ol class="jobs">
			{#each history as entry, i (entry.period + entry.org)}
				<li use:reveal={{ delay: i * 80 }} class="job">
					<p class="job-when">{entry.period}<span class="date-stamp">{entry.kind}</span></p>
					<div>
						<h3>{entry.role}</h3>
						<p class="job-org">{entry.org}</p>
						<ul>
							{#each entry.points as point (point)}<li>{point}</li>{/each}
						</ul>
					</div>
				</li>
			{/each}
		</ol>
	</section>

	<section class="about-block">
		<h2 class="section-title">在意的事</h2>
		<div class="cares">
			{#each focus as item, i (item.title)}
				<article use:reveal={{ delay: i * 80 }}>
					<item.icon class="size-6" aria-hidden="true" />
					<h3>{item.title}</h3>
					<p>{item.body}</p>
				</article>
			{/each}
		</div>
	</section>

	<section class="about-block">
		<h2 class="section-title">常用的工具</h2>
		<dl class="tools">
			{#each techGroups as group (group.label)}
				<div use:reveal>
					<dt>{group.label}</dt>
					<dd>
						{#each group.items as icon (icon.slug)}
							<span class="tool-chip"
								><svg
									viewBox="0 0 24 24"
									fill={isNearBlack(icon.hex) ? 'currentColor' : `#${icon.hex}`}
									aria-hidden="true"><path d={icon.path} /></svg
								>{icon.title}</span
							>
						{/each}
					</dd>
				</div>
			{/each}
		</dl>
	</section>
</div>
