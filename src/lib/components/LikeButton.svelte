<!--
	Recommending a page. Works on any page with a `?/like` form action;
	signed-out visitors get a link to the login page instead of a 401.
-->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { loginHref } from '$lib/login-next';

	let { liked, count, signedIn }: { liked: boolean; count: number; signedIn: boolean } = $props();

	let pending = $state(false);
</script>

{#snippet inside(label: string)}
	<svg viewBox="0 0 24 24" aria-hidden="true"
		><path
			d="M12 20.5 4.2 12.9a4.9 4.9 0 0 1 0-7 4.9 4.9 0 0 1 7 0l.8.8.8-.8a4.9 4.9 0 0 1 7 7Z"
		/></svg
	>
	{label}
	<span class="count">{count}</span>
{/snippet}

{#if signedIn}
	<form
		method="post"
		action="?/like"
		use:enhance={() => {
			pending = true;
			return async ({ update }) => {
				await update({ reset: false });
				pending = false;
			};
		}}
	>
		<button
			type="submit"
			disabled={pending}
			aria-pressed={liked}
			aria-label={liked ? `取消推薦，目前 ${count} 個推薦` : `推薦，目前 ${count} 個推薦`}
			class="btn like"
			class:primary={liked}
		>
			{@render inside(liked ? '已推薦' : '推薦')}
		</button>
	</form>
{:else}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- loginHref() builds an app path -->
	<a href={loginHref(page.url.pathname)} class="btn like">
		{@render inside('登入後推薦')}
	</a>
{/if}

<style>
	svg {
		width: 1.15em;
		height: 1.15em;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
	}
	.primary svg {
		fill: currentColor;
	}
	.count {
		font-variant-numeric: tabular-nums;
		opacity: 0.75;
	}
</style>
