<!-- An enamel house-number plate: a page's name, and one line under it. -->
<script lang="ts">
	let { label, note = '', big = false }: { label: string; note?: string; big?: boolean } = $props();
</script>

<span class="plate" class:big>
	<b>{label}</b>
	{#if note}<small>{note}</small>{/if}
</span>

<style>
	.plate {
		position: relative;
		display: inline-grid;
		justify-items: center;
		gap: 0.1rem;
		padding: 0.5rem 1.35rem 0.55rem;
		border-radius: 0.35rem;
		background: #1553a0;
		box-shadow:
			inset 0 0 0 2px #1553a0,
			inset 0 0 0 3.5px #fff,
			0 2px 0 #0b3266,
			0 6px 12px rgb(5 25 50 / 0.35);
		color: #fff;
		line-height: 1.2;
		text-align: center;
	}
	/* Two screws. */
	.plate::before,
	.plate::after {
		content: '';
		position: absolute;
		top: calc(50% - 0.17rem);
		left: 0.5rem;
		width: 0.34rem;
		height: 0.34rem;
		border-radius: 50%;
		background: #cdd8e2;
	}
	.plate::after {
		right: 0.5rem;
		left: auto;
	}
	b {
		white-space: nowrap;
		font-family: var(--font-display);
		font-size: 1.45rem;
		font-weight: 400;
		letter-spacing: 0.06em;
		margin-right: -0.06em;
	}
	small {
		font-size: 0.8rem;
		white-space: nowrap;
	}
	.big b {
		font-size: 1.8rem;
	}
</style>
