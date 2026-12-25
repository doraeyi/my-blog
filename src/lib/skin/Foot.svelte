<!-- The last sentence of every page. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { contactEmail } from '$lib/social-links';
</script>

<footer class="foot no-print">
	<p class="say">
		看到這裡了。可以<a href={resolve('/subscribe')}>訂閱新文章</a>、用
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a feed, not a page -->
		<a href="/rss.xml">RSS</a> 收、<a href="mailto:{contactEmail}">寫信給我</a>、看<a
			href={resolve('/about-site')}>網站怎麼做的</a
		>，或是<a href={resolve('/')}>回到那一句話</a>。
	</p>
	<p class="c">© {new Date().getFullYear()} Liam 李俊逸</p>
</footer>

<style>
	.foot {
		padding: 4rem max(1.5rem, (100% - 68rem) / 2) 2rem;
		background: var(--tone);
		color: var(--on-tone);
	}
	.say {
		font-size: clamp(1.7rem, 4.6vw, 3.6rem);
		font-weight: 250;
		line-height: 1.5;
		line-break: strict;
	}
	a {
		font-weight: 800;
		text-decoration: underline;
		text-decoration-thickness: 0.07em;
		text-underline-offset: 0.14em;
	}
	a:hover {
		text-decoration-thickness: 0.16em;
	}
	.c {
		margin-top: 3rem;
	}
</style>
