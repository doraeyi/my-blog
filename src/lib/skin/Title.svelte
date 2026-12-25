<!-- A page's name, set at the foot of the band behind it. -->
<script lang="ts">
	let { text }: { text: string } = $props();
</script>

<h1 class="page-name" class:long={text.length > 9}>{text}</h1>
