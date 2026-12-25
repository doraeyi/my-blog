<!-- An error: a window like the others, but somebody bricked it up. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Iron from './Iron.svelte';
	let { status, message, children }: { status: number; message: string; children: Snippet } =
		$props();
</script>

<section class="blocked">
	<div class="frame">
		<div class="bricks"></div>
		<Iron id="friends" />
		<h1><span class="sr-only">錯誤 </span>{status}</h1>
	</div>
	<p class="what">{status === 404 ? '這扇窗打不開，後面是牆' : '窗戶卡住了'}</p>
	<p class="why">{message}</p>
	<div class="ways">{@render children()}</div>
</section>

<style>
	.blocked {
		display: grid;
		justify-items: center;
		padding: 3rem 1.25rem 4rem;
		text-align: center;
	}
	.frame {
		position: relative;
		display: grid;
		place-items: center;
		width: min(100%, 34rem);
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border: 0.7rem solid var(--frame);
		box-shadow: 0 0 0 2px var(--frame-edge);
	}
	.bricks {
		position: absolute;
		inset: 0;
		background: #b4573f
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='84' height='68'%3E%3Cpath d='M0 2h84M0 36h84M2 2v34M44 36v32' stroke='%23d9c9b8' stroke-width='4'/%3E%3C/svg%3E");
	}
	h1 {
		position: relative;
		padding: 0.1em 0.45em 0.14em;
		border-radius: 0.6rem;
		background: #1553a0;
		box-shadow:
			inset 0 0 0 4px #1553a0,
			inset 0 0 0 7px #fff,
			0 4px 0 #0b3266;
		color: #fff;
		font-family: var(--font-display);
		font-size: clamp(4rem, 14vw, 7rem);
		font-weight: 400;
		line-height: 1.1;
		rotate: -3deg;
	}
	.what {
		margin-top: 2rem;
		font-family: var(--font-display);
		font-size: clamp(1.6rem, 4.5vw, 2.4rem);
	}
	.why {
		max-width: 32rem;
		margin-top: 0.6rem;
		color: var(--muted);
		font-size: 1.05rem;
	}
	.ways {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.7rem;
		margin-top: 1.75rem;
	}
</style>
