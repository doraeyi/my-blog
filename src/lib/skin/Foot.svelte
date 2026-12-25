<!-- The bill: what was ordered in this visit, which always comes to nothing. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { contactEmail } from '$lib/social-links';
	import { pages } from './pages';
	import { table } from './table.svelte';
	const had = $derived(pages.filter((p) => table.ordered.includes(p.id)));
</script>

<footer class="foot no-print">
	<div class="bill">
		<h2>買單</h2>
		{#if had.length}
			<ul>
				{#each had as p (p.id)}<li><span>{p.label}</span><span>0 元</span></li>{/each}
			</ul>
		{/if}
		<p class="sum"><span>總共</span><b>0 元</b></p>
		<a href={resolve('/')} class="again">再點一輪（首頁）</a>
	</div>
	<nav aria-label="頁尾">
		<a href={resolve('/subscribe')}>訂閱新文章</a>
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a feed, not a page -->
		<a href="/rss.xml">RSS</a>
		<a href="mailto:{contactEmail}">寫信給我</a>
		<a href={resolve('/about-site')}>網站怎麼做的</a>
	</nav>
	<p class="c">© {new Date().getFullYear()} Liam 李俊逸</p>
</footer>

<style>
	.foot {
		display: grid;
		justify-items: center;
		gap: 1.5rem;
		padding: 3.5rem 1rem 2rem;
	}
	.bill {
		--tooth: 0.7rem;
		width: 100%;
		max-width: 21rem;
		padding: 1.4rem 1.5rem 2rem;
		background: var(--slip);
		color: var(--slip-ink);
		filter: drop-shadow(0 0.6rem 0.8rem rgb(40 20 10 / 0.25));
		mask:
			conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom /
				var(--tooth) calc(var(--tooth) / 2) repeat-x,
			linear-gradient(#000 0 0) top / 100% calc(100% - var(--tooth) / 2) no-repeat;
	}
	h2 {
		font-family: var(--font-display);
		font-size: 2rem;
		text-align: center;
	}
	li,
	.sum {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding-block: 0.25rem;
	}
	.sum {
		margin-top: 0.6rem;
		border-top: 2px dashed currentColor;
		padding-top: 0.6rem;
	}
	.sum b {
		font-family: var(--font-display);
		font-size: 1.8rem;
		font-weight: 400;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		font-weight: 700;
	}
	.again {
		justify-content: center;
		width: 100%;
		margin-top: 0.8rem;
		background: #d8232a;
		color: #fff;
	}
	.again:hover {
		background: #a9151b;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 1.75rem;
	}
	nav a:hover {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.3em;
	}
</style>
