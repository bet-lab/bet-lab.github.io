<script lang="ts">
	// How to reach the company: the closing words of the landing, the address and when to expect an
	// answer. With `brief`, what to put in a first message comes first. With `page`, it is the body
	// of the Contact page itself rather than the close of another page.
	import { EMAIL } from '../content.js';
	import { BRIEF } from './copy.js';

	let { brief = false, page = false }: { brief?: boolean; page?: boolean } = $props();
</script>

<section class="contact" class:page aria-labelledby={page ? undefined : 'dw-contact-title'}>
	{#if brief}
		<div class="brief">
			<h2 class="brief-title">What to send us</h2>
			<ol>
				{#each BRIEF as item (item.name)}
					<li>
						<h3>{item.name}</h3>
						<p>{item.line}</p>
					</li>
				{/each}
			</ol>
		</div>
	{/if}
	<div class="reach">
		{#if !page}
			<h2 id="dw-contact-title">The problem does not have to be defined yet. We start with you, from defining it.</h2>
		{/if}
		<p class="mail"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
		<p class="note">We typically respond within 2 business days.</p>
		{#if page}
			<p class="acts"><a class="btn" href={`mailto:${EMAIL}`}>Tell us the problem</a></p>
		{/if}
	</div>
</section>

<style>
	.contact {
		padding: clamp(64px, 8vw, 120px) var(--gutter);
		border-top: 1px solid var(--line);
	}
	.contact.page {
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		gap: 48px clamp(40px, 6vw, 112px);
		align-items: start;
		padding-top: clamp(48px, 6vw, 96px);
		border-top: 0;
	}
	.contact.page:not(:has(.brief)) {
		grid-template-columns: minmax(0, 1fr);
	}
	h2,
	h3,
	p,
	ol {
		margin: 0;
	}
	.reach h2 {
		max-width: 16em;
		font-size: clamp(26px, 3vw, 40px);
		font-weight: 500;
		line-height: 1.14;
		letter-spacing: -0.022em;
		text-wrap: balance;
	}
	.mail {
		margin-top: clamp(20px, 3vw, 32px);
		font-size: clamp(22px, 2.2vw, 30px);
		font-weight: 500;
		letter-spacing: -0.012em;
	}
	.page .mail {
		margin-top: 0;
		font-size: clamp(26px, 3vw, 40px);
	}
	.mail a {
		color: var(--text);
		white-space: nowrap;
		text-decoration: underline;
		text-decoration-color: rgb(255 244 230 / 0.42);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		transition: text-decoration-color 0.2s ease;
	}
	.mail a:hover {
		text-decoration-color: #fff;
	}
	.note {
		margin-top: 12px;
		color: var(--text-3);
		font-size: 15.5px;
	}
	.acts {
		margin-top: 32px;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		min-height: 48px;
		padding: 0 20px;
		border: 1px solid #fbf9f5;
		border-radius: 6px;
		background: #fbf9f5;
		color: #1a1716;
		font-size: 16px;
		font-weight: 600;
		text-decoration: none;
		transition:
			background-color 0.2s ease,
			border-color 0.2s ease;
	}
	.btn:hover {
		border-color: #fff;
		background: #fff;
	}
	.brief-title {
		font-size: clamp(22px, 2vw, 28px);
		font-weight: 500;
		line-height: 1.2;
		letter-spacing: -0.016em;
	}
	ol {
		margin-top: 16px;
		padding: 0;
		list-style: none;
	}
	ol li {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
		gap: 8px clamp(20px, 3vw, 40px);
		padding: 20px 0;
		border-top: 1px solid var(--line);
	}
	ol li:last-child {
		border-bottom: 1px solid var(--line);
	}
	ol h3 {
		font-size: 17px;
		font-weight: 500;
		line-height: 1.4;
	}
	ol p {
		color: var(--text-2);
		font-size: 16px;
		line-height: 1.5;
		text-wrap: pretty;
	}
	a:focus-visible {
		outline: 2px solid #fff;
		outline-offset: 4px;
		border-radius: 2px;
	}
	.btn:focus-visible {
		border-radius: 6px;
	}
	@media (max-width: 859.98px) {
		.contact.page {
			grid-template-columns: minmax(0, 1fr);
		}
		.page .reach {
			order: -1;
		}
	}
	@media (max-width: 599.98px) {
		ol li {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
