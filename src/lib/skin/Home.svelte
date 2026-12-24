<!--
	The homepage is a television: every page is a channel. Turn it with the
	remote, the wheel, ↑ ↓, a swipe, or the number keys; click the picture (or
	press Enter) to go in. On a phone the bottom half of the screen is the remote.
-->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { loginHref } from '$lib/login-next';
	import { search } from '$lib/search.svelte';
	import { theme } from '$lib/theme.svelte';
	import type { HomeData } from '$lib/home';
	import { channels } from './channels';
	import Screen from './Screen.svelte';
	import Snow from './Snow.svelte';

	let { home }: { home: HomeData } = $props();

	let at = $state(0);
	let snowing = $state(false);
	let osd = $state(true);
	let clock = $state('');
	const ch = $derived(channels[at]);
	const user = $derived(page.data.user);
	const dark = $derived(theme.current === 'dark');

	// Coming back from a page, the set is still on its channel.
	const LAST = 'tv-channel';
	$effect(() => {
		const last = Number(sessionStorage.getItem(LAST));
		if (last > 0 && last < channels.length) at = last;
		const tick = () =>
			(clock = new Date().toLocaleTimeString('zh-TW', {
				hour: '2-digit',
				minute: '2-digit',
				hour12: false
			}));
		tick();
		const t = setInterval(tick, 10_000);
		return () => clearInterval(t);
	});

	let snowTimer: ReturnType<typeof setTimeout>;
	let osdTimer: ReturnType<typeof setTimeout>;
	function tune(i: number) {
		const next = (i + channels.length) % channels.length;
		if (next === at) return;
		at = next;
		try {
			sessionStorage.setItem(LAST, String(next));
		} catch {
			// Private browsing: it just starts from channel 1 next time.
		}
		clearTimeout(snowTimer);
		clearTimeout(osdTimer);
		snowing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		snowTimer = setTimeout(() => (snowing = false), 190);
		osd = true;
		osdTimer = setTimeout(() => (osd = false), 2600);
	}
	$effect(() => {
		osdTimer = setTimeout(() => (osd = false), 4000);
		return () => {
			clearTimeout(snowTimer);
			clearTimeout(osdTimer);
		};
	});

	function onKeydown(e: KeyboardEvent) {
		if (search.open || e.ctrlKey || e.metaKey || e.altKey) return;
		if ((e.target as HTMLElement).closest?.('input, textarea, dialog')) return;
		if (e.key === 'ArrowDown' || e.key === 'PageDown') tune(at + 1);
		else if (e.key === 'ArrowUp' || e.key === 'PageUp') tune(at - 1);
		else if (/^\d$/.test(e.key)) tune(channels.findIndex((c) => c.no === Number(e.key)));
		else if (e.key === 'Enter' && !(e.target as HTMLElement).closest?.('a, button'))
			// eslint-disable-next-line svelte/no-navigation-without-resolve -- app path from the channel list
			void goto(ch.href);
		else return;
		e.preventDefault();
	}

	// One notch or one flick of a trackpad is one channel.
	let wheelAt = 0;
	function onWheel(e: WheelEvent) {
		if (e.ctrlKey || Math.abs(e.deltaY) < 8) return;
		const now = performance.now();
		if (now - wheelAt < 420) return;
		wheelAt = now;
		tune(at + Math.sign(e.deltaY));
	}

	let touchY = 0;
	let swiped = false;
	function onTouchEnd(e: TouchEvent) {
		const dy = e.changedTouches[0].clientY - touchY;
		swiped = Math.abs(dy) > 40;
		if (!swiped) return;
		tune(at + (dy < 0 ? 1 : -1));
		// Only the click this touch may still produce is ignored.
		setTimeout(() => (swiped = false), 400);
	}

	// The first press of a number tunes in; pressing the one that's on goes inside.
	function pick(e: MouseEvent, i: number) {
		if (e.metaKey || e.ctrlKey || e.shiftKey || i === at) return;
		e.preventDefault();
		tune(i);
	}
</script>

<svelte:window onkeydown={onKeydown} />

<div class="room">
	<!-- Extra ways to turn the channel; the remote is the accessible one. -->
	<div
		class="screen"
		role="presentation"
		onwheel={onWheel}
		ontouchstart={(e) => {
			touchY = e.touches[0].clientY;
			swiped = false;
		}}
		ontouchend={onTouchEnd}
	>
		<div class="tube">
			{#key ch.no}<Screen {home} {ch} {clock} />{/key}
			{#if ch.no !== 0}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- app path from the channel list -->
				<a
					href={ch.href}
					class="enter"
					aria-label="進入{ch.label}"
					onclick={(e) => swiped && e.preventDefault()}><span>進去看{ch.label}</span></a
				>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/if}
			<p class="bug" aria-hidden="true">Liam 台</p>
			<p class="osd" class:gone={!osd} aria-live="polite">
				<b>{ch.no}</b><span>{ch.label}<small>{ch.station}</small></span>
			</p>
			{#if snowing}<Snow />{/if}
		</div>
	</div>

	<nav class="remote" aria-label="遙控器：選頁面">
		<div class="top">
			<button
				type="button"
				class="power"
				aria-label={dark ? '開燈（淺色）' : '關燈（深色）'}
				onclick={() => theme.toggle()}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"
					><path d="M12 3v9M6.6 6.8a7.6 7.6 0 1 0 10.8 0" /></svg
				>{dark ? '開燈' : '關燈'}
			</button>
			<button type="button" onclick={() => (search.open = true)}>搜尋</button>
			{#if user}
				<a href={resolve('/notifications')}>通知</a>
			{:else}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- loginHref() builds an app path -->
				<a href={loginHref('/')}>登入</a>
			{/if}
		</div>
		<div class="pad">
			{#each channels as c, i (c.no)}
				<!-- eslint-disable svelte/no-navigation-without-resolve -- app path from the channel list -->
				<a
					href={c.href}
					class="num"
					class:on={i === at}
					class:zero={c.no === 0}
					aria-current={i === at ? 'true' : undefined}
					onclick={(e) => pick(e, i)}><b>{c.no}</b>{c.label}</a
				>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			{/each}
			<a href={resolve('/english')} class="num en" hreflang="en" lang="en">EN</a>
		</div>
		<div class="rock">
			<button type="button" aria-label="上一台" onclick={() => tune(at - 1)}>▲</button>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- app path from the channel list -->
			<a href={ch.href} class="ok">進去看</a>
			<button type="button" aria-label="下一台" onclick={() => tune(at + 1)}>▼</button>
		</div>
		<p class="hint">滾輪、↑↓ 或數字鍵也能轉台</p>
	</nav>
</div>

<style>
	.room {
		position: relative;
		height: 100svh;
		min-height: 24rem;
		overflow: hidden;
		background: #000;
	}
	.screen {
		position: absolute;
		inset: 0;
		container-type: size;
		touch-action: none;
	}
	.tube {
		--safe: 18.5rem;
		--ticker: clamp(2.2rem, 6cqh, 3.4rem);
		position: absolute;
		inset: 0;
		overflow: hidden;
		animation: on 0.55s cubic-bezier(0.2, 0.9, 0.2, 1);
	}
	/* A tube warming up: a line, then the picture. */
	@keyframes on {
		0% {
			transform: scale(0.3, 0.004);
			filter: brightness(6);
		}
		45% {
			transform: scale(1, 0.006);
			filter: brightness(4);
		}
	}
	:global(:root[data-theme='dark']) .tube {
		filter: brightness(0.72) saturate(1.05);
	}
	.enter {
		position: absolute;
		z-index: 6;
		inset: 0;
	}
	.enter span {
		position: absolute;
		bottom: calc(var(--ticker) + 1rem);
		left: 50%;
		padding: 0.6rem 1.4rem;
		translate: -50% 0;
		background: #111;
		color: #fff;
		font-size: 1.1rem;
		font-weight: 700;
		opacity: 0;
		transition: opacity 0.15s;
	}
	.enter:focus-visible {
		outline: 6px solid #ffe400;
		outline-offset: -10px;
	}
	.enter:focus-visible span {
		opacity: 1;
	}
	.bug {
		position: absolute;
		z-index: 5;
		top: 3.4cqh;
		left: 4cqw;
		padding: 0.1em 0.6em;
		background: #fff;
		color: #0a2fa8;
		font-size: clamp(0.95rem, 1.7cqw, 1.7rem);
		font-weight: 900;
	}
	.osd {
		position: absolute;
		z-index: 9;
		top: 2.4cqh;
		right: calc(var(--safe) + 2cqw);
		display: flex;
		align-items: center;
		gap: 0.25em;
		color: #3dff5c;
		font-family: 'DotGothic16', 'Noto Sans TC', monospace;
		font-size: clamp(2.6rem, 8cqw, 7rem);
		line-height: 1;
		text-shadow:
			2px 2px 0 #000,
			-1px -1px 0 #000,
			1px -1px 0 #000,
			-1px 1px 0 #000;
		transition: opacity 0.25s;
		pointer-events: none;
	}
	.osd b {
		font-weight: 400;
	}
	.osd span {
		font-size: 0.34em;
		line-height: 1.25;
	}
	.osd small {
		display: block;
		font-size: 0.7em;
	}
	.osd.gone {
		opacity: 0;
	}

	/* ── The remote ── */
	.remote {
		position: absolute;
		z-index: 10;
		top: 50%;
		right: 1.75rem;
		display: grid;
		gap: 0.7rem;
		width: 15.75rem;
		padding: 1.1rem 1rem 0.9rem;
		translate: 0 -50%;
		border-radius: 2.2rem 2.2rem 2.8rem 2.8rem;
		background: #23252d;
		box-shadow:
			inset 0 3px 0 #434754,
			inset 0 -8px 0 #111217,
			0 24px 40px rgb(0 0 0 / 0.45);
		color: #fff;
	}
	.remote :is(a, button) {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 2.75rem;
		border-radius: 0.8rem;
		background: #3b3f4c;
		box-shadow: 0 3px 0 #0d0e12;
		color: #fff;
		font-weight: 700;
		line-height: 1.1;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	.remote :is(a, button):hover {
		background: #4b5060;
	}
	.remote :is(a, button):active {
		transform: translateY(3px);
		box-shadow: none;
	}
	.remote :is(a, button):focus-visible {
		outline: 3px solid #ffe400;
		outline-offset: 2px;
	}
	.top {
		display: grid;
		grid-template-columns: 1.3fr 1fr 1fr;
		gap: 0.45rem;
	}
	.top .power {
		gap: 0.3rem;
		background: #e60023;
	}
	.top .power:hover {
		background: #ff1f3f;
	}
	.power svg {
		width: 1.1rem;
		height: 1.1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.pad {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.5rem 0.45rem;
	}
	.remote .num {
		flex-direction: column;
		gap: 0.1rem;
		min-height: 3.6rem;
		font-size: 0.95rem;
	}
	.num b {
		font-size: 1.35rem;
		font-weight: 900;
	}
	.remote .num.on {
		background: #fff;
		color: #111;
	}
	.num.zero {
		grid-column: 1 / span 2;
	}
	.rock {
		display: grid;
		grid-template-columns: 1fr 1.7fr 1fr;
		gap: 0.45rem;
	}
	.rock > * {
		min-height: 3.2rem;
	}
	.remote .ok {
		background: #ffe400;
		color: #111;
		font-size: 1.05rem;
		font-weight: 900;
	}
	.remote .ok:hover {
		background: #fff06b;
	}
	.hint {
		color: #b9bdca;
		font-size: 0.8rem;
		text-align: center;
	}

	/* Short windows, a phone on its side */
	@media (min-width: 700px) and (max-height: 640px) {
		.remote {
			gap: 0.4rem;
			padding: 0.7rem 0.8rem;
			border-radius: 1.4rem;
		}
		.remote .num {
			flex-direction: row;
			gap: 0.35rem;
			min-height: 2.75rem;
		}
		.num b {
			font-size: 1.05rem;
		}
		.rock > * {
			min-height: 2.75rem;
		}
		.hint {
			display: none;
		}
	}

	/* A phone held upright: the set on top, the remote in your hand. */
	@media (max-width: 699px) {
		.room {
			display: grid;
			grid-template-rows: minmax(11rem, 1fr) auto;
			height: 100svh;
			min-height: 35rem;
			background: #23252d;
		}
		.screen {
			position: relative;
		}
		.tube {
			--safe: 0rem;
			--ticker: 2.1rem;
		}
		.remote {
			position: static;
			width: 100%;
			padding: 0.9rem max(1rem, env(safe-area-inset-left)) max(1rem, env(safe-area-inset-bottom));
			translate: none;
			border-radius: 0;
			box-shadow: inset 0 3px 0 #434754;
		}
		.remote .num {
			min-height: clamp(2.75rem, 7.4svh, 4rem);
			font-size: 1rem;
		}
		.hint {
			display: none;
		}
	}
	@media (max-width: 699px) and (max-height: 700px) {
		.remote .num {
			flex-direction: row;
			gap: 0.4rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tube {
			animation: none;
		}
	}
</style>
