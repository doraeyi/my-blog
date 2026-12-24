<!-- The seven colour bars a station shows when nothing is on. -->
<div class="bars" aria-hidden="true">
	{#each ['#f4f4f4', '#ffe400', '#00d5e8', '#00c853', '#e33bd0', '#e60023', '#0a2fa8'] as c (c)}
		<i style="background: {c}"></i>
	{/each}
</div>

<style>
	.bars {
		display: flex;
		width: 100%;
		height: 100%;
	}
	i {
		flex: 1;
	}
</style>
