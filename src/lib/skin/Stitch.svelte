<!-- Embroidered words: thread-textured letters with a satin edge. -->
<script lang="ts">
	let { text }: { text: string } = $props();
</script>

<span class="emb" data-text={text}>{text}</span>

<style>
	.emb {
		position: relative;
		display: inline-block;
		color: #ffb04a;
		font-family:
			'Chiron GoRound TC', 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif;
		font-weight: 900;
		filter: drop-shadow(0 0.02em 0 #a55510) drop-shadow(0 0.045em 0.03em rgb(4 12 30 / 0.55));
	}
	/* The thread runs on a slant across every letter. */
	.emb::after {
		content: attr(data-text) / '';
		position: absolute;
		inset: 0;
		--t: max(0.7px, 0.014em);
		background: repeating-linear-gradient(
			118deg,
			#ffc877 0 calc(var(--t) * 1),
			#f39a2e calc(var(--t) * 1) calc(var(--t) * 2.2),
			#d97a14 calc(var(--t) * 2.2) calc(var(--t) * 2.8)
		);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}
</style>
