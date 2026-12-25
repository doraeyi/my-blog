<!-- The phone's share sheet where there is one, otherwise the link is copied. -->
<script lang="ts">
	import { page } from '$app/state';
	import Share from '@lucide/svelte/icons/share-2';
	import Check from '@lucide/svelte/icons/check';

	let { title }: { title: string } = $props();

	let copied = $state(false);

	async function share() {
		const url = page.url.origin + page.url.pathname;
		if (navigator.share) {
			try {
				await navigator.share({ title, url });
				return;
			} catch (e) {
				// Dismissing the sheet is a choice, not a reason to copy instead.
				if ((e as DOMException).name === 'AbortError') return;
			}
		}
		try {
			await navigator.clipboard.writeText(url);
			copied = true;
			setTimeout(() => (copied = false), 1800);
		} catch {
			// No clipboard access (insecure context): nothing more we can do quietly.
		}
	}
</script>

<button type="button" class="btn" onclick={share} aria-live="polite">
	{#if copied}
		<Check class="size-4" aria-hidden="true" />已複製連結
	{:else}
		<Share class="size-4" aria-hidden="true" />轉寄這篇文章
	{/if}
</button>
