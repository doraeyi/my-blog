<!-- No signal: the test card, with the error where the channel number goes. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Bars from './Bars.svelte';
	let { status, message, children }: { status: number; message: string; children: Snippet } =
		$props();
</script>

<section class="card">
	<div class="test"><Bars /></div>
	<div class="note">
		<h1><b>{status}</b>{status === 404 ? '這一台沒有節目' : '訊號中斷'}</h1>
		<p>{message}</p>
		<div class="ways">{@render children()}</div>
	</div>
</section>

<style>
	.card {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 78svh;
		padding: 3rem 1.25rem;
	}
	.test {
		position: absolute;
		inset: 0;
	}
	.note {
		position: relative;
		width: min(40rem, 100%);
		padding: clamp(1.5rem, 5vw, 2.75rem);
		background: #111;
		color: #fff;
	}
	h1 {
		display: grid;
		font-size: clamp(1.7rem, 5vw, 2.6rem);
		font-weight: 900;
		line-height: 1.2;
	}
	h1 b {
		color: #3dff5c;
		font-family: 'DotGothic16', monospace;
		font-size: 2.6em;
		font-weight: 400;
		line-height: 1;
	}
	p {
		margin-top: 0.8rem;
		color: #d5d8e3;
	}
	.ways :global(.btn:not(.primary)) {
		background: #fff;
		color: #111;
	}
	.ways {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		margin-top: 1.6rem;
	}
</style>
