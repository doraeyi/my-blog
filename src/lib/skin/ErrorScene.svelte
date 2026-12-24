<!-- An error's number in keycaps, with the middle one popped off its switch. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	let { status, message, children }: { status: number; message: string; children: Snippet } =
		$props();
	const digits = $derived([...String(status)]);
</script>

<section class="broken">
	<h1 class="sr-only">錯誤 {status}</h1>
	<div class="digits" aria-hidden="true">
		{#each digits as d, i (i)}
			<span class="slot">
				<span class="switch"></span>
				<span class="kc" class:off={i === 1}><span>{d}</span></span>
			</span>
		{/each}
	</div>
	<p class="what">{status === 404 ? '這顆鍵帽掉了' : '這裡卡鍵了'}</p>
	<p class="why">{message}</p>
	<div class="ways">{@render children()}</div>
</section>

<style>
	.broken {
		display: grid;
		justify-items: center;
		padding: 4rem 1.5rem 5rem;
		text-align: center;
	}
	.digits {
		--k: clamp(5rem, 22vw, 11rem);
		display: flex;
		gap: calc(var(--k) * 0.08);
		padding: calc(var(--k) * 0.14);
		border-radius: calc(var(--k) * 0.2);
		background: var(--case);
		box-shadow: 0 calc(var(--k) * 0.09) 0 var(--case-edge);
	}
	.slot {
		position: relative;
		width: var(--k);
		height: var(--k);
	}
	/* The switch under a cap: housing and its cross-shaped brown stem. */
	.switch {
		position: absolute;
		inset: 20%;
		border-radius: 8%;
		background: #3d374b;
	}
	.switch::before,
	.switch::after {
		content: '';
		position: absolute;
		inset: 42% 25%;
		background: #a4623a;
	}
	.switch::after {
		rotate: 90deg;
	}
	.kc {
		position: absolute;
		inset: 0 0 8%;
		padding: 4% 8% 9%;
		border-radius: 15%;
		background: var(--cap-top);
		box-shadow: 0 calc(var(--k) * 0.08) 0 var(--cap-side);
		color: var(--cap-ink);
		font-size: calc(var(--k) * 0.6);
		font-weight: 900;
		line-height: 1;
	}
	.kc span {
		display: grid;
		place-items: center;
		height: 100%;
		border-radius: 12%;
		background: var(--cap-dish);
	}
	.off {
		--cap-top: #ff6b2c;
		--cap-dish: #ff7d42;
		--cap-side: #b43a08;
		--cap-ink: #2a0d00;
		transform: translate(18%, 62%) rotate(24deg);
		animation: pop 0.7s 0.3s cubic-bezier(0.3, 1.5, 0.5, 1) backwards;
	}
	@keyframes pop {
		from {
			transform: none;
		}
		40% {
			transform: translate(8%, -70%) rotate(-14deg);
		}
	}
	.what {
		margin-top: calc(clamp(5rem, 22vw, 11rem) * 0.55);
		font-family: var(--font-display);
		font-size: clamp(1.8rem, 5vw, 2.8rem);
		font-weight: 900;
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
		margin-top: 2rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.off {
			animation: none;
		}
	}
</style>
