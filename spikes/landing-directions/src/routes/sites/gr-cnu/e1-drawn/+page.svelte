<script lang="ts">
	// The landing: the walk of drawn-v3 as it is — its words, pictures and pencil — and under it what
	// the programme is and its news, each now opening the site's own pages.
	import LandAbout from '#lib/gr-cnu/e1-drawn/LandAbout.svelte';
	import LandNews from '#lib/gr-cnu/e1-drawn/LandNews.svelte';
	import Stage from '#lib/gr-cnu/drawn-v3/Stage.svelte';
	import Still from '#lib/gr-cnu/drawn-v3/Still.svelte';
	import { SITE } from '#lib/gr-cnu/drawn-v3/copy.js';
	import { view, watch } from '#lib/gr-cnu/drawn-v3/view.svelte.js';

	let failed = $state(false);

	$effect(() => watch());
</script>

<svelte:head>
	<title>{SITE.title}</title>
	<meta name="description" content={SITE.description} />
</svelte:head>

<div data-stage-end>
	{#if view.reduced || failed}
		<Still />
	{:else}
		<Stage onfail={() => (failed = true)} />
	{/if}
</div>
<LandAbout />
<LandNews />
