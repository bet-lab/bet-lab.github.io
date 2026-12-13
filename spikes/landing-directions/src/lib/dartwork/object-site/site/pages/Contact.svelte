<script lang="ts">
	// How to write to the company. With `brief`, what to put in a first message comes with it.
	import { PAGE } from '../copy.js';
	import ContactBlock from '../ContactBlock.svelte';
	import Meta from '../Meta.svelte';
	import PageHead from '../PageHead.svelte';

	let { brief = false }: { brief?: boolean } = $props();
</script>

<Meta title="Contact" description={PAGE.contact.lede} />

<PageHead
	title="The problem does not have to be defined yet. We start with you, from defining it."
	lede={PAGE.contact.lede}
	plate="end"
	focus={{ x0: 0, x1: 0.8, y0: 0.3, y1: 0.95 }}
/>

<ContactBlock page {brief} />
