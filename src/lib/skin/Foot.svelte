<!-- The end of a page: a few ways on, and the name. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { contactEmail } from '$lib/social-links';
</script>

<footer class="foot no-print">
	<div class="in">
		<nav aria-label="頁尾">
			<a href={resolve('/')}>首頁</a>
			<a href={resolve('/subscribe')}>訂閱新文章</a>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a feed, not a page -->
			<a href="/rss.xml">RSS</a>
			<a href="mailto:{contactEmail}">寫信給我</a>
			<a href={resolve('/about-site')}>網站怎麼做的</a>
		</nav>
		<p>© {new Date().getFullYear()} Liam 李俊逸</p>
	</div>
</footer>

<style>
	.foot {
		margin-top: 5rem;
		background: var(--foot);
		color: var(--on-foot);
	}
	.in {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem 2rem;
		max-width: 72rem;
		margin-inline: auto;
		padding: 2.5rem 1.5rem;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.75rem;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
	}
	a:hover {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.35em;
	}
	p {
		opacity: 0.8;
	}
</style>
