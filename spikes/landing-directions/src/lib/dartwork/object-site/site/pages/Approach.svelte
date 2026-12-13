<script lang="ts">
	// The way of working as the core page: the three steps in full, and the forms an engagement can
	// take.
	import { ENGAGEMENTS, PAGE } from '../copy.js';
	import ContactBlock from '../ContactBlock.svelte';
	import Meta from '../Meta.svelte';
	import PageHead from '../PageHead.svelte';
	import Section from '../Section.svelte';
	import Steps from '../Steps.svelte';
</script>

<Meta title="Approach" description={PAGE.approach.lede} />

<PageHead title={PAGE.approach.title} lede={PAGE.approach.lede} plate="path" />

<div class="steps">
	<Steps full level={2} />
</div>

<Section title="Forms an engagement can take">
	<ul class="forms">
		{#each ENGAGEMENTS as e (e.name)}
			<li>
				<h3>{e.name}</h3>
				<p>{e.line}</p>
			</li>
		{/each}
	</ul>
</Section>

<div class="end"></div>

<ContactBlock />

<style>
	.steps {
		padding: clamp(56px, 7vw, 104px) var(--gutter) 0;
	}
	.forms {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 28px clamp(24px, 3vw, 48px);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.forms li {
		padding-top: 18px;
		border-top: 1px solid var(--line);
	}
	h3 {
		margin: 0;
		font-size: clamp(19px, 1.6vw, 22px);
		font-weight: 500;
		line-height: 1.2;
		letter-spacing: -0.012em;
	}
	p {
		max-width: 22em;
		margin: 8px 0 0;
		color: var(--text-2);
		font-size: 16px;
		line-height: 1.5;
		text-wrap: pretty;
	}
	.end {
		height: clamp(48px, 6vw, 88px);
	}
	@media (max-width: 859.98px) {
		.forms {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
