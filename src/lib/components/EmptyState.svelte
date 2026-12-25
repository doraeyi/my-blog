<!-- Where a list would be, when there's nothing in it yet. -->
<script lang="ts">
	let { title, note = '' }: { title: string; note?: string } = $props();
</script>

<div class="empty">
	<p class="empty-title">{title}</p>
	{#if note}<p class="empty-note">{note}</p>{/if}
</div>
