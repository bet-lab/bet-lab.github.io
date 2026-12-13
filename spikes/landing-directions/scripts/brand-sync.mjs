#!/usr/bin/env node
// Brings the betlab wordmark over from a build of the brand repository (bet-lab/betlab-brand):
//
//   node scripts/brand-sync.mjs <brand checkout>
//
// The checkout must have been built first (its scripts/build_site.sh fills dist/). This writes
// src/lib/brand/wordmark.ts: the outlines of the five letters at the font's weight masters, and
// how far the letters move apart at small sizes. The outlines are the brand's own; nothing is
// redrawn here. The logo file is read only to check that the outlines add up to it.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const brand = process.argv[2];
if (!brand) {
	console.error('usage: node scripts/brand-sync.mjs <brand checkout>');
	process.exit(2);
}
const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../src/lib/brand/wordmark.ts');
const fail = (why) => {
	console.error(`brand-sync: ${why}`);
	process.exit(1);
};

/** A finite number above zero, or the run stops: nothing half-read is written out. */
const positive = (v, what) => {
	if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) fail(`${what} is not a positive number: ${v}`);
	return v;
};
const finite = (v, what) => {
	if (typeof v !== 'number' || !Number.isFinite(v)) fail(`${what} is not a number: ${v}`);
	return v;
};

const WORD = 'betlab';
const GLYPHS = [...new Set(WORD)];
/** The stroke weight (S) of the logo files, and the cut they are drawn in. */
const LOGO_WEIGHT = 54;
const NORMAL = 56;
/** Numbers each path command takes. The path data uses only these. */
const ARITY = { M: 2, L: 2, C: 6, Z: 0 };
/** How far the outlines drawn at the logo weight may lie from the logo file, in their units. */
const TOLERANCE = 1;
// What this takes from the path data, said here rather than read off the data: the weight masters,
// the sizes of the small cut, and (further down, BETWEEN) the weights the masters are held against.
// If the brand's data stops giving any of these the run stops — taking whatever is there would
// write fewer weights or a coarser small cut and call it checked.
const MASTERS = [32, 48, 64, 80];
const SMALL_SIZES = [16, 21.9178, 32.8767];
// Which letters the small cut draws differently from the normal cut beyond the wider sidebearing,
// said here rather than read off the data. Since e1b28dd the e is one: its lower stroke opens with
// the size, so its outline is carried at every small size as well. Every other letter has to be
// the normal outline moved sideways, to the hundredth, or the run stops.
const SMALL_REDRAWN = ['e'];
// Of those letters, which numbers of the outline (counting the commands' numbers from 0, advance
// left out) the small cut may move: the e's lower stroke, its curl, which is the seventh to the
// thirteenth command. Every other number has to match the normal cut like any other letter's.
/** How far the redrawn stroke of the small cut leaves the normal cut, in gaps (the brand's e: 1.18 at most). */
/** What the small cut adds to a letter's advance at each of those sizes (units; the brand's own numbers). */
const SMALL_GAPS = [29.25, 7.31, 0];
const OPENS_AT_MOST = 1.25;
/** ...and at least this much of it (0.27 at the least, the path data's own). */
const OPENS_AT_LEAST = 0.2;
const SMALL_MOVES = { e: [34, 56] };
// Letters the font holds at more weights than the four masters, said here too. Since e1b28dd the
// e is drawn at every weight the font has a state for (S 32, 40 … 80): its curled lower stroke
// does not move in a straight line between S 32, 48, 64 and 80 (3.4 units off at S 56). So the e
// is carried at all of them; the others stay at the four masters.
const MASTERS_OF = { e: [32, 40, 48, 56, 64, 72, 80] };

const read = (file) => {
	try {
		return readFileSync(file, 'utf8');
	} catch {
		return fail(`cannot read ${file}: build the brand repository first (scripts/build_site.sh there)`);
	}
};

// The path data: every letter at a ladder of weights, with one command structure throughout.
const pathsFile = resolve(brand, 'dist/paths/betlab-paths.json');
let data;
try {
	data = JSON.parse(read(pathsFile));
} catch {
	fail(`${pathsFile} is not JSON`);
}
const [upm, ascender] = [positive(data.upm, 'upm'), positive(data.ascender, 'ascender')];
// the small cut's sizes are counted in this unit, so another one would move where it takes over
if (upm !== 1000) fail(`the path data counts in units of 1/${upm} of the size, not 1/1000`);
// The round letters reach below the baseline (the e, by `descender` units: a number below zero, or
// zero where nothing does). The wordmark's own box is still the b's height; the logo file's frame
// is that box plus what reaches under it.
const descender = finite(data.descender, 'descender');
if (descender > 0) fail(`the path data's descender is above the baseline: ${descender}`);
for (const ch of GLYPHS) if (!Array.isArray(data.glyphs?.[ch])) fail(`the path data has no states for ${ch}`);
// A state is told by its weight, size, corner and e bar. With two under one name it is anyone's
// guess which a reader takes, and holding one of them against the rest says nothing of the other:
// there may be only one.
for (const ch of GLYPHS) {
	const seen = new Set();
	for (const s of data.glyphs[ch]) {
		if (!s || typeof s !== 'object') fail(`a state of ${ch} is not an object`);
		const name = `S ${s.S}, opsz ${s.opsz}, corner ${s.corner}, ebar ${s.ebar}`;
		if (seen.has(name)) fail(`the path data draws ${ch} more than once at ${name}`);
		seen.add(name);
	}
}
const state = (ch, S, opsz) =>
	data.glyphs[ch].find((s) => s.S === S && s.opsz === opsz && s.corner === 100 && s.ebar === 4);
/** Whether a state has the commands of `ops`, each with the numbers it takes (so a number that moved from one command to the next is seen). */
const shaped = (s, ops) =>
	Array.isArray(s?.commands) && s.commands.map((c) => (Array.isArray(c) ? c[0] : '?')).join('') === ops && s.commands.every((c) => c.length - 1 === ARITY[c[0]]);

// The small cut. Below a wordmark height of 24px the font opens every gap between letters and
// changes nothing else; the path data lists that at the font's size masters, which are also where
// its weight masters are — so the weights of the small-cut states are the masters to draw from.
const small = data.glyphs[GLYPHS[0]].filter((s) => s.opsz !== NORMAL && s.corner === 100 && s.ebar === 4);
const sizes = [...new Set(small.map((s) => positive(s.opsz, 'opsz')))].sort((a, b) => a - b);
// The path data draws the small cut at every weight the font has a state for (32, 40 … 80), not
// only at the masters. The masters are the ones this takes from; each must be there at every small
// size, and the weights between them are held against the masters further down (BETWEEN and the
// weights the data gives).
const smallWeights = [...new Set(small.map((s) => positive(s.S, 'S')))].sort((a, b) => a - b);
const weights = MASTERS.filter((S) => smallWeights.includes(S));
if (!sizes.length || smallWeights.length < 2) fail('the path data has no small-cut states to take the masters from');
// Exactly, not near: a state is found by its weight and size with ===, so 40.0005 for 40 would pass a
// near check here and then be a state nothing below ever looks up.
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
if (!same(weights, MASTERS)) fail(`the weight masters ${MASTERS} are not all in the path data: it has ${smallWeights}`);
if (smallWeights.some((S) => S < MASTERS[0] || S > MASTERS.at(-1))) fail(`the path data has small-cut weights outside the masters ${MASTERS}: ${smallWeights}`);
if (!same(sizes, SMALL_SIZES)) fail(`the small-cut sizes in the path data are ${sizes}, not ${SMALL_SIZES}`);
// Every letter, at the normal cut and at every small size, is drawn at exactly the weights the font
// has a state for, said here too: a weight more would be a state the checks below take for one of
// these or never look at, and one missing would leave a weight unchecked.
const STATE_WEIGHTS = [32, 40, 48, 56, 64, 72, 80];
for (const ch of GLYPHS) {
	const plain = data.glyphs[ch].filter((s) => s.corner === 100 && s.ebar === 4);
	for (const s of plain) if (s.opsz !== NORMAL && !sizes.includes(s.opsz)) fail(`the path data draws ${ch} at opsz ${s.opsz}, which is neither the normal cut nor a small size`);
	for (const opsz of [NORMAL, ...sizes]) {
		const at = plain.filter((s) => s.opsz === opsz).map((s) => positive(s.S, `S of ${ch}`)).sort((a, b) => a - b);
		if (!same(at, STATE_WEIGHTS)) fail(`the path data draws ${ch} at opsz ${opsz} at S ${at}, not at ${STATE_WEIGHTS}`);
	}
}
for (const ch of Object.keys(MASTERS_OF)) if (MASTERS_OF[ch].some((S) => !STATE_WEIGHTS.includes(S))) fail(`${ch} is carried at a weight the font has no state for`);
if (!(weights[0] < LOGO_WEIGHT && LOGO_WEIGHT < weights.at(-1))) fail(`the masters ${weights} do not hold the logo weight`);
const smallCut = sizes.map((opsz) => {
	const gains = new Set();
	for (const ch of GLYPHS)
		for (const S of MASTERS_OF[ch] ?? weights) {
			const [a, b] = [state(ch, S, opsz), state(ch, S, NORMAL)];
			if (!a || !b) fail(`no state for ${ch} at S ${S}, opsz ${opsz}`);
			const gain = finite(a.advance, `advance of ${ch}`) - finite(b.advance, `advance of ${ch}`);
			gains.add(Math.round(gain * 100) / 100);
		}
	// One number for every letter and weight, or the layout would not be the font's.
	if (gains.size !== 1) fail(`the gap at opsz ${opsz} differs between letters or weights: ${[...gains]}`);
	const gain = [...gains][0];
	if (gain < 0) fail(`the gap at opsz ${opsz} is tighter than the normal cut: ${gain}`);
	return [Math.round(opsz * (ascender / upm) * 100) / 100, gain];
});
for (let i = 1; i < smallCut.length; i++)
	if (!(smallCut[i][0] > smallCut[i - 1][0] && smallCut[i][1] < smallCut[i - 1][1]))
		fail(`the small cut should open as the wordmark gets smaller: ${JSON.stringify(smallCut)}`);
if (smallCut.at(-1)[1] !== 0) fail('the largest small-cut state should match the normal cut');
// the gaps themselves are the brand's design, which the data has no second source for: they are
// named here, so a brand that changes them is a change somebody makes in this script on purpose
if (!same(smallCut.map((r) => r[1]), SMALL_GAPS)) fail(`the small cut's gaps are ${smallCut.map((r) => r[1])}, not the ${SMALL_GAPS} this was made for`);

// The outlines, normal cut, at each master: [advance, ...the numbers of the commands in order].
// Every master has to be a whole outline with the commands of the first one, or a weight drawn
// between two of them would come out with numbers missing.
const glyphs = GLYPHS.map((ch) => {
	let ops = null;
	const own = MASTERS_OF[ch] ?? weights;
	for (const S of own) for (const opsz of [NORMAL, ...sizes]) if (!state(ch, S, opsz)) fail(`no state for ${ch} at S ${S}, opsz ${opsz}`);
	const at = own.map((S) => {
		const s = state(ch, S, NORMAL);
		if (!s || !Array.isArray(s.commands) || !s.commands.length) fail(`no outline for ${ch} at S ${S}`);
		const letters = s.commands.map((c) => (Array.isArray(c) && typeof c[0] === 'string' ? c[0] : '?')).join('');
		if (!/^M[MLCZ]*Z$/.test(letters)) fail(`${ch} at S ${S}: an outline runs from M to Z in M L C Z, this one is "${letters}"`);
		if (ops !== null && ops !== letters) fail(`${ch} changes its command structure between weights`);
		ops = letters;
		const nums = [positive(s.advance, `advance of ${ch}`)];
		for (const c of s.commands) {
			if (c.length - 1 !== ARITY[c[0]]) fail(`${ch} at S ${S}: ${c[0]} with ${c.length - 1} numbers`);
			for (const v of c.slice(1)) nums.push(finite(v, `a coordinate of ${ch}`));
		}
		return nums;
	});
	if (new Set(at.map((n) => n.length)).size !== 1) fail(`${ch} has a different count of numbers between weights`);
	return { ch, ops, at, weights: own };
});

/** Between two masters every number moves in a straight line: that is how the font draws a weight. */
const drawnFrom = (rows, marks, S) => {
	const i = Math.max(1, marks.findIndex((v) => v >= S));
	const t = (S - marks[i - 1]) / (marks[i] - marks[i - 1]);
	return rows[i - 1].map((v, k) => v + (rows[i][k] - v) * t);
};
const drawn = (g, S) => drawnFrom(g.at, g.weights, S);

// The path data holds every master's outline more than once: the small cut redraws the same letter
// at each of its sizes with only the sidebearing wider. So each master read above has copies to be
// held against — the same numbers, moved sideways by half of what the advance gained. A master
// damaged on its own no longer agrees with them. (What this cannot tell is a master the brand's
// rules themselves drew differently everywhere; that is the brand's design, not damage.)
for (const g of glyphs) {
	if (SMALL_REDRAWN.includes(g.ch)) g.small = sizes.map(() => []);
	g.weights.forEach((S, k) => {
		sizes.forEach((opsz, si) => {
			const s = state(g.ch, S, opsz);
			const shift = (s.advance - g.at[k][0]) / 2;
			const nums = Array.isArray(s.commands) ? s.commands.flatMap((c) => c.slice(1)) : [];
			if (!shaped(s, g.ops) || nums.length !== g.at[k].length - 1)
				fail(`${g.ch} at S ${S}, opsz ${opsz} does not have the commands of the normal cut`);
			// numbers come in x, y pairs; the path data is rounded to hundredths
			const off = Math.max(...nums.map((v, i) => Math.abs(finite(v, `a number of ${g.ch}`) - (g.at[k][i + 1] + (i % 2 ? 0 : shift)))));
			if (g.small) {
				// Carried: the outline as drawn at this size, with the wider sidebearing taken out of x
				// (the page puts it back, as it does for the other letters). The largest small size is
				// the normal cut itself, and has to be.
				g.small[si].push([g.at[k][0], ...nums.map((v, i) => finite(v, `a number of ${g.ch}`) - (i % 2 ? 0 : shift))]);
				if (si === sizes.length - 1 && !(off <= 0.05)) fail(`${g.ch} at S ${S}, opsz ${opsz} should be the normal cut but is ${off.toFixed(2)} units off it`);
				const [lo, hi] = SMALL_MOVES[g.ch];
				const outside = Math.max(...nums.map((v, i) => (i >= lo && i <= hi ? 0 : Math.abs(v - (g.at[k][i + 1] + (i % 2 ? 0 : shift))))));
				if (!(outside <= 0.05)) fail(`${g.ch} at S ${S}, opsz ${opsz} differs from the normal cut by ${outside.toFixed(2)} units outside the part the small cut redraws`);
				// The part it redraws opens with the gap, never by more than the brand's e does
				// (1.18 times the gap at most; the path data's own redraw at every weight and size).
				const opened = Math.max(...nums.map((v, i) => (i >= lo && i <= hi ? Math.abs(v - (g.at[k][i + 1] + (i % 2 ? 0 : shift))) : 0)));
				const allowed = (shift * 2) * OPENS_AT_MOST + 0.05;
				// ...and it does open: a redrawn stroke put back to the normal cut is a different small cut
				if (shift && !(opened >= shift * 2 * OPENS_AT_LEAST)) fail(`${g.ch} at S ${S}, opsz ${opsz} opens its redrawn stroke by only ${opened.toFixed(2)} units where the gap is ${(shift * 2).toFixed(2)}`);
				if (!(opened <= allowed)) fail(`${g.ch} at S ${S}, opsz ${opsz} opens its redrawn stroke by ${opened.toFixed(2)} units where the gap of ${(shift * 2).toFixed(2)} allows ${allowed.toFixed(2)}`);
			} else if (!(off <= 0.05)) fail(`${g.ch} at S ${S} is ${off.toFixed(2)} units from the same letter in the small cut (opsz ${opsz})`);
		});
	});
}

// The redrawn stroke opens the same way everywhere: the way it moved from the normal cut at one
// weight is the way it moved at the next weight and at the next size (a stroke that closed up
// where its neighbours opened is not the brand's small cut, however far it moved).
for (const g of glyphs) {
	if (!g.small) continue;
	const [lo, hi] = SMALL_MOVES[g.ch];
	const moved = g.small.map((rows) => rows.map((nums, k) => nums.slice(1 + lo, 2 + hi).map((v, i) => v - g.at[k][1 + lo + i])));
	const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
	moved.forEach((rows, si) =>
		rows.forEach((d, k) => {
			// (the largest size has not moved at all, and is held to the normal cut above)
			if (si === moved.length - 1) return;
			if (k && dot(d, rows[k - 1]) <= 0) fail(`${g.ch}'s redrawn stroke at S ${g.weights[k]}, opsz ${sizes[si]} does not open the way it does at S ${g.weights[k - 1]}`);
			if (si && dot(d, moved[si - 1][k]) <= 0) fail(`${g.ch}'s redrawn stroke at S ${g.weights[k]}, opsz ${sizes[si]} does not open the way it does at opsz ${sizes[si - 1]}`);
		}),
	);
}

// The path data also gives the letters at weights between the masters, straight from the brand's
// own drawing rules. Those are not written out, but they are a second opinion on the masters: a
// weight drawn between two masters has to land on what the brand drew there, number for number.
// BETWEEN names the ones this relies on. If the data stops giving one of them the run stops — a
// check that quietly had nothing to compare would vouch for masters nobody looked at.
const BETWEEN = [56, 72];
for (const S of BETWEEN)
	if (!(S > weights[0] && S < weights.at(-1)) || weights.includes(S)) fail(`S ${S} is no longer a weight between the masters ${weights}: nothing to hold them against`);
for (const g of glyphs) {
	const given = data.glyphs[g.ch]
		.filter((s) => s.opsz === NORMAL && s.corner === 100 && s.ebar === 4 && !g.weights.includes(s.S) && s.S > g.weights[0] && s.S < g.weights.at(-1))
		.map((s) => s.S);
	// (A letter carried at every weight the path data has no state between has nothing to be held
	// against here; its masters stand on the checks below and on the logo file.)
	for (const S of new Set([...BETWEEN.filter((v) => !g.weights.includes(v)), ...given])) {
		const s = state(g.ch, S, NORMAL);
		if (!s) fail(`the path data does not draw ${g.ch} at S ${S}, which the masters are held against`);
		const nums = [s.advance, ...(Array.isArray(s.commands) ? s.commands.flatMap((c) => c.slice(1)) : [])];
		const ours = drawn(g, S);
		if (!shaped(s, g.ops) || nums.length !== ours.length)
			fail(`${g.ch} at S ${S} does not have the commands of the masters`);
		const off = Math.max(...nums.map((v, k) => Math.abs(finite(v, `a number of ${g.ch} at S ${S}`) - ours[k])));
		if (!(off <= TOLERANCE)) fail(`${g.ch} drawn at S ${S} between its masters is ${off.toFixed(2)} units from the brand's own S ${S}`);
	}
}

// The small cut has the same weights between the masters, for every size. A letter that is only
// moved sideways there has to land, at those weights too, on its own normal-cut outline between
// its masters (within TOLERANCE) moved by half of what the advance gained; and the data has to
// give them (BETWEEN at least), or the copies would be checked at the masters only.
for (const g of glyphs) {
	if (g.small) continue;
	for (const opsz of sizes) {
		const given = data.glyphs[g.ch]
			.filter((s) => s.opsz === opsz && s.corner === 100 && s.ebar === 4 && !g.weights.includes(s.S) && s.S > g.weights[0] && s.S < g.weights.at(-1))
			.map((s) => s.S);
		for (const S of new Set([...BETWEEN, ...given])) {
			const s = state(g.ch, S, opsz);
			if (!s) fail(`the path data does not draw ${g.ch} at S ${S}, opsz ${opsz}, which the small cut is held against`);
			const ours = drawn(g, S);
			const shift = (finite(s.advance, `advance of ${g.ch}`) - ours[0]) / 2;
			// what the advance gains here is the small cut's gap at this size (one number for every letter)
			const gap = smallCut[sizes.indexOf(opsz)][1];
			if (Math.abs(shift * 2 - gap) > 0.05) fail(`${g.ch} at S ${S}, opsz ${opsz} gains ${(shift * 2).toFixed(2)} of advance where the small cut's gap is ${gap}`);
			// and against the normal cut the data itself gives at this weight, not only the masters' line
			const plain = state(g.ch, S, NORMAL);
			if (!plain) fail(`the path data does not draw ${g.ch} at S ${S}, opsz ${NORMAL}`);
			if (Math.abs(s.advance - plain.advance - gap) > 0.05) fail(`${g.ch} at S ${S}, opsz ${opsz} gains ${(s.advance - plain.advance).toFixed(2)} of advance over its own normal cut where the small cut's gap is ${gap}`);
			const nums = Array.isArray(s.commands) ? s.commands.flatMap((c) => c.slice(1)) : [];
			if (!shaped(s, g.ops) || nums.length !== ours.length - 1)
				fail(`${g.ch} at S ${S}, opsz ${opsz} does not have the commands of the masters`);
			// a letter the small cut only moves is its own normal cut at this weight moved sideways by
			// half the gap, to the hundredth (as at the masters), not only near the masters' line
			if (!shaped(plain, g.ops)) fail(`${g.ch} at S ${S}, opsz ${NORMAL} does not have the commands of the masters`);
			const own = plain.commands.flatMap((c) => c.slice(1));
			const half = (s.advance - plain.advance) / 2;
			const moved = Math.max(...nums.map((v, k) => Math.abs(finite(v, `a number of ${g.ch}`) - (finite(own[k], `a number of ${g.ch}`) + (k % 2 ? 0 : half)))));
			if (!(moved <= 0.05)) fail(`${g.ch} at S ${S}, opsz ${opsz} is ${moved.toFixed(2)} units from its own normal cut moved sideways by half the gap`);
			const off = Math.max(...nums.map((v, k) => Math.abs(finite(v, `a number of ${g.ch}`) - (ours[k + 1] + (k % 2 ? 0 : shift)))));
			if (!(off <= TOLERANCE)) fail(`${g.ch} at S ${S}, opsz ${opsz} is ${off.toFixed(2)} units from its normal cut drawn between the masters, moved sideways`);
		}
	}
}

// A letter carried at more weights than the four masters (the e) has them because one stretch of it
// does not move in a straight line between the masters — its curled lower stroke, the numbers
// WEIGHT_CURVED gives. Everything else of it, and its advance, has to land where the four masters
// put it, within TOLERANCE, at every weight it is carried at: the extra weights add the curl, nothing else.
const WEIGHT_CURVED = { e: [34, 56] };
/** How far the curled stroke may leave the masters' straight line (the brand's e: 3.41 at S 56). */
const CURL_REACH = 4;
for (const g of glyphs) {
	if (g.weights === weights) continue;
	const [lo, hi] = WEIGHT_CURVED[g.ch] ?? fail(`${g.ch} is carried at more weights than the masters, and the stretch that needs them is not said`);
	const masters = weights.map((S) => g.at[g.weights.indexOf(S)] ?? fail(`${g.ch} has no master at S ${S}`));
	g.weights.forEach((S, k) => {
		const ours = drawnFrom(masters, weights, S);
		const off = Math.max(...g.at[k].map((v, n) => (n >= 1 && n - 1 >= lo && n - 1 <= hi ? 0 : Math.abs(v - ours[n]))));
		if (!(off <= TOLERANCE)) fail(`${g.ch} at S ${S} is ${off.toFixed(2)} units from where the four masters put it outside its curled stroke`);
		const bend = Math.max(...g.at[k].map((v, n) => (n >= 1 && n - 1 >= lo && n - 1 <= hi ? Math.abs(v - ours[n]) : 0)));
		if (!(bend <= CURL_REACH)) fail(`${g.ch} at S ${S} curls ${bend.toFixed(2)} units away from the masters' line, more than the ${CURL_REACH} the brand's curl is known to`);
	});
}

// The logo file: one path per letter. It is the same word at the logo weight, so the outlines
// above, drawn at that weight and set side by side, have to trace it — the whole of every
// contour, inner ones too, within TOLERANCE — and have to paint the same ground: a contour that
// runs the other way round lies in the same place and still fills a letter's counter.
const logo = resolve(brand, 'dist/logo/betlab-wordmark-light.svg');
const svg = read(logo).replace(/^\uFEFF/, '');
// the paths are read as they stand, so nothing may move or clip them from outside
// — the file is exactly a root svg with a viewBox and one plain path per letter, nothing else
// (no style, nested svg, comment, group, clip or mask), or it stops here
if (!/^[ \t\n\r]*<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 [\d.]+ [\d.]+">([ \t\n\r]*<path fill="#17181b" d="[^"<>]+"\/>)+[ \t\n\r]*<\/svg>[ \t\n\r]*$/.test(svg))
	fail('the logo file is not just a root svg with a viewBox and one plain path per letter: a style, comment, group, clip, mask or nested svg could move or hide what is read as it stands');
const box = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(svg);
if (!box) fail('the logo file has no viewBox that starts at 0 0');
const all = [...svg.matchAll(/<path\b[^>]*>/g)];
const paths = [...svg.matchAll(/<path fill="#17181b" d="([Mm][^"]+)"\/>/g)].map((m) => m[1]);
if (paths.length !== WORD.length || all.length !== WORD.length)
	fail(`expected ${WORD.length} ink paths in the logo file and nothing else, found ${paths.length} of ${all.length}`);
const [width, height] = [positive(Number(box[1]), 'logo width'), positive(Number(box[2]), 'logo height')];
if (height !== ascender - descender) fail(`logo box ${height} is not the path data's ${ascender} above the baseline and ${-descender} below it`);

/** Steps a curve is walked in: close enough that the straight pieces stay well inside TOLERANCE. */
const STEPS = 24;
/** Where along a curve each coordinate turns round (the extremes lie there, not on the steps). */
const turns = (pts) => {
	const out = [];
	for (const k of [0, 1]) {
		const p = pts.map((q) => q[k]);
		const roots = [];
		if (p.length === 3) {
			const d = p[0] - 2 * p[1] + p[2];
			if (d) roots.push((p[0] - p[1]) / d);
		} else if (p.length === 4) {
			const a = -p[0] + 3 * p[1] - 3 * p[2] + p[3];
			const b = 2 * (p[0] - 2 * p[1] + p[2]);
			const c = p[1] - p[0];
			if (Math.abs(a) < 1e-12) {
				if (b) roots.push(-c / b);
			} else {
				const disc = b * b - 4 * a * c;
				if (disc >= 0) roots.push((-b + Math.sqrt(disc)) / (2 * a), (-b - Math.sqrt(disc)) / (2 * a));
			}
		}
		out.push(...roots.filter((t) => t > 0 && t < 1));
	}
	return out;
};
const curve = (pts, into) => {
	// pts: the start point and the control points, as [x, y] pairs (three for a quadratic, four for a cubic)
	const ts = [...Array.from({ length: STEPS }, (_, i) => (i + 1) / STEPS), ...turns(pts)].sort((a, b) => a - b);
	for (const t of ts) {
		let level = pts;
		while (level.length > 1) level = level.slice(1).map((p, i) => [level[i][0] + (p[0] - level[i][0]) * t, level[i][1] + (p[1] - level[i][1]) * t]);
		into.push(level[0]);
	}
};
/** A path as closed runs of points. `read` yields [command, numbers] with absolute coordinates. */
const trace = (commands, dx = 0) => {
	const runs = [];
	let run = null;
	let at = [0, 0];
	for (const [c, n] of commands) {
		if (c === 'M') {
			run = [[n[0] + dx, n[1]]];
			runs.push(run);
			at = run[0];
			continue;
		}
		if (!run) fail('a path draws before it moves');
		if (c === 'Z') {
			run.push(run[0]);
			at = run[0];
			continue;
		}
		const pts = [];
		if (c === 'H') pts.push([n[0] + dx, at[1]]);
		else if (c === 'V') pts.push([at[0], n[0]]);
		else for (let i = 0; i < n.length; i += 2) pts.push([n[i] + dx, n[i + 1]]);
		if (c === 'L' || c === 'H' || c === 'V') run.push(pts[0]);
		else curve([at, ...pts], run);
		at = pts.at(-1);
	}
	return runs;
};
const FILE_ARITY = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, Z: 0 };
const readFile = (d) => {
	const commands = [];
	for (const [, c, rest] of d.matchAll(/([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g)) {
		const step = FILE_ARITY[c];
		if (step === undefined) fail(`the logo file uses a path command this does not read: ${c}`);
		// Numbers the way the path grammar has them: white space (space, tab, line break) or one comma
		// between them, nothing else and no empty slot, read one at a time from the start.
		const NUMBER = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;
		const n = [];
		let at = 0;
		const skip = () => {
			while (at < rest.length && ' \t\n\r'.includes(rest[at])) at++;
		};
		skip();
		while (at < rest.length) {
			NUMBER.lastIndex = at;
			const m = NUMBER.exec(rest);
			if (!m) fail(`the logo file has something in a path that is not a number: ${c}${rest.slice(Math.max(0, at - 10), at + 10)}`);
			n.push(Number(m[0]));
			at = NUMBER.lastIndex;
			skip();
			if (rest[at] === ',') {
				at++;
				skip();
				if (at >= rest.length) fail(`the logo file has a comma with nothing after it: ${c}${rest.slice(-20)}`);
			}
		}
		if (n.some((v) => !Number.isFinite(v)) || (step ? n.length % step || !n.length : n.length)) fail(`the logo file has a malformed ${c}`);
		if (!step) commands.push([c, []]);
		// a command letter may be followed by several sets of numbers; after an M the rest are lines
		for (let i = 0; i < n.length; i += step) commands.push([c === 'M' && i ? 'L' : c, n.slice(i, i + step)]);
	}
	return commands;
};
const readDrawn = (g, nums) => {
	const commands = [];
	let k = 1;
	for (const c of g.ops) {
		commands.push([c, nums.slice(k, k + ARITY[c])]);
		k += ARITY[c];
	}
	return commands;
};
/** How far a point lies from the lines of `runs`. */
const distance = (runs, px, py) => {
	let near = Infinity;
	for (const run of runs)
		for (let i = 1; i < run.length; i++) {
			const [x0, y0] = run[i - 1];
			const [x1, y1] = run[i];
			const [ux, uy] = [x1 - x0, y1 - y0];
			const len = ux * ux + uy * uy;
			const t = len ? Math.min(1, Math.max(0, ((px - x0) * ux + (py - y0) * uy) / len)) : 0;
			near = Math.min(near, Math.hypot(px - (x0 + ux * t), py - (y0 + uy * t)));
		}
	return near;
};
/** The farthest any point of `a` lies from the lines of `b`. */
const reach = (a, b) => {
	let far = 0;
	for (const run of a) for (const [px, py] of run) far = Math.max(far, distance(b, px, py));
	return far;
};
/** How many times the contours wind round a point. Both the logo file and the page paint where it is not zero. */
const winding = (runs, px, py) => {
	let turns = 0;
	for (const run of runs)
		for (let i = 1; i < run.length; i++) {
			const [x0, y0] = run[i - 1];
			const [x1, y1] = run[i];
			const side = (x1 - x0) * (py - y0) - (px - x0) * (y1 - y0);
			if (y0 <= py) {
				if (y1 > py && side > 0) turns++;
			} else if (y1 <= py && side < 0) turns--;
		}
	return turns;
};
/**
 * Whether two sets of contours paint the same ground. The count of turns round a point changes
 * only on crossing a contour, so every painted or unpainted region lies along some contour: walk
 * all of them, of both sets, and ask on each side, a little way off, whether the two paint there.
 * The count itself is taken — not the way round a contour goes — so a contour that doubles back on
 * itself, or runs round twice, is seen for what it paints. What it cannot see is ground thinner
 * than twice OFF, which is inside what TOLERANCE lets the outlines differ by anyway.
 * Returns a point where they differ, or nothing.
 */
const OFF = TOLERANCE * 2;
const STRIDE = 8;
const differs = (a, b) => {
	let [asked, clear] = [0, 0];
	for (const runs of [a, b])
		for (const run of runs)
			for (let i = 1; i < run.length; i++) {
				const [x0, y0] = run[i - 1];
				const [ux, uy] = [run[i][0] - x0, run[i][1] - y0];
				const len = Math.hypot(ux, uy);
				if (!len) continue;
				const pieces = Math.ceil(len / STRIDE);
				for (let k = 0; k < pieces; k++) {
					const t = (k + 0.5) / pieces;
					for (const way of [1, -1]) {
						const [px, py] = [x0 + ux * t + (-uy / len) * OFF * way, y0 + uy * t + (ux / len) * OFF * way];
						asked++;
						// too near an outline of either to say which side of both it is on
						if (distance(a, px, py) <= TOLERANCE * 1.25 || distance(b, px, py) <= TOLERANCE * 1.25) continue;
						clear++;
						if ((winding(a, px, py) !== 0) !== (winding(b, px, py) !== 0)) return [px, py];
					}
				}
			}
	// corners and near-touching outlines drop some points; if most are dropped nothing was compared
	if (!(clear >= asked * 0.8 && clear >= 200)) fail(`only ${clear} of ${asked} points were clear of the outlines: what they paint could not be compared`);
	return null;
};
/**
 * Whether a set of contours is a sound letter on its own: every stretch of every contour is an edge
 * between painted and unpainted ground, wound round once. A contour that runs the wrong way, runs
 * over itself or runs round twice fails this, at whatever weight — which matters for the masters
 * the logo file cannot vouch for (it is drawn between two of them only).
 * Returns a point where it is not, or nothing.
 */
const unsound = (runs) => {
	let [asked, clear] = [0, 0];
	for (const run of runs)
		for (let i = 1; i < run.length; i++) {
			const [x0, y0] = run[i - 1];
			const [ux, uy] = [run[i][0] - x0, run[i][1] - y0];
			const len = Math.hypot(ux, uy);
			if (!len) continue;
			const pieces = Math.ceil(len / STRIDE);
			for (let k = 0; k < pieces; k++) {
				const t = (k + 0.5) / pieces;
				const [mx, my] = [x0 + ux * t, y0 + uy * t];
				const sides = [1, -1].map((way) => [mx + (-uy / len) * OFF * way, my + (ux / len) * OFF * way]);
				asked++;
				if (sides.some(([px, py]) => distance(runs, px, py) <= TOLERANCE * 1.25)) continue;
				clear++;
				const turns = sides.map(([px, py]) => Math.abs(winding(runs, px, py))).sort();
				if (turns[0] !== 0 || turns[1] !== 1) return [mx, my];
			}
		}
	if (!(clear >= asked * 0.8 && clear >= 100)) fail(`only ${clear} of ${asked} points were clear of the outlines: the contours could not be checked`);
	return null;
};
/** The way round a closed run goes: the sign of its area. */
const turn = (run) => {
	let twice = 0;
	for (let i = 1; i < run.length; i++) twice += run[i - 1][0] * run[i][1] - run[i][0] * run[i - 1][1];
	return Math.sign(twice);
};
// What the box and the part under it are made of: the units say the b, t and l stand from the top
// of the box (0) to the baseline (ascender), and only the round e goes below it, by exactly what
// the path data calls the descender — at every weight, in the normal cut and in every small size.
// The logo file's frame is checked against the sum of the two above, so these are what make the
// pair mean something.
const REACHES_BELOW = ['e'];
const REACH_TOL = 0.05;
/** The top and bottom of runs, along the curves themselves (a control point may lie beyond the outline). */
const checkReach = (ch, runs, what) => {
	const ys = runs.flat().map((p) => p[1]);
	const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
	if (!REACHES_BELOW.includes(ch) && Math.abs(bottom - ascender) > REACH_TOL) fail(`${what}: ${ch} ends at ${bottom}, not on the baseline (${ascender})`);
	if (REACHES_BELOW.includes(ch) && Math.abs(bottom - (ascender - descender)) > REACH_TOL)
		fail(`${what}: ${ch} reaches ${bottom} where the path data's descender puts it: ${ascender - descender}`);
	if ('btl'.includes(ch) && Math.abs(top) > REACH_TOL) fail(`${what}: ${ch} starts at ${top}, not at the top of the box (0)`);
};
for (const g of glyphs) {
	const rows = [...g.at, ...(g.small ?? []).flat()];
	for (const nums of rows) checkReach(g.ch, trace(readDrawn(g, nums)), 'a master');
	// and every other state the data draws the letter in (the weights between the masters, at each size)
	for (const s of data.glyphs[g.ch].filter((t) => t.corner === 100 && t.ebar === 4)) {
		if (!shaped(s, g.ops)) fail(`${g.ch} at S ${s.S}, opsz ${s.opsz} does not have the commands of the masters`);
		const what = `${g.ch} at S ${s.S}, opsz ${s.opsz}`;
		const runs = trace(readDrawn(g, [finite(s.advance, `advance of ${what}`), ...s.commands.flatMap((c) => c.slice(1)).map((v) => finite(v, `a number of ${what}`))]));
		checkReach(g.ch, runs, `${g.ch} at S ${s.S}, opsz ${s.opsz}`);
		// the ink stays inside its own advance, or it lands on a neighbour
		const xs = runs.flat().map((p) => p[0]);
		if (Math.min(...xs) < -REACH_TOL || Math.max(...xs) > s.advance + REACH_TOL)
			fail(`${g.ch} at S ${s.S}, opsz ${s.opsz} is inked from ${Math.min(...xs).toFixed(2)} to ${Math.max(...xs).toFixed(2)}, outside its advance ${s.advance}`);
	}
}

// Every master on its own, and its contours running the same way round at every weight: between
// two masters each number moves in a straight line, which only draws a letter if they agree.
for (const g of glyphs) {
	const ways = g.at.map((nums, k) => {
		const runs = trace(readDrawn(g, nums));
		const at = unsound(runs);
		if (at) fail(`${g.ch} at S ${g.weights[k]} is not a sound outline at ${at.map((v) => v.toFixed(1))}: a contour runs the wrong way round or over itself`);
		return runs.map(turn).join();
	});
	if (new Set(ways).size !== 1) fail(`${g.ch} has a contour that runs a different way round between weights`);
}

// Between two masters. Each may be a sound letter and the weight between them still collapse: it
// is drawn point by point, so the two have to pair up point for point — a master whose contour
// starts somewhere else, say, does not. Told three ways, none of which trusts the pairing itself:
// no point moves much farther than the two outlines are apart; the outline drawn part of the way
// lies that part of the way between them; and it is a sound letter too.
const apart = (a, b) => Math.max(reach(a, b), reach(b, a));
/** Two neighbouring states of one letter (numbers as in `at`): they pair up, and between them it stays a letter. */
const pairUp = (g, from, to, span) => {
	const [a, b] = [trace(readDrawn(g, from)), trace(readDrawn(g, to))];
	const gap = apart(a, b);
	let move = 0;
	for (let k = 1; k + 1 < from.length; k += 2) move = Math.max(move, Math.hypot(to[k] - from[k], to[k + 1] - from[k + 1]));
	if (move > gap * 1.5 + TOLERANCE)
		fail(`${span}: a point moves ${move.toFixed(1)} units where the outlines are ${gap.toFixed(1)} apart, so the two do not pair up point for point`);
	for (const t of [0.25, 0.5, 0.75]) {
		const mid = trace(readDrawn(g, from.map((v, k) => v + (to[k] - v) * t)));
		const [da, db] = [apart(mid, a), apart(mid, b)];
		if (da > gap * t * 1.25 + TOLERANCE || db > gap * (1 - t) * 1.25 + TOLERANCE)
			fail(`${span}: the outline drawn ${t * 100}% of the way lies ${da.toFixed(1)} and ${db.toFixed(1)} units from them, not between them`);
		const at = unsound(mid);
		if (at) fail(`${span}: the outline drawn ${t * 100}% of the way is not a sound letter at ${at.map((v) => v.toFixed(1))}`);
	}
};
for (const g of glyphs)
	for (let i = 1; i < g.weights.length; i++) pairUp(g, g.at[i - 1], g.at[i], `${g.ch} between S ${g.weights[i - 1]} and S ${g.weights[i]}`);

// The letters the small cut redraws (SMALL_REDRAWN) are held to the same as the normal cut, at
// every small size: each master a sound outline whose contours run the way the normal cut's do,
// and the weights, and the sizes, each pairing up point for point with a sound letter between
// them (pairUp: the page draws between them both ways). The brand's own weights at that size
// (40, 56, 72) would be a second opinion where they are not masters; for the e they are masters,
// so none is left (the letter's own weights are listed in MASTERS_OF). A size between two small
// sizes is a straight line between them, as the font draws it.
const SMALL_NAMES = SMALL_SIZES.map((v) => `opsz ${v}`);
for (const g of glyphs) {
	if (!g.small) continue;
	const normalWays = g.at.map((nums) => trace(readDrawn(g, nums)).map(turn).join()).join('|');
	g.small.forEach((rows, si) => {
		const ways = rows.map((nums, k) => {
			const runs = trace(readDrawn(g, nums));
			const at = unsound(runs);
			if (at) fail(`${g.ch} at S ${g.weights[k]}, ${SMALL_NAMES[si]} is not a sound outline at ${at.map((v) => v.toFixed(1))}: a contour runs the wrong way round or over itself`);
			return runs.map(turn).join();
		});
		if (ways.join('|') !== normalWays) fail(`${g.ch} at ${SMALL_NAMES[si]} has a contour that runs the other way round than in the normal cut`);
		const given = data.glyphs[g.ch].filter((s) => s.opsz === sizes[si] && s.corner === 100 && s.ebar === 4 && !g.weights.includes(s.S)).map((s) => s.S);
		for (const S of new Set([...BETWEEN.filter((v) => !g.weights.includes(v)), ...given])) {
			const s = state(g.ch, S, sizes[si]);
			const plain = state(g.ch, S, NORMAL);
			if (!s || !plain) fail(`the path data does not draw ${g.ch} at S ${S}, ${SMALL_NAMES[si]}, which the masters are held against`);
			const shift = (s.advance - plain.advance) / 2;
			const nums = Array.isArray(s.commands) ? s.commands.flatMap((c) => c.slice(1)).map((v, i) => finite(v, `a number of ${g.ch}`) - (i % 2 ? 0 : shift)) : [];
			const ours = drawnFrom(rows, g.weights, S).slice(1);
			if (!shaped(s, g.ops) || nums.length !== ours.length) fail(`${g.ch} at S ${S}, ${SMALL_NAMES[si]} does not have the commands of the masters`);
			const off = Math.max(...nums.map((v, k) => Math.abs(v - ours[k])));
			if (!(off <= TOLERANCE)) fail(`${g.ch} drawn at S ${S}, ${SMALL_NAMES[si]} between its masters is ${off.toFixed(2)} units from the brand's own`);
		}
	});
	// the weights, at each size, and the sizes, at each weight — both ways the page draws between them
	g.small.forEach((rows, si) => {
		for (let i = 1; i < g.weights.length; i++) pairUp(g, rows[i - 1], rows[i], `${g.ch} at ${SMALL_NAMES[si]} between S ${g.weights[i - 1]} and S ${g.weights[i]}`);
	});
	g.weights.forEach((S, k) => {
		for (let si = 1; si < g.small.length; si++) pairUp(g, g.small[si - 1][k], g.small[si][k], `${g.ch} at S ${S} between ${SMALL_NAMES[si - 1]} and ${SMALL_NAMES[si]}`);
	});
}

let x = 0;
let worst = 0;
[...WORD].forEach((ch, i) => {
	const g = glyphs[GLYPHS.indexOf(ch)];
	const nums = drawn(g, LOGO_WEIGHT);
	const [file, ours] = [trace(readFile(paths[i])), trace(readDrawn(g, nums), x)];
	checkReach(ch, file, `letter ${i + 1} of the logo file`);
	const name = `letter ${i + 1} (${ch})`;
	if (file.length !== ours.length) fail(`${name} has ${ours.length} contours, the logo file ${file.length}`);
	const taken = new Set();
	ours.forEach((run) => {
		// the contour of the logo file this one traces: the nearest, and no other of ours may claim it
		let [match, off] = [-1, Infinity];
		file.forEach((other, j) => {
			const d = Math.max(reach([run], [other]), reach([other], [run]));
			if (d < off) [match, off] = [j, d];
		});
		if (!(off <= TOLERANCE)) fail(`${name} lies ${off.toFixed(2)} units off the logo file`);
		if (taken.has(match)) fail(`${name} draws two contours where the logo file has one`);
		taken.add(match);
		worst = Math.max(worst, off);
	});
	const at = differs(ours, file);
	if (at)
		fail(`${name} paints differently from the logo file at ${at.map((v) => v.toFixed(1))}: a contour runs the wrong way round or over itself, so a counter fills or the letter empties`);
	x += nums[0];
});
if (Math.abs(x - width) > 0.01) fail(`the letters add up to ${x}, the logo file is ${width} wide`);

// Which revision the outlines come from. dist/ is not tracked, so this is the checkout's HEAD as
// it stands: the checkout must be clean (nothing changed, nothing new that is not ignored), and
// neither file read here may be older than that revision.
let commit = '';
try {
	const git = (...args) => execFileSync('git', ['-C', brand, ...args], { encoding: 'utf8' }).trim();
	commit = git('rev-parse', '--short', 'HEAD');
	if (git('status', '--porcelain')) fail('the brand checkout has changes that are not checked in');
	const since = Number(git('log', '-1', '--format=%ct'));
	for (const f of [logo, pathsFile])
		if (statSync(f).mtimeMs / 1000 < since) fail(`${f} is older than the checked-out revision: build the brand repository again`);
} catch {
	fail('the brand checkout is not a git repository');
}

const row = (nums) => `[${nums.map((v) => Math.round(v * 100) / 100).join(', ')}]`;
const body = `// Written by scripts/brand-sync.mjs from bet-lab/betlab-brand at ${commit}. Do not edit by hand:
// change the brand repository, build it, and run the script again.

/**
 * The betlab wordmark as the brand's font draws it (normal cut): the outline of each letter at the
 * font's weight masters, on a box ${ascender} units tall — the height of the b — with the round
 * e reaching ${-descender} below it. Between two masters every number moves in a straight line,
 * which is how the font itself draws a weight.
 */
export const wordmark = {
	/** The wordmark's box: from the top of the b and l down to the baseline. Sizes and clear space are told by it. */
	height: ${ascender},
	/** How far the outlines reach below that box (the round e), in the same units. The logo file is \`height + below\` tall. */
	below: ${-descender},
	/** Stroke weight (S) of the brand's logo files. */
	weight: ${LOGO_WEIGHT},
	/** The weights the outlines are given at. */
	weights: [${weights.join(', ')}],
	/** The word, letter by letter, as places in \`glyphs\`. */
	word: [${[...WORD].map((ch) => GLYPHS.indexOf(ch)).join(', ')}],
	/**
	 * Per letter: \`ops\` is its path commands (M and L take two numbers, C six, Z none); \`at\` holds,
	 * for each weight, the letter's advance and then the numbers of those commands in order. The
	 * outline is drawn from the letter's own origin, left sidebearing included, y downwards.
	 */
	glyphs: [
${glyphs.map((g) => `\t\t// ${g.ch}\n\t\t{\n\t\t\tops: '${g.ops}',${REACHES_BELOW.includes(g.ch) && descender < 0 ? `\n\t\t\t// it reaches under the box, by \`below\` (the page opens the clip under it, and under no other letter)\n\t\t\tunder: true,` : ''}${g.weights === weights ? '' : `\n\t\t\t// this letter's own weights (the font draws it at more than the four masters)\n\t\t\tweights: [${g.weights.join(', ')}],`}\n\t\t\tat: [\n${g.at.map((n) => `\t\t\t\t${row(n)}`).join(',\n')}\n\t\t\t]${
	g.small
		? `,\n\t\t\t// the outline at each small size (smallCut, in order), at each weight, as \`at\` gives it\n\t\t\tsmall: [\n${g.small.map((rows) => `\t\t\t\t[\n${rows.map((n) => `\t\t\t\t\t${row(n)}`).join(',\n')}\n\t\t\t\t]`).join(',\n')}\n\t\t\t]`
		: ''
}\n\t\t}`).join(',\n')}
	],
	/**
	 * The small cut: [wordmark height in px, what every gap between letters gains, in the units of
	 * the outlines]. Linear between rows, the first row below it, nothing from the last row up.
	 */
	smallCut: [
${smallCut.map(([h, g]) => `\t\t[${h}, ${g}]`).join(',\n')}
	]
} as const;
`;
writeFileSync(out, body);
console.log(
	`${out}\n  brand ${commit} · masters ${weights.join(' ')} · logo ${width} × ${height} (box ${ascender} + ${-descender} below) at S ${LOGO_WEIGHT}, traced within ${worst.toFixed(2)} units · small cut ${JSON.stringify(smallCut)}`
);
