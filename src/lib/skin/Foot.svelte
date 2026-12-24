<!-- The hem: a care label sewn into the seam, and the selvedge line at the very end. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { contactEmail } from '$lib/social-links';
</script>

<footer class="hem no-print">
	<svg class="rows" aria-hidden="true">
		<line x1="0" x2="100%" y1="10" y2="10" /><line x1="0" x2="100%" y1="22" y2="22" />
	</svg>
	<div class="in">
		<div class="label">
			<p class="made">李俊逸 Liam<br />台灣製造</p>
			<ul class="links">
				<li><a href={resolve('/subscribe')}>訂閱新文章</a></li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a feed, not a page -->
				<li><a href="/rss.xml">RSS</a></li>
				<li><a href="mailto:{contactEmail}">寫信給我</a></li>
				<li><a href={resolve('/about-site')}>網站怎麼做的</a></li>
			</ul>
			<p class="care">可手洗，不可漂白。© {new Date().getFullYear()}</p>
		</div>
		<a href={resolve('/')} class="back">把東西放回口袋</a>
	</div>
	<div class="selvedge"></div>
</footer>

<style>
	.hem {
		position: relative;
		margin-top: 5rem;
		background: var(--denim);
		color: #fff;
	}
	.rows {
		position: absolute;
		top: 0.6rem;
		width: 100%;
		height: 2rem;
	}
	.rows line {
		stroke: #f39a2e;
		stroke-width: 3.5;
		stroke-dasharray: 13 6;
		stroke-linecap: round;
		filter: drop-shadow(0 1.5px 0.5px rgb(4 12 30 / 0.6));
	}
	.in {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 2.5rem;
		max-width: 72rem;
		margin-inline: auto;
		padding: 0 1.5rem 3.5rem;
	}
	/* Sewn in at the seam, hanging down */
	.label {
		width: min(19rem, 100%);
		margin-top: 1rem;
		padding: 2.6rem 1.5rem 1.3rem;
		background: #fff;
		color: #1b1f2a;
		box-shadow: 0 8px 14px rgb(4 12 30 / 0.45);
		rotate: -1.5deg;
	}
	.made {
		font-size: 1.45rem;
		font-weight: 900;
		line-height: 1.35;
	}
	.links {
		margin-top: 0.8rem;
		border-block: 1px solid #1b1f2a;
	}
	.links a {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		font-weight: 700;
	}
	.links li + li {
		border-top: 1px solid #c9d1dc;
	}
	.links a:hover {
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 0.3em;
	}
	.care {
		margin-top: 0.8rem;
		font-size: 0.9rem;
	}
	.back {
		display: grid;
		place-items: center;
		min-height: 4rem;
		padding: 0 2rem;
		border-radius: 0.7rem;
		background: url('/skin/leather.webp');
		font-size: 1.2rem;
		font-weight: 700;
		outline: 2px dashed #f3c089;
		outline-offset: -8px;
		box-shadow: 0 5px 10px rgb(4 12 30 / 0.5);
	}
	.back:hover {
		filter: brightness(1.12);
	}
	.hem a:focus-visible {
		outline: 3px solid #f39a2e;
		outline-offset: 3px;
	}
	.selvedge {
		height: 1.5rem;
		background: linear-gradient(#fff 0 38%, #d7263d 38% 58%, #fff 58%);
	}
	@media (max-width: 640px) {
		.in {
			justify-content: center;
		}
	}
</style>
