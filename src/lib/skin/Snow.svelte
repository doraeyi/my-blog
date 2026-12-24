<!-- Between channels: a flash of snow, drawn small and scaled up. -->
<script lang="ts">
	import type { Attachment } from 'svelte/attachments';

	const snow: Attachment<HTMLCanvasElement> = (el) => {
		const ctx = el.getContext('2d');
		if (!ctx) return;
		const img = ctx.createImageData(el.width, el.height);
		const px = new Uint32Array(img.data.buffer);
		let frame = 0;
		const draw = () => {
			for (let i = 0; i < px.length; i++) {
				const v = (Math.random() * 255) | 0;
				px[i] = 0xff000000 | (v << 16) | (v << 8) | v;
			}
			ctx.putImageData(img, 0, 0);
			frame = requestAnimationFrame(draw);
		};
		draw();
		return () => cancelAnimationFrame(frame);
	};
</script>

<canvas {@attach snow} width="200" height="125" aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		z-index: 8;
		inset: 0;
		width: 100%;
		height: 100%;
		image-rendering: pixelated;
	}
</style>
