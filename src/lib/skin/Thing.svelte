<!-- One object, drawn at 1em = 16px of its full size so the heap can scale. -->
<script lang="ts">
	import portrait from '$lib/assets/logo-mark.jpg';
	import type { HomeData } from '$lib/home';
	import type { Thing } from './things';

	let { thing, home }: { thing: Thing; home: HomeData } = $props();
	const day = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;
	const show = $derived(home.shows[0]);
	const phone = $derived(home.gear.find((g) => /iphone/i.test(g.name)) ?? home.gear[0]);
</script>

{#if thing.id === 'badge'}
	<span class="badge">
		<i class="slot"></i>
		<img src={portrait} alt="" draggable="false" />
		<b class="name">{thing.label}</b>
		<span class="sub">李俊逸 Liam<br />前端工程師</span>
	</span>
{:else if thing.id === 'receipt'}
	<span class="receipt">
		<b class="name">{thing.label}</b>
		<span class="cols"><i>品名</i><i>日期</i></span>
		{#each home.latest.slice(0, 5) as e (e.href)}
			<span class="row"><i>{e.title}</i><i>{day(e.date)}</i></span>
		{/each}
		<span class="total"><i>合計</i><i>{home.counts.posts} 篇</i></span>
		<span class="barcode"></span>
	</span>
{:else if thing.id === 'ticket'}
	<span class="ticket">
		{#if show?.poster}<img src={show.poster} alt="" draggable="false" />{/if}
		<span class="t-main">
			<b class="name">{thing.label}</b>
			<span class="sub">{show ? `${show.watching ? '正在看' : '最近看完'}` : '還沒入場'}</span>
			{#if show}<span class="film">{show.title}</span>{/if}
		</span>
		<span class="stub">副券</span>
	</span>
{:else if thing.id === 'keys'}
	<span class="keys">
		<svg viewBox="0 0 236 250" aria-hidden="true">
			<g transform="rotate(24 92 62)">
				<path
					class="brass"
					d="M92 92a30 30 0 1 1 20 0v92l-9 10-11-9 7-8-7-8 8-9-8-9Zm10-52a8 8 0 1 0 .1 0Z"
				/>
			</g>
			<g transform="rotate(-6 92 62)">
				<path
					class="steel"
					d="M90 96c-22-4-32-20-28-38 4-16 22-24 38-20 18 4 28 20 24 36-3 12-10 19-20 22v100l-8 8-8-8v-10h-9v-10h9v-12h-9v-12h9Zm4-46a8 8 0 1 0 .1 0Z"
				/>
			</g>
			<circle class="ring" cx="96" cy="50" r="40" />
		</svg>
		<span class="fob"><b class="name">{thing.label}</b><span>{home.counts.projects} 個</span></span>
	</span>
{:else if thing.id === 'candy'}
	<span class="candy">
		<i class="twist"></i>
		<span class="sweet"><b class="name">{thing.label}</b></span>
		<i class="twist r"></i>
	</span>
{:else if thing.id === 'notebook'}
	<span class="notebook">
		<span class="plate"><b class="name">{thing.label}</b><i></i><i></i></span>
	</span>
{:else if thing.id === 'note'}
	<span class="note"><b class="name">{thing.label}</b><span>寫給我吧</span></span>
{:else if thing.id === 'phone'}
	<span class="phone">
		{#if phone}<img src={phone.photo} alt="" draggable="false" />{/if}
		<b class="name">{thing.label}</b>
	</span>
{:else}
	<span class="card">
		<b class="name">{thing.label}</b>
		<span>{home.friends[0]?.name ?? '第一張留給你'}</span>
		{#if home.friends[0]}<small
				>{home.friends[0].url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</small
			>{/if}
	</span>
{/if}

<style>
	span,
	i {
		display: block;
		font-style: normal;
	}
	.badge,
	.receipt,
	.ticket,
	.keys,
	.candy,
	.notebook,
	.note,
	.phone,
	.card {
		position: relative;
		width: 100%;
		height: 100%;
		color: #1b1f2a;
		line-height: 1.3;
	}
	.name {
		display: block;
		font-size: max(1.75em, 17px);
		font-weight: 800;
		line-height: 1.15;
		white-space: nowrap;
	}

	.badge {
		padding: 1.9em 0.9em 0.9em;
		border-radius: 0.9em;
		background: #fff;
		box-shadow:
			inset 0 0 0 0.28em #dce5ef,
			inset 0 -4.9em 0 #f39a2e;
		text-align: center;
	}
	.slot {
		position: absolute;
		top: 0.65em;
		left: 50%;
		width: 3em;
		height: 0.7em;
		margin-left: -1.5em;
		border-radius: 1em;
		background: #24406b;
	}
	.badge img {
		width: 100%;
		height: 10.4em;
		object-fit: cover;
		border-radius: 0.4em;
	}
	.badge .name {
		margin-top: 0.3em;
	}
	.badge .sub {
		position: absolute;
		inset: auto 0 0.9em;
		font-size: 1.05em;
		font-weight: 700;
	}

	.receipt {
		padding: 1.9em 1em 0;
		background: #fdfdfb;
		font-size: 1em;
		clip-path: polygon(
			0 0,
			100% 0,
			100% 97.5%,
			95% 100%,
			90% 97.5%,
			85% 100%,
			80% 97.5%,
			75% 100%,
			70% 97.5%,
			65% 100%,
			60% 97.5%,
			55% 100%,
			50% 97.5%,
			45% 100%,
			40% 97.5%,
			35% 100%,
			30% 97.5%,
			25% 100%,
			20% 97.5%,
			15% 100%,
			10% 97.5%,
			5% 100%,
			0 97.5%
		);
	}
	.receipt .name {
		text-align: center;
		letter-spacing: 0.3em;
		text-indent: 0.3em;
	}
	.cols,
	.row,
	.total {
		display: flex;
		justify-content: space-between;
		gap: 0.6em;
	}
	.cols {
		margin-top: 0.7em;
		padding-bottom: 0.25em;
		border-bottom: 1px dashed #555;
		color: #555;
	}
	.row {
		margin-top: 0.45em;
	}
	.row i:first-child {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.row i:last-child {
		flex: none;
	}
	.total {
		margin-top: 0.6em;
		padding-top: 0.35em;
		border-top: 1px dashed #555;
		font-size: 1.25em;
		font-weight: 800;
	}
	.barcode {
		height: 2.3em;
		margin-top: 0.7em;
		background: repeating-linear-gradient(
			90deg,
			#1b1f2a 0 2px,
			transparent 2px 5px,
			#1b1f2a 5px 6px,
			transparent 6px 8px,
			#1b1f2a 8px 11px,
			transparent 11px 13px
		);
	}

	.ticket {
		display: flex;
		background: #e4442f;
		color: #fff;
		mask:
			radial-gradient(circle 0.7em at 78% 0, transparent 97%, #000) top / 100% 51% no-repeat,
			radial-gradient(circle 0.7em at 78% 100%, transparent 97%, #000) bottom / 100% 51% no-repeat;
	}
	.ticket img {
		width: 7em;
		height: 100%;
		object-fit: cover;
	}
	.t-main {
		flex: 1;
		min-width: 0;
		padding: 1.1em 0.4em 0 1em;
	}
	.t-main .sub {
		margin-top: 0.7em;
		font-size: 1.05em;
	}
	.film {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		font-size: 1.35em;
		font-weight: 800;
	}
	.stub {
		width: 22%;
		padding: 1.2em 0;
		border-left: 0.16em dashed #fff;
		font-size: 1.1em;
		font-weight: 700;
		letter-spacing: 0.4em;
		line-height: 4em;
		writing-mode: vertical-rl;
	}

	.keys svg {
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.brass {
		fill: #d9a531;
		stroke: #8f6712;
		stroke-width: 3;
	}
	.steel {
		fill: #c9d0da;
		stroke: #79828f;
		stroke-width: 3;
	}
	.brass,
	.steel {
		fill-rule: evenodd;
	}
	.ring {
		fill: none;
		stroke: #aeb6c2;
		stroke-width: 7;
	}
	.fob {
		position: absolute;
		top: 4.4em;
		right: 0.2em;
		width: 7em;
		padding: 1.6em 0.3em 0.9em;
		border-radius: 1.2em;
		background: url('/skin/leather.webp');
		color: #fff;
		text-align: center;
		outline: 0.12em dashed #f3c089;
		outline-offset: -0.45em;
		rotate: 7deg;
	}
	.fob span {
		font-size: 1.05em;
		font-weight: 700;
	}

	.candy {
		display: grid;
		grid-template-columns: 1fr 2.4fr 1fr;
		align-items: center;
	}
	.sweet {
		display: grid;
		place-items: center;
		height: 100%;
		border-radius: 45%;
		background: repeating-linear-gradient(105deg, #ff5f8f 0 0.9em, #fff 0.9em 1.5em);
	}
	.sweet .name {
		padding: 0.12em 0.5em;
		border-radius: 1em;
		background: #fff;
		color: #b81650;
	}
	.twist {
		height: 78%;
		background: repeating-linear-gradient(90deg, #ff5f8f 0 0.5em, #ffc3d5 0.5em 0.9em);
		clip-path: polygon(0 0, 100% 38%, 100% 62%, 0 100%, 18% 75%, 6% 50%, 18% 25%);
	}
	.r {
		scale: -1 1;
	}

	.notebook {
		border-radius: 0.3em 0.9em 0.9em 0.3em;
		background: #17855a;
		box-shadow:
			inset 1.3em 0 0 #0e6343,
			inset -0.25em -0.25em 0 #0e6343;
		padding: 2.6em 1.1em 0 2.3em;
	}
	.plate {
		padding: 0.7em 0.4em 1em;
		border-radius: 0.3em;
		background: #fff;
		text-align: center;
	}
	.plate i {
		height: 1px;
		margin: 0.75em 0.5em 0;
		background: #8fa3b8;
	}

	.note {
		padding: 2.4em 1.2em 0;
		background: #ffe066;
		background-image:
			linear-gradient(90deg, transparent 49.6%, #e9c437 49.6% 50.2%, transparent 50.2%),
			linear-gradient(transparent 49.6%, #e9c437 49.6% 50.2%, transparent 50.2%);
		clip-path: polygon(0 2%, 98% 0, 100% 97%, 82% 98%, 2% 100%);
		text-align: center;
	}
	.note span {
		margin-top: 2.1em;
		font-size: 1.15em;
		font-weight: 700;
	}

	.phone img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.phone .name {
		position: absolute;
		bottom: 16%;
		left: 50%;
		padding: 0.15em 0.6em;
		translate: -50% 0;
		border-radius: 0.3em;
		background: #fff;
	}

	.card {
		padding: 1.2em 1.3em;
		border-radius: 0.35em;
		background: #fff;
		box-shadow: inset 0 -0.8em 0 #24406b;
	}
	.card span {
		margin-top: 0.7em;
		font-size: 1.25em;
		font-weight: 700;
	}
	.card small {
		display: block;
		overflow: hidden;
		color: #4b5363;
		font-size: 1em;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	/* On a phone the small print gets a floor, and there's less of it. */
	:global(.small) .badge .sub,
	:global(.small) .fob span,
	:global(.small) .note span,
	:global(.small) .t-main .sub {
		font-size: 10px;
	}
	:global(.small) .film,
	:global(.small) .card span {
		font-size: 11px;
	}
	:global(.small) .badge img {
		height: 8em;
	}
	:global(.small) .note span {
		white-space: nowrap;
	}
	:global(.small) .receipt :is(.cols, .row) {
		font-size: 9.5px;
	}
	:global(.small) .receipt .row:nth-of-type(n + 5),
	:global(.small) .card small,
	:global(.small) .stub {
		display: none;
	}
	:global(.small) .ticket {
		mask: none;
	}
</style>
