<script lang="ts">
	// One field as a part of a longer page: a band of its plate, its name and line, then what it takes
	// on and what a client receives. Its address is the field's slug.
	import type { Field } from '../content.js';
	import Crop, { describe } from './Crop.svelte';
	import FieldBody from './FieldBody.svelte';
	import Name from './Name.svelte';

	let { field }: { field: Field } = $props();
</script>

<section class="field" id={field.slug} aria-labelledby="{field.slug}-title">
	<div class="band">
		<Crop id={field.plate} focus={{ x0: 0.08, x1: 0.92, y0: 0.4, y1: 0.95 }} sizes="100vw" alt={describe(field.plate)} />
	</div>
	<div class="text">
		<div class="lead">
			<h2 id="{field.slug}-title"><Name text={field.name} /></h2>
			<p>{field.line}</p>
		</div>
		<FieldBody {field} level={3} />
	</div>
</section>

<style>
	.field {
		padding-top: clamp(56px, 7vw, 104px);
		scroll-margin-top: calc(var(--header) - clamp(24px, 4vw, 64px));
	}
	.band {
		--r: 2.8;
		-webkit-mask-image: linear-gradient(to bottom, transparent, #000 28%, #000 82%, transparent);
		mask-image: linear-gradient(to bottom, transparent, #000 28%, #000 82%, transparent);
	}
	.text {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		gap: 32px clamp(32px, 5vw, 80px);
		margin-top: clamp(8px, 1.5vw, 24px);
		padding: 0 var(--gutter);
	}
	h2 {
		margin: 0;
		font-size: clamp(28px, 3vw, 44px);
		font-weight: 500;
		line-height: 1.1;
		letter-spacing: -0.024em;
		text-wrap: balance;
	}
	p {
		max-width: 24em;
		margin: 14px 0 0;
		color: var(--text-2);
		font-size: clamp(16px, 1.25vw, 18px);
		line-height: 1.5;
		text-wrap: pretty;
	}
	@media (max-width: 859.98px) {
		.band {
			--r: 1.5;
		}
		.text {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
