<!--
	What's on: one full screen per channel, each dressed as the kind of Taiwanese
	cable channel its page would be. Everything shown is the site's real content.
	Sizes are in container units, so the same picture works on a whole desktop
	screen and on the small set above the phone's remote.
-->
<script lang="ts">
	import portrait from '$lib/assets/logo-mark.jpg';
	import type { HomeData } from '$lib/home';
	import { channels, type Channel } from './channels';

	let { home, ch, clock }: { home: HomeData; ch: Channel; clock: string } = $props();

	const day = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;
	const lead = $derived(home.latest[0]);
	const show = $derived(home.shows[0]);

	// Shopping and unboxing go round their stock.
	let turn = $state(0);
	$effect(() => {
		void ch.no;
		turn = 0;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const t = setInterval(() => turn++, 3600);
		return () => clearInterval(t);
	});
	const project = $derived(home.projects[turn % Math.max(1, home.projects.length)]);
	const gear = $derived(home.gear[turn % Math.max(1, home.gear.length)]);
</script>

<div class="pic p{ch.no}">
	{#if ch.no === 1}
		<img class="guest" src={portrait} alt="" />
		<div class="intro block">
			<h1>嗨，<br />我是 Liam</h1>
		</div>
		<div class="super">
			<span class="tag">本台台長</span>
			<p class="slab">李俊逸</p>
			<p class="under">微星科技前端工程師，下班寫 blog 跟追劇</p>
		</div>
	{:else if ch.no === 2}
		<div class="desk">
			<span class="tag">最新</span>
			<p class="head">{lead?.title ?? '目前沒有新聞'}</p>
		</div>
		<aside class="news">
			<p class="news-h">其他文章</p>
			{#each home.latest.slice(1, 6) as e (e.href)}
				<p><b>{day(e.date)}</b>{e.title}</p>
			{/each}
		</aside>
		<div class="clock">{clock}</div>
		{#if lead}
			<div class="super">
				<p class="slab">{lead.kindLabel}</p>
				<p class="under">{lead.excerpt}</p>
			</div>
		{/if}
	{:else if ch.no === 3}
		{#if project}
			{#key project.href}
				<div class="goods block">
					<span class="tag">品號 {String((turn % home.projects.length) + 1).padStart(2, '0')}</span>
					<p class="item">{project.name}</p>
					{#if project.description}<p class="spec">{project.description}</p>{/if}
				</div>
			{/key}
		{/if}
		<div class="burst"><p>NT$<b>0</b><small>開放原始碼</small></p></div>
		<div class="super">
			<p class="slab">免運免費，原始碼直接帶走</p>
			<p class="under">全部 {home.counts.projects} 件，都在 GitHub 上</p>
		</div>
	{:else if ch.no === 4}
		{#if show}
			{#if show.poster}<img class="poster" src={show.poster} alt="" />{/if}
			<p class="drama">{show.title}</p>
			<div class="onair"><span class="tag">{show.watching ? '正在看' : '剛看完'}</span></div>
			<div class="reel">
				{#each home.shows.slice(1, 6) as s (s.href)}
					{#if s.poster}<img src={s.poster} alt="" />{/if}
				{/each}
			</div>
		{:else}
			<p class="drama">目前沒在追</p>
		{/if}
	{:else if ch.no === 5}
		<svg class="map" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
			<g>
				{#each [0, 1, 2, 3, 4, 5, 6] as i (i)}
					<path
						d="M{-60 + i * 26} {520 - i * 8}C{120 + i * 30} {330 - i * 22} {180 + i * 34} {110 -
							i * 14} {430 + i * 26} {150 - i * 26}S{760 + i * 12} {90 - i * 20} 900 {40 - i * 26}"
					/>
				{/each}
			</g>
			<circle cx="535" cy="215" r="88" />
		</svg>
		<div class="mood block">
			<span class="tag">{home.mood ? `${day(home.mood.date)} 發布` : '今日'}</span>
			<p class="item">{home.mood?.title ?? '今天天氣普通，沒寫心情'}</p>
			{#if home.mood}<p class="spec">{home.mood.excerpt}</p>{/if}
		</div>
		<div class="super"><p class="slab">Liam 心情預報</p></div>
	{:else if ch.no === 6}
		<div class="dial" aria-hidden="true"><i></i></div>
		<div class="bars" aria-hidden="true">
			{#each Array.from({ length: 28 }, (_, i) => i) as i (i)}<i
					style="--h: {(((i * 37) % 17) + 4) / 21}; --d: {(i * 53) % 9}"
				></i>{/each}
		</div>
		<div class="night block">
			<p class="item">{home.thought?.body ?? '主持人還沒開麥'}</p>
			<p class="spec">
				{home.thought ? `${day(home.thought.date)} 隨手記` : '有想到什麼就會寫在這裡'}
			</p>
		</div>
	{:else if ch.no === 7}
		<svg class="phone" viewBox="0 0 200 200" aria-hidden="true"
			><path
				d="M52 18c-20 6-32 22-30 48 4 58 54 110 112 114 26 2 42-10 48-30 2-7-1-12-7-15l-32-17c-6-3-11-2-15 3l-9 12c-3 4-8 5-13 2-20-10-34-25-43-44-2-5-1-9 3-12l12-9c5-4 6-9 3-15L66 25c-3-6-8-9-14-7Z"
			/></svg
		>
		<div class="call block">
			<h2>換你說</h2>
			<p class="spec">什麼都可以留，打招呼也行。</p>
		</div>
		<div class="super">
			<p class="slab">留言專線開放中</p>
			<p class="under">登入就能留言，我看到會回</p>
		</div>
	{:else if ch.no === 8}
		{#if gear}
			{#key gear.name}
				<div class="stand"><img src={gear.photo} alt="" /></div>
				<div class="unbox block">
					<p class="item">{gear.name}</p>
					<p class="spec">{gear.spec}</p>
				</div>
			{/key}
		{/if}
		<div class="super"><p class="slab">自己買的，沒有業配</p></div>
	{:else if ch.no === 9}
		<div class="rings" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
		<div class="allies block">
			<h2>跟這些站<br />聯播中</h2>
			<ul>
				{#each home.friends.slice(0, 6) as f (f.url)}<li>{f.name}</li>{:else}<li>
						第一個位子留給你
					</li>{/each}
			</ul>
		</div>
		<div class="super"><p class="slab">歡迎申請交換友鏈</p></div>
	{:else}
		<div class="guide">
			<h2>節目表</h2>
			<ul>
				{#each channels.slice(0, 9) as c (c.no)}
					<!-- eslint-disable svelte/no-navigation-without-resolve -- app path from the channel list -->
					<li>
						<a href={c.href}><b>{c.no}</b><span>{c.label}</span><small>{c.station}</small></a>
					</li>
				{/each}
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</ul>
		</div>
	{/if}

	{#if ch.no !== 0 && home.latest.length}
		<div class="ticker" aria-hidden="true">
			<div class="run">
				{#each [0, 1] as copy (copy)}
					{#each home.latest as e (e.href)}<span><b>{e.kindLabel}</b>{e.title}</span>{/each}
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.pic {
		--red: #e60023;
		--yellow: #ffe400;
		--blue: #0a2fa8;
		/* One step of type: big on a big screen, still legible on the small set. */
		--s: clamp(0.8rem, 1.55cqw + 0.35cqh, 1.9rem);
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: var(--blue);
		color: #fff;
		font-size: var(--s);
	}
	h1,
	h2,
	.item {
		font-weight: 900;
		line-height: 1.12;
		letter-spacing: -0.02em;
	}
	.block {
		position: absolute;
		z-index: 2;
		top: 13cqh;
		left: 4cqw;
		width: calc(100cqw - 8cqw - var(--safe));
	}

	/* ── Name super: slides in from the left on every channel ── */
	.super {
		position: absolute;
		z-index: 4;
		bottom: calc(var(--ticker) + 4cqh);
		left: 0;
		max-width: calc(100cqw - var(--safe) - 2cqw);
	}
	.tag {
		display: inline-block;
		padding: 0.15em 0.9em;
		background: var(--yellow);
		color: #111;
		font-size: 0.95em;
		font-weight: 900;
		clip-path: polygon(0.5em 0, 100% 0, calc(100% - 0.5em) 100%, 0 100%);
	}
	.super .tag {
		margin-left: 4cqw;
	}
	.slab {
		width: fit-content;
		max-width: 100%;
		padding: 0.12em 1.1em 0.16em 4cqw;
		background: var(--red);
		font-size: 2.1em;
		font-weight: 900;
		line-height: 1.3;
		clip-path: polygon(0 0, 100% 0, calc(100% - 0.7em) 100%, 0 100%);
	}
	.under {
		display: -webkit-box;
		width: fit-content;
		max-width: 100%;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		padding: 0.45em 2em 0 4cqw;
		border-bottom: 0.5em solid #fff;
		background: #fff;
		color: #111;
		font-size: 1.05em;
		font-weight: 700;
		line-height: 1.45;
	}
	.super > * {
		animation: slide 0.45s 0.18s cubic-bezier(0.1, 0.9, 0.2, 1) backwards;
	}
	.super > :nth-child(2) {
		animation-delay: 0.26s;
	}
	.super > :nth-child(3) {
		animation-delay: 0.38s;
	}
	@keyframes slide {
		from {
			transform: translateX(-105%);
		}
	}

	/* ── Ticker ── */
	.ticker {
		position: absolute;
		z-index: 5;
		inset: auto 0 0;
		height: var(--ticker);
		overflow: hidden;
		background: var(--yellow);
		color: #111;
	}
	.run {
		display: flex;
		width: max-content;
		height: 100%;
		align-items: center;
		animation: run 60s linear infinite;
	}
	.run span {
		padding-right: 3.5em;
		font-size: clamp(0.9rem, 1em, 1.3rem);
		font-weight: 700;
		white-space: nowrap;
	}
	.run b {
		margin-right: 0.7em;
		padding: 0.1em 0.5em;
		background: var(--red);
		color: #fff;
	}
	@keyframes run {
		to {
			transform: translateX(-50%);
		}
	}

	/* 1 人物專訪 */
	.p1 .guest {
		position: absolute;
		top: 0;
		right: 0;
		width: 62cqw;
		height: 100%;
		object-fit: cover;
		object-position: 60% 40%;
		clip-path: polygon(24% 0, 100% 0, 100% 100%, 0 100%);
	}
	.p1::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--yellow);
		clip-path: polygon(
			calc(38cqw + 14.9cqw) 0,
			calc(38cqw + 16.4cqw) 0,
			calc(38cqw + 1.5cqw) 100%,
			38cqw 100%
		);
	}
	.p1 h1 {
		font-size: clamp(2.7rem, 9.2cqw, 10rem);
		text-shadow: 0.05em 0.05em 0 #061a63;
	}

	/* 2 技術新聞台: too much at once, as it should be */
	.p2 {
		background: #123fd0;
	}
	.desk {
		position: absolute;
		inset: 0 calc(var(--safe) + 27cqw) 0 0;
		padding: 13cqh 3cqw 0 4cqw;
		background: var(--blue);
		clip-path: polygon(0 0, 100% 0, calc(100% - 5cqw) 100%, 0 100%);
	}
	.head {
		display: -webkit-box;
		margin-top: 0.3em;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 4;
		line-clamp: 4;
		color: var(--yellow);
		font-size: clamp(1.5rem, 5.1cqw, 5.8rem);
		font-weight: 900;
		line-height: 1.2;
		-webkit-text-stroke: 0.14em #b3001b;
		paint-order: stroke fill;
		padding-left: 0.06em;
	}
	.news {
		position: absolute;
		top: 18cqh;
		right: calc(var(--safe) + 1.5cqw);
		width: 25cqw;
	}
	.news p {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		margin-bottom: 0.45em;
		padding: 0.35em 0.6em 0;
		border-bottom: 0.35em solid #fff;
		background: #fff;
		color: #111;
		font-size: 0.86em;
		font-weight: 700;
		line-height: 1.4;
	}
	.news b {
		margin-right: 0.5em;
		color: var(--red);
	}
	.news .news-h {
		border-color: var(--red);
		background: var(--red);
		color: #fff;
		font-size: 1.05em;
		font-weight: 900;
	}
	.clock {
		position: absolute;
		z-index: 5;
		right: calc(var(--safe) + 1.5cqw);
		bottom: calc(var(--ticker) + 4cqh);
		padding: 0.05em 0.4em;
		background: #111;
		color: #fff;
		font-size: 2em;
		font-weight: 900;
		font-variant-numeric: tabular-nums;
	}
	.p2 .super {
		max-width: calc(100cqw - var(--safe) - 16cqw);
	}

	/* 3 購物台 */
	.p3 {
		background: #ff2b8a;
	}
	.p3::before {
		content: '';
		position: absolute;
		inset: 0;
		background: #ffb8d9;
		clip-path: polygon(0 58%, 100% 30%, 100% 100%, 0 100%);
	}
	.goods .item {
		margin-top: 0.12em;
		overflow-wrap: anywhere;
		font-size: clamp(2.4rem, 9.5cqw, 10rem);
		text-shadow: 0.045em 0.045em 0 #8a0045;
	}
	.goods .spec {
		width: fit-content;
		margin-top: 0.6em;
		padding: 0.2em 0.8em;
		background: #fff;
		color: #111;
		font-size: 1.3em;
		font-weight: 700;
	}
	.burst {
		position: absolute;
		z-index: 3;
		right: calc(var(--safe) + 3cqw);
		bottom: calc(var(--ticker) + 6cqh);
		display: grid;
		place-items: center;
		width: clamp(7.5rem, 25cqmin + 4cqw, 21rem);
		aspect-ratio: 1;
		background: var(--yellow);
		color: var(--red);
		text-align: center;
		clip-path: polygon(
			50% 0,
			59% 14%,
			73% 5%,
			76% 21%,
			93% 20%,
			88% 36%,
			100% 46%,
			88% 57%,
			96% 73%,
			80% 76%,
			79% 93%,
			64% 86%,
			53% 100%,
			42% 87%,
			28% 96%,
			24% 80%,
			7% 81%,
			13% 65%,
			0 55%,
			12% 43%,
			3% 28%,
			20% 24%,
			22% 8%,
			37% 14%
		);
		animation: wobble 1.6s ease-in-out infinite alternate;
	}
	@keyframes wobble {
		from {
			rotate: -7deg;
		}
		to {
			rotate: 5deg;
			scale: 1.05;
		}
	}
	.burst p {
		font-size: 1.3em;
		font-weight: 900;
		line-height: 1;
	}
	.burst b {
		font-size: 2.9em;
	}
	.burst small {
		display: block;
		margin-top: 0.3em;
		color: #111;
		font-size: 0.75em;
	}

	/* 4 戲劇台 */
	.p4 {
		background: #1a0509;
	}
	.poster {
		position: absolute;
		top: 0;
		right: var(--safe);
		width: 46cqw;
		height: 100%;
		object-fit: cover;
		object-position: 50% 25%;
		animation: drift 14s ease-out both;
	}
	@keyframes drift {
		from {
			scale: 1.12;
		}
	}
	.drama {
		position: absolute;
		z-index: 2;
		top: 11cqh;
		left: 7cqw;
		max-height: 58cqh;
		color: #fff;
		font-family: 'Noto Serif TC', 'PMingLiU', serif;
		font-size: clamp(2.6rem, min(9.5cqw, 13cqh), 9rem);
		font-weight: 900;
		line-height: 1.15;
		writing-mode: vertical-rl;
		letter-spacing: 0.04em;
	}
	.onair {
		position: absolute;
		z-index: 2;
		top: 12cqh;
		left: 3cqw;
		writing-mode: vertical-rl;
	}
	.onair .tag {
		padding: 0.7em 0.3em;
		background: var(--red);
		color: #fff;
		clip-path: none;
	}
	.reel {
		position: absolute;
		z-index: 2;
		bottom: calc(var(--ticker) + 3cqh);
		left: 4cqw;
		display: flex;
		gap: 0.8cqw;
	}
	.reel img {
		width: clamp(2.6rem, 6.4cqw, 7rem);
		aspect-ratio: 2 / 3;
		object-fit: cover;
	}

	/* 5 氣象台 */
	.p5 {
		background: #1f9bff;
	}
	.map {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.map path {
		fill: none;
		stroke: #fff;
		stroke-width: 3;
		opacity: 0.45;
	}
	.map g {
		animation: breeze 9s ease-in-out infinite alternate;
	}
	@keyframes breeze {
		to {
			transform: translate(26px, 12px);
		}
	}
	.map circle {
		fill: var(--yellow);
	}
	.mood .item {
		max-width: 11em;
		margin-top: 0.2em;
		font-size: clamp(1.8rem, 5.6cqw, 6.2rem);
		text-shadow: 0.05em 0.05em 0 #0b4a86;
	}
	.mood .spec {
		display: -webkit-box;
		max-width: 30em;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		margin-top: 0.8em;
		padding: 0.5em 0.9em 0;
		border-bottom: 0.5em solid #fff;
		background: #fff;
		color: #111;
		font-weight: 500;
		line-height: 1.6;
	}

	/* 6 深夜廣播 */
	.p6 {
		background: #150f4a;
	}
	.dial {
		position: absolute;
		inset: 14cqh 0 auto;
		height: 13cqh;
		background: repeating-linear-gradient(90deg, #ff9a3c 0 2px, transparent 2px 2.2cqw);
		mask: linear-gradient(#000 50%, transparent 50%);
		border-top: 3px solid #ff9a3c;
	}
	.dial i {
		position: absolute;
		top: 0;
		left: 38%;
		width: 0.5cqw;
		height: 100%;
		background: var(--red);
		animation: tune 2.2s cubic-bezier(0.3, 1.4, 0.5, 1) backwards;
	}
	@keyframes tune {
		from {
			left: 4%;
		}
	}
	.night {
		top: 33cqh;
	}
	.night .item {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		padding-bottom: 0.1em;
		color: #ffd9b0;
		font-size: clamp(1.8rem, 6.4cqw, 7rem);
	}
	.night .spec {
		margin-top: 0.8em;
		color: #c9c2ff;
		font-size: 1.25em;
	}
	.bars {
		position: absolute;
		inset: auto 4cqw calc(var(--ticker) + 3cqh);
		display: flex;
		align-items: flex-end;
		gap: 0.8cqw;
		height: 22cqh;
		margin-right: var(--safe);
	}
	.bars i {
		flex: 1;
		height: 100%;
		background: #ff9a3c;
		transform: scaleY(var(--h));
		transform-origin: bottom;
		animation: beat 0.9s calc(var(--d) * -0.13s) ease-in-out infinite alternate;
	}
	@keyframes beat {
		to {
			transform: scaleY(calc(1.05 - var(--h)));
		}
	}

	/* 7 叩應 */
	.p7 {
		background: #ff7a00;
	}
	.p7::before {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--yellow);
		clip-path: polygon(56% 0, 100% 0, 100% 100%, 40% 100%);
	}
	.phone {
		position: absolute;
		top: 10cqh;
		right: calc(var(--safe) + 4cqw);
		height: 66cqh;
		max-width: 48cqw;
		fill: var(--red);
		animation: ring 1.5s ease-in-out infinite;
	}
	@keyframes ring {
		0%,
		45%,
		100% {
			rotate: 0deg;
		}
		5%,
		15%,
		25%,
		35% {
			rotate: -6deg;
		}
		10%,
		20%,
		30%,
		40% {
			rotate: 6deg;
		}
	}
	.call h2 {
		color: #111;
		font-size: clamp(3.4rem, 13cqw, 14rem);
	}
	.call .spec {
		width: fit-content;
		margin-top: 0.6em;
		padding: 0.2em 0.7em;
		background: #111;
		font-size: 1.35em;
		font-weight: 700;
	}

	/* 8 開箱台 */
	.p8 {
		background: #00b894;
	}
	.stand {
		position: absolute;
		right: calc(var(--safe) + 3cqw);
		bottom: calc(var(--ticker) + 7cqh);
		width: 46cqw;
		height: 68cqh;
	}
	.stand::before {
		content: '';
		position: absolute;
		inset: auto 4% 0;
		height: 24%;
		border-radius: 50%;
		background: var(--yellow);
		box-shadow: 0 1.6cqh 0 #c9a800;
	}
	.stand img {
		position: absolute;
		inset: 0 6% 12%;
		width: 88%;
		height: 88%;
		object-fit: contain;
		filter: drop-shadow(0 1.4cqh 0.6cqh rgb(0 0 0 / 0.35));
		animation: land 0.55s cubic-bezier(0.3, 1.5, 0.5, 1);
	}
	@keyframes land {
		from {
			transform: translateY(-60cqh) rotate(-14deg);
		}
	}
	.unbox .item {
		max-width: 7em;
		color: #111;
		font-size: clamp(1.8rem, 5.6cqw, 6rem);
	}
	.unbox .spec {
		width: fit-content;
		max-width: 22em;
		margin-top: 0.7em;
		padding: 0.25em 0.8em;
		background: #111;
		font-size: 1.1em;
		font-weight: 700;
	}

	/* 9 聯播網 */
	.p9 {
		background: var(--red);
	}
	.p9 .slab {
		background: #111;
	}
	.rings {
		position: absolute;
		top: 50%;
		right: calc(var(--safe) + 18cqw);
	}
	.rings i {
		position: absolute;
		width: 90cqw;
		aspect-ratio: 1;
		translate: -50% -50%;
		border: 1.4cqw solid var(--yellow);
		border-radius: 50%;
		animation: wave 4.8s linear infinite;
	}
	.rings i:nth-child(2) {
		animation-delay: -1.2s;
	}
	.rings i:nth-child(3) {
		animation-delay: -2.4s;
	}
	.rings i:nth-child(4) {
		animation-delay: -3.6s;
	}
	@keyframes wave {
		from {
			transform: scale(0.02);
		}
		to {
			transform: scale(1);
			opacity: 0;
		}
	}
	.allies h2 {
		font-size: clamp(2.2rem, 8cqw, 8.5rem);
	}
	.allies ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5em;
		margin-top: 1em;
	}
	.allies li {
		padding: 0.15em 0.8em;
		background: #fff;
		color: #111;
		font-size: 1.4em;
		font-weight: 700;
	}

	/* 0 節目表 */
	.guide {
		position: absolute;
		inset: 11cqh calc(var(--safe) + 4cqw) 4cqh 4cqw;
		display: grid;
		grid-template-rows: auto 1fr;
		gap: 2cqh;
	}
	.guide h2 {
		color: var(--yellow);
		font-size: clamp(1.7rem, 5cqw, 5rem);
	}
	.guide ul {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		grid-auto-rows: 1fr;
		gap: 0.35em;
		min-height: 0;
	}
	.guide a {
		position: relative;
		z-index: 6;
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		column-gap: 0.7em;
		height: 100%;
		padding: 0.2em 0.8em;
		background: #fff;
		color: #111;
	}
	.guide a:hover {
		background: var(--yellow);
	}
	.guide b {
		grid-row: span 2;
		color: var(--red);
		font-size: 2.6em;
		font-weight: 900;
		line-height: 1;
	}
	.guide span {
		align-self: end;
		font-size: 1.4em;
		font-weight: 900;
		line-height: 1.2;
	}
	.guide small {
		align-self: start;
		color: #444;
		font-size: 0.9em;
		white-space: nowrap;
	}

	/* The small set above the phone's remote */
	@container (max-width: 640px) {
		.news {
			display: none;
		}
		.desk {
			inset: 0;
			clip-path: none;
		}
		.head {
			font-size: clamp(1.3rem, 7.4cqw, 3rem);
			-webkit-line-clamp: 3;
			line-clamp: 3;
		}
		.p2 .under,
		.mood .spec {
			-webkit-line-clamp: 1;
			line-clamp: 1;
		}
		.slab {
			font-size: 1.6em;
		}
		.guide small {
			display: none;
		}
		.guide b {
			grid-row: auto;
			font-size: 1.6em;
		}
		.guide span {
			align-self: center;
		}
		.p5 .super,
		.reel {
			display: none;
		}
		.drama {
			max-height: 74cqh;
			font-size: clamp(2rem, 12cqh, 4rem);
		}
	}
	/* Barely any height: the headline alone, no supers over it */
	@container (max-width: 640px) and (max-height: 260px) {
		.super,
		.clock {
			display: none;
		}
		.block {
			top: 21cqh;
		}
		.desk {
			padding-top: 21cqh;
		}
	}
	@container (min-width: 641px) and (max-height: 460px) {
		.burst {
			top: 15cqh;
			bottom: auto;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pic *,
		.pic {
			animation: none !important;
		}
	}
</style>
