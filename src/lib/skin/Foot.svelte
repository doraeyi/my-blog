<!-- The bottom row of the board: subscribe, feed, back to the board, write, the key list. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { contactEmail } from '$lib/social-links';
	import Key from './Key.svelte';
	import { board } from './keys.svelte';
</script>

<footer class="foot no-print">
	<div class="case">
		<Key w={1.5} href={resolve('/subscribe')}><span class="t">訂閱</span></Key>
		<Key w={1.25} href="/rss.xml"><span class="t">RSS</span></Key>
		<span class="space"
			><Key tone="gold" href={resolve('/')}><span class="t">回到鍵盤首頁</span></Key></span
		>
		<Key w={1.25} href="mailto:{contactEmail}"><span class="t">寫信</span></Key>
		<Key w={1.5} onpress={() => (board.help = true)}><span class="t">按鍵表</span></Key>
	</div>
	<p>© {new Date().getFullYear()} Liam 李俊逸</p>
</footer>

<style>
	.foot {
		--u: clamp(3.3rem, 5.4vw, 4.6rem);
		display: grid;
		justify-items: center;
		gap: 1.5rem;
		padding: 3rem 1rem 2rem;
		color: var(--on-bg-muted);
	}
	.case {
		display: flex;
		width: 100%;
		max-width: 60rem;
		padding: 0.6rem 0.55rem 0.7rem;
		border-radius: 1.1rem;
		background: var(--case);
		box-shadow: 0 0.55rem 0 var(--case-edge);
	}
	.space {
		flex: 1;
	}
	.space :global(.key) {
		width: 100%;
	}
	.t {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: 1rem;
		font-weight: 700;
		white-space: nowrap;
	}
	@media (max-width: 639px) {
		.case {
			flex-wrap: wrap;
			justify-content: center;
		}
		.case > :global(.key) {
			flex: 1 1 22%;
			width: auto;
		}
		.space {
			order: 1;
			flex: 1 0 100%;
		}
	}
</style>
