<script lang="ts">
	// All five fields on one page, a part for each; the row of glass at the head leads to each part.
	import { FIELDS } from '../../content.js';
	import { PAGE } from '../copy.js';
	import ContactBlock from '../ContactBlock.svelte';
	import FieldSection from '../FieldSection.svelte';
	import Meta from '../Meta.svelte';
	import PageHead from '../PageHead.svelte';
</script>

<Meta title="Fields" description={PAGE.fields.lede} />

<div data-glide>
	<PageHead title={PAGE.fields.title} lede={PAGE.fields.lede} strip />

	{#each FIELDS as field (field.slug)}
		<FieldSection {field} />
	{/each}

	<div class="end"></div>

	<ContactBlock />
</div>

<style>
	.end {
		height: clamp(48px, 6vw, 88px);
	}
</style>
