// How the lab's wordmark is set on these pages: the heights it is set at, and the stroke weight
// that goes with each height. A wordmark keeps one design, but the same stroke reads heavier as it
// grows and thinner as it shrinks, so the weight follows the size a little — the way the brand's
// small cut already opens the gaps between letters at small sizes.
import { wordmark as w } from './wordmark.js';

/**
 * The standard heights, px: the height of the wordmark's box, from the top of the b down to the
 * baseline (730 units of the outlines). The round e reaches `wordmark.below` units under it, and
 * that is not part of the height. `<Wordmark size="s" />` sets one; in CSS they
 * are `var(--wordmark-…)` on the wordmark itself.
 */
export const sizes = { xs: 12, s: 16, m: 20, l: 24, xl: 36, '2xl': 48, '3xl': 72, '4xl': 96 } as const;
export type Size = keyof typeof sizes;

type Curve = readonly (readonly [number, number])[];

/**
 * [height in px, stroke weight S]: linear between rows, the end rows beyond them. At 24px it is
 * the weight of the brand's logo files; lighter as the wordmark grows past that, a little heavier
 * as it shrinks below it.
 */
export const weights = [
	[12, 58],
	[16, 57],
	[20, 55.5],
	[24, w.weight],
	[36, 52],
	[48, 50],
	[72, 48],
	[96, 46]
] as const satisfies Curve;

const along = (rows: Curve, h: number) => {
	if (h <= rows[0][0]) return rows[0][1];
	for (let i = 1; i < rows.length; i++) {
		const [h0, v0] = rows[i - 1];
		const [h1, v1] = rows[i];
		if (h <= h1) return v0 + ((v1 - v0) * (h - h0)) / (h1 - h0);
	}
	return rows[rows.length - 1][1];
};

/** The stroke weight (S) for a wordmark shown `h` px tall. */
export const weightAt = (h: number) => along(weights, h);

/** What every gap between letters gains at `h` px, in the units of the outlines (the small cut). */
export const gapAt = (h: number) => along(w.smallCut, h);

/**
 * Where `h` px falls in the small cut: the rows of `smallCut` it lies between and how far along
 * (0 at the first). Below the first row it is that row; from the last row up it is the normal cut.
 * A letter the small cut redraws (the e) is drawn between the same two rows.
 */
export const cutAt = (h: number): readonly [number, number, number] => {
	const rows = w.smallCut;
	if (h <= rows[0][0]) return [0, 0, 0];
	for (let i = 1; i < rows.length; i++) {
		if (h <= rows[i][0]) return [i - 1, i, (h - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0])];
	}
	return [rows.length - 1, rows.length - 1, 0];
};
