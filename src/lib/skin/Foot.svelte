<!-- The end of a page: the rooftops opposite, and the ways on from here. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { contactEmail } from '$lib/social-links';
	import Scene from './Scene.svelte';
</script>

<footer class="foot no-print">
	<nav aria-label="頁尾">
		<a href={resolve('/subscribe')}>訂閱新文章</a>
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a feed, not a page -->
		<a href="/rss.xml">RSS</a>
		<a href="mailto:{contactEmail}">寫信給我</a>
		<a href={resolve('/about-site')}>網站怎麼做的</a>
		<a href={resolve('/')} class="home">回窗邊（首頁）</a>
	</nav>
	<div class="roofs"><Scene view="0 470 1600 300" /></div>
	<p>© {new Date().getFullYear()} Liam 李俊逸</p>
</footer>

<style>
	.foot {
		margin-top: 3rem;
		color: var(--on-bg);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.25rem 1.75rem;
		padding: 0 1rem 1.5rem;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		font-weight: 700;
	}
	a:hover,
	.home {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.3em;
	}
	.roofs {
		position: relative;
		height: clamp(9rem, 20vw, 17rem);
		overflow: hidden;
		border-top: 0.5rem solid var(--frame);
	}
	p {
		padding: 0.9rem 1rem;
		background: var(--frame);
		color: var(--frame-ink);
		text-align: center;
	}
</style>
