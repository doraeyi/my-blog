<!-- "?": every shortcut in one list, and the switches for shortcuts and sound. -->
<script lang="ts">
	import { board, pageKeys } from './keys.svelte';

	let el: HTMLDialogElement | undefined = $state();
	$effect(() => {
		if (board.help && !el?.open) el?.showModal();
		else if (!board.help && el?.open) el.close();
	});

	const others: [string, string][] = [
		['H', '首頁'],
		['S', '搜尋'],
		['D', '開燈、關燈'],
		['E', 'English'],
		['L', '登入、通知'],
		['?', '這張表']
	];
	const home: [string, string][] = [
		['空白鍵', '最新一篇'],
		['Enter', '隨便看一篇'],
		['1 – 8', '最近的文章']
	];
</script>

<dialog
	bind:this={el}
	aria-labelledby="keys-title"
	onclose={() => (board.help = false)}
	onclick={(e) => e.target === el && (board.help = false)}
>
	<div class="in">
		<h2 id="keys-title">全部按鍵</h2>
		<dl>
			{#each pageKeys as k (k.letter)}<div>
					<dt>{k.letter}</dt>
					<dd>{k.label}</dd>
				</div>{/each}
			{#each others as [k, v] (k)}<div>
					<dt>{k}</dt>
					<dd>{v}</dd>
				</div>{/each}
		</dl>
		<h3>只在首頁</h3>
		<dl>
			{#each home as [k, v] (k)}<div>
					<dt>{k}</dt>
					<dd>{v}</dd>
				</div>{/each}
		</dl>
		<div class="switches">
			<button
				type="button"
				class="btn"
				aria-pressed={board.shortcuts}
				onclick={() => board.toggleShortcuts()}>快捷鍵：{board.shortcuts ? '開' : '關'}</button
			>
			<button
				type="button"
				class="btn"
				aria-pressed={board.sound}
				onclick={() => board.toggleSound()}>敲鍵聲：{board.sound ? '開' : '關'}</button
			>
			<button type="button" class="btn primary" onclick={() => (board.help = false)}>關閉</button>
		</div>
	</div>
</dialog>

<style>
	dialog {
		width: min(40rem, calc(100vw - 2rem));
		max-height: calc(100dvh - 2rem);
		margin: auto;
		padding: 0;
		border-radius: 1.25rem;
		background: var(--card);
		color: var(--ink);
	}
	dialog::backdrop {
		background: rgb(20 12 45 / 0.55);
	}
	.in {
		padding: 1.75rem;
	}
	h2 {
		font-family: var(--font-display);
		font-size: 1.7rem;
		font-weight: 900;
	}
	h3 {
		margin-top: 1.25rem;
		font-weight: 700;
	}
	dl {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
		gap: 0.6rem 1rem;
		margin-top: 0.9rem;
	}
	dl div {
		display: flex;
		align-items: center;
		gap: 0.7rem;
	}
	dt {
		min-width: 2.2rem;
		padding: 0.25rem 0.55rem;
		border-radius: 0.45rem;
		background: #5f35e0;
		box-shadow: 0 3px 0 #3a1aa3;
		color: #fff;
		font-weight: 700;
		text-align: center;
		white-space: nowrap;
	}
	.switches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		margin-top: 1.75rem;
	}
</style>
