<!-- A page's name on an enamel plate, hung from two chains off the grille above. -->
<script lang="ts">
	let { text }: { text: string } = $props();
</script>

<div class="hang">
	<h1 class:long={text.length > 9}>{text}</h1>
</div>

<style>
	.hang {
		position: relative;
		width: fit-content;
		max-width: 100%;
		margin-top: -1rem;
		transform-origin: 50% -4rem;
		animation: hang 1.1s ease-out backwards;
	}
	.hang::before {
		content: '';
		position: absolute;
		bottom: calc(100% - 0.5rem);
		left: 14%;
		right: 14%;
		height: 4.5rem;
		border-inline: 4px dotted var(--frame-edge);
	}
	h1 {
		position: relative;
		padding: 0.55em 0.9em 0.6em;
		border-radius: 0.6rem;
		background: #1553a0;
		box-shadow:
			inset 0 0 0 4px #1553a0,
			inset 0 0 0 7px #fff,
			0 4px 0 #0b3266,
			0 14px 26px rgb(5 25 50 / 0.3);
		color: #fff;
		font-family: var(--font-display);
		font-size: clamp(2.5rem, 7.5vw, 4.75rem);
		font-weight: 400;
		letter-spacing: 0.06em;
		line-height: 1.15;
		overflow-wrap: anywhere;
		view-transition-name: page-plate;
	}
	.long {
		font-size: clamp(1.7rem, 5vw, 3rem);
		letter-spacing: 0.02em;
	}
	@keyframes hang {
		0% {
			transform: rotate(-4deg);
		}
		30% {
			transform: rotate(2.6deg);
		}
		60% {
			transform: rotate(-1.2deg);
		}
		80% {
			transform: rotate(0.5deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hang {
			animation: none;
		}
	}
</style>
