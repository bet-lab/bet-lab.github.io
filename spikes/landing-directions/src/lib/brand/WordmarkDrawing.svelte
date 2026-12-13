<script lang="ts">
	// One drawing of the wordmark (Wordmark.svelte is what a page uses). It reads the height it is
	// shown at and follows it, whatever set that height: the stroke weight that goes with the size
	// (standard.ts), and at 24px and below the brand's small cut, which moves the letters
	// apart so the gaps between them stay open (and opens the e's lower stroke with them). The
	// drawing is the wordmark's box — the b's height — and the round e reaches a little under it
	// (`wordmark.below`): the svg lets exactly that much show (`overflow: visible` with a clip that
	// reaches `below` under the box, across the e's own advance only) instead of making the place's
	// box taller, so a place that sets the height sets the height of the box — and a letter that
	// comes in from below the box, as the headers' entrance does, stays out of sight until it is
	// there (the e no further than its own reach). `size` is
	// the height it is drawn for before it can look — on the prerendered page — and, when it names
	// a standard size, its height unless the place says otherwise. `index` is its place among the drawings of one wordmark: the place
	// picks one of them (`--wordmark-pick`) and the others close up to nothing.
	import { cutAt, gapAt, sizes, weightAt, type Size } from './standard.js';
	import { wordmark as w } from './wordmark.js';

	let {
		size,
		weight,
		label,
		index = 0
	}: { size?: Size | number; weight?: number; label?: string; index?: number } = $props();

	let svg: SVGSVGElement | undefined = $state();
	/** The height it is laid out at, once it is on screen. */
	let shown: number | undefined = $state();

	$effect(() => {
		if (!svg) return;
		let frame = 0;
		// The height is read here and taken up on the next frame. Taking it up at once redraws the
		// letters — a new weight, a new width — while the browser is still handing sizes out, and it
		// reports that as a resize loop.
		const watch = new ResizeObserver(([entry]) => {
			const h = entry.contentRect.height;
			if (!(h > 0)) return;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => (shown = h));
		});
		watch.observe(svg);
		return () => {
			cancelAnimationFrame(frame);
			watch.disconnect();
		};
	});

	const height = $derived(shown ?? (typeof size === 'string' ? sizes[size] : size));
	const stroke = $derived(weight ?? (height === undefined ? w.weight : weightAt(height)));
	/** What every gap between letters gains at this height, in the units of the outlines. */
	const gain = $derived(height === undefined ? 0 : gapAt(height));

	/** Numbers each path command takes. */
	const takes: Record<string, number> = { M: 2, L: 2, C: 6, Z: 0 };

	type Rows = readonly (readonly number[])[];
	/** A letter of wordmark.ts: whether it reaches under the box, its own weights where it has more than the masters, and its small-cut outlines where the cut redraws it. */
	type Glyph = { ops: string; under?: boolean; at: Rows; weights?: readonly number[]; small?: readonly Rows[] };

	/** The letters at this weight, each with the place it starts at, its advance and whether it reaches under the box, and the width of the word. */
	const drawn = $derived.by(() => {
		// where the height falls in the small cut; nothing from its last row up (the normal cut)
		const cut = height !== undefined && height < w.smallCut[w.smallCut.length - 1][0] ? cutAt(height) : undefined;
		const letters: { d: string; x: number; advance: number; under: boolean }[] = [];
		let x = 0;
		for (const index of w.word) {
			const g: Glyph = w.glyphs[index];
			const marks = g.weights ?? w.weights;
			const S = Math.min(marks[marks.length - 1], Math.max(marks[0], stroke));
			let top = 1;
			while (top < marks.length - 1 && marks[top] < S) top++;
			const t = (S - marks[top - 1]) / (marks[top] - marks[top - 1]);
			// the numbers at one master: the normal cut, or for a letter the small cut redraws, drawn
			// between the two small-cut sizes the height lies between
			const master = (m: number, k: number) => {
				if (!g.small || cut === undefined) return g.at[m][k];
				const first = g.small[cut[0]][m][k];
				return first + (g.small[cut[1]][m][k] - first) * cut[2];
			};
			const n = (k: number) => +(master(top - 1, k) + (master(top, k) - master(top - 1, k)) * t).toFixed(2);
			let d = '';
			let k = 1;
			for (const op of g.ops) {
				d += op;
				for (let j = 0; j < takes[op]; j++) d += (j ? ' ' : '') + n(k++);
			}
			// which letters reach under the box is the brand's (the sync checks it along the curves), not
			// read off the numbers here: a control point may lie past the baseline where the ink does not
			letters.push({ d, x: +(x + gain * 0.5).toFixed(2), advance: n(0), under: g.under === true });
			x += n(0) + gain;
		}
		return { letters, width: +x.toFixed(2) };
	});

	/**
	 * What of the drawing shows: the box, and under it only across the advance of a letter that
	 * reaches there (the e), as far as `wordmark.below` and a pixel more — a clip is not smoothed
	 * along its edge and would bite the e's soft last row. Everything else stops at the baseline.
	 */
	const clip = $derived.by(() => {
		const foot = `calc(${(100 * (1 + w.below / w.height)).toFixed(4)}% + 1px)`;
		const at = (v: number) => `${((100 * v) / drawn.width).toFixed(4)}%`;
		const points = ['0 0', '100% 0', '100% 100%'];
		for (const l of [...drawn.letters].reverse()) {
			if (!l.under) continue;
			const [left, right] = [at(l.x), at(l.x + l.advance)];
			points.push(`${right} 100%`, `${right} ${foot}`, `${left} ${foot}`, `${left} 100%`);
		}
		points.push('0 100%');
		return `polygon(${points.join(', ')})`;
	});

	/** The standard heights, where the place that sets this wordmark's height can read them. */
	const heights = Object.entries(sizes)
		.map(([name, px]) => `--wordmark-${name}:${px}px`)
		.join(';');
</script>

<!-- Each letter sits in a group that carries its place, so a place may move the letter itself. -->
<svg
	bind:this={svg}
	viewBox="0 0 {drawn.width} {w.height}"
	style={heights}
	style:--k={index}
	style:clip-path={clip}
	data-size={typeof size === 'string' ? size : undefined}
	style:aspect-ratio="{drawn.width} / {w.height}"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
	focusable="false"
>
	{#each drawn.letters as letter, i (i)}
		<g transform="translate({letter.x})"><path d={letter.d} style:--i={i} /></g>
	{/each}
</svg>

<style>
	/*
	 * Which drawing shows: the one whose place (--k) the holder picks (--wordmark-pick, 0 unless
	 * it says otherwise). --off is 0 for that one and 1 for the others, which close up to nothing
	 * rather than leave the page: they stay drawn, so whatever a place sets moving on the letters
	 * runs on all of them together, and picking another one mid-way carries on instead of
	 * starting over.
	 */
	svg {
		--off: min(1, max(var(--k) - var(--wordmark-pick, 0), var(--wordmark-pick, 0) - var(--k)));
		display: block;
		flex: none;
		height: calc((1 - var(--off)) * var(--tall, 1em));
		width: auto;
		fill: currentColor;
		/* the e reaches under the box (wordmark.below), outside the viewBox: the clip on the element
		   (`clip`) lets that much show under the e alone, and nothing else outside the box */
		overflow: visible;
	}
	/* A standard size is its own height. :where() keeps these below any rule of the place, so a
	   place's own `height` always wins. The lengths ride on the element (`heights`). */
	svg:where([data-size='xs']) {
		--tall: var(--wordmark-xs);
	}
	svg:where([data-size='s']) {
		--tall: var(--wordmark-s);
	}
	svg:where([data-size='m']) {
		--tall: var(--wordmark-m);
	}
	svg:where([data-size='l']) {
		--tall: var(--wordmark-l);
	}
	svg:where([data-size='xl']) {
		--tall: var(--wordmark-xl);
	}
	svg:where([data-size='2xl']) {
		--tall: var(--wordmark-2xl);
	}
	svg:where([data-size='3xl']) {
		--tall: var(--wordmark-3xl);
	}
	svg:where([data-size='4xl']) {
		--tall: var(--wordmark-4xl);
	}
</style>
