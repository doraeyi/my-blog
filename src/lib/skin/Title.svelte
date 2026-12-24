<!-- A page's name as a news headline: a red slab wiped across a full-width band. -->
<script lang="ts">
	let { text }: { text: string } = $props();
</script>

<h1 class="headline"><span>{text}</span></h1>

<style>
	.headline {
		position: relative;
		z-index: 1;
		width: fit-content;
		max-width: 100%;
		margin-left: -0.35em;
		font-size: clamp(2.7rem, 8.4vw, 6.4rem);
		font-weight: 900;
		line-height: 1.15;
	}
	span {
		display: block;
		padding: 0.02em 0.75em 0.08em 0.35em;
		background: #e60023;
		color: #fff;
		overflow-wrap: anywhere;
		clip-path: polygon(0 0, 100% 0, calc(100% - 0.4em) 100%, 0 100%);
		animation: wipe 0.45s cubic-bezier(0.1, 0.9, 0.2, 1) backwards;
	}
	@keyframes wipe {
		from {
			clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		span {
			animation: none;
		}
	}
</style>
