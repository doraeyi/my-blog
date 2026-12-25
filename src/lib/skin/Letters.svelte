<!-- Text cut into letters for wave(): `w` is their weight at rest. Latin words stay whole. -->
<script lang="ts">
	let { text, w }: { text: string; w: number } = $props();

	/** Words of the sentence a line shouldn't break inside. */
	const KEEP = /(我是|前端|做過|寫了|看過|偶爾記|每天用|想說|什麼)/u;
	const words = $derived(
		text.split(KEEP).map((s) => ({
			keep: KEEP.test(s),
			parts: s.match(/[\p{Script=Latin}\d.'’-]+|\s+|./gsu) ?? []
		}))
	);
</script>

{#each words as word, i (i)}<span class:keep={word.keep}
		>{#each word.parts as p, k (k)}<span data-c={p.trim() ? w : undefined} style="font-weight: {w}"
				>{p}</span
			>{/each}</span
	>{/each}

<style>
	.keep {
		white-space: nowrap;
	}
</style>
