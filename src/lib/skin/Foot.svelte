<!-- Sign-off: a crawl of the site's posts (hover, focus or the button stops it),
     then the colour bars and the ways to stay in touch. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Attachment } from 'svelte/attachments';
	import { loadIndex, PAGE, type SearchDoc } from '$lib/search.svelte';
	import { contactEmail } from '$lib/social-links';
	import Bars from './Bars.svelte';

	let posts = $state<SearchDoc[]>([]);
	let paused = $state(false);

	// The titles come from the search index, fetched once the footer is near.
	const whenNear: Attachment<HTMLElement> = (el) => {
		const io = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting) return;
				io.disconnect();
				void loadIndex().then((docs) => {
					posts = docs
						.filter((d) => d.type !== PAGE && /^\/(blog|articles|moods)\//.test(d.path))
						.slice(0, 12);
				});
			},
			{ rootMargin: '300px' }
		);
		io.observe(el);
		return () => io.disconnect();
	};
</script>

<footer class="foot no-print" {@attach whenNear}>
	<div class="crawl" class:paused>
		<button
			type="button"
			aria-label={paused ? '繼續跑馬燈' : '暫停跑馬燈'}
			onclick={() => (paused = !paused)}>{paused ? '▶' : 'Ⅱ'}</button
		>
		<div class="view">
			<div class="run">
				{#each [0, 1] as copy (copy)}
					<ul aria-hidden={copy === 1}>
						{#each posts as p (p.path)}
							<!-- eslint-disable svelte/no-navigation-without-resolve -- path from the search index -->
							<li><a href={p.path} tabindex={copy ? -1 : undefined}>{p.title}</a></li>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						{/each}
					</ul>
				{/each}
			</div>
		</div>
	</div>
	<div class="off">
		<p class="bye">今天的節目<br />到這裡結束</p>
		<ul class="links">
			<li><a href={resolve('/')}>回去轉台</a></li>
			<li><a href={resolve('/subscribe')}>訂閱新文章</a></li>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a feed, not a page -->
			<li><a href="/rss.xml">RSS</a></li>
			<li><a href="mailto:{contactEmail}">寫信給我</a></li>
		</ul>
		<p class="c">© {new Date().getFullYear()} Liam 李俊逸</p>
	</div>
	<div class="bars"><Bars /></div>
</footer>

<style>
	.foot {
		margin-top: 5rem;
		background: #111;
		color: #fff;
	}
	.crawl {
		display: flex;
		height: 3.25rem;
		background: #ffe400;
		color: #111;
	}
	.crawl button {
		position: relative;
		z-index: 1;
		width: 3.25rem;
		flex: none;
		background: #e60023;
		color: #fff;
		font-weight: 900;
		cursor: pointer;
	}
	.view {
		flex: 1;
		min-width: 0;
		overflow: hidden;
	}
	.run {
		display: flex;
		width: max-content;
		height: 100%;
		animation: run 70s linear infinite;
	}
	.crawl:hover .run,
	.crawl:focus-within .run,
	.paused .run {
		animation-play-state: paused;
	}
	@keyframes run {
		to {
			transform: translateX(-50%);
		}
	}
	.run ul {
		display: flex;
	}
	.run a {
		display: flex;
		align-items: center;
		height: 100%;
		padding-inline: 1.6rem;
		font-weight: 700;
		white-space: nowrap;
	}
	.run a:hover {
		background: #111;
		color: #ffe400;
	}
	.off {
		display: grid;
		gap: 2rem;
		max-width: 72rem;
		margin-inline: auto;
		padding: 3.5rem 1.5rem 2.5rem;
	}
	.bye {
		font-size: clamp(2.4rem, 7vw, 5rem);
		font-weight: 900;
		line-height: 1.15;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 2rem;
	}
	.links a {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		font-size: 1.1rem;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-color: #ffe400;
		text-decoration-thickness: 3px;
		text-underline-offset: 0.35em;
	}
	.links a:hover {
		color: #ffe400;
	}
	.foot :is(a, button):focus-visible {
		outline: 3px solid #ffe400;
		outline-offset: -3px;
	}
	.crawl :is(a, button):focus-visible {
		outline-color: #111;
	}
	.c {
		color: #b9bdca;
	}
	.bars {
		height: 2.5rem;
	}
	@media (min-width: 768px) {
		.off {
			grid-template-columns: 1fr auto;
			align-items: end;
		}
		.c {
			grid-column: 1 / -1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.run {
			animation: none;
		}
		.view {
			overflow-x: auto;
		}
	}
</style>
