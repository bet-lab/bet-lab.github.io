// Some places can be shown in more than one way, and the address picks one (…?prob=act).
// Without the key a place shows its first way. The pages are written out ahead of time, without a
// query, so they open on the first ways; in the browser the query is read after each navigation,
// and the stills, the links from page to page and the drawn places follow it.
import type { TopicId } from '#lib/site/topics.js';

export type Reading = {
	readonly key: string;
	readonly first: string;
	readonly all: readonly string[];
	/** the ways whose area page opens on a view of its own (places.ts `head`), with stills of its own */
	readonly heads?: readonly string[];
	/** how a wide still is cropped in a frame narrower than it, per way, on the landing's stand and at the head of the
	 *  area's page (with the head's own stills); about its middle unless told */
	readonly crop?: { readonly stage?: Readonly<Record<string, Crop>>; readonly head?: Readonly<Record<string, Crop>> };
};
/** `at`: a horizontal object-position (%) in a landscape frame (a portrait one keeps the middle). `span`: where the
 *  chart reaches across the still (shares of its width) — the crop keeps all of it where the frame allows, and
 *  where it does not, its far end (the futures) before its start, whatever the frame's shape */
export type Crop = { readonly at: number } | { readonly span: readonly [number, number] };

export const READINGS: Partial<Record<TopicId, Reading>> = {
	probabilistic: {
		key: 'prob',
		first: 'b',
		all: ['b', 'forecast', 'act', 'branch', 'centred', 'across', 'block'],
		heads: ['forecast', 'act', 'branch', 'centred', 'across', 'block'],
		// forecast · act · branch keep their far end in a landscape frame, as they did; the charts of the three layouts
		// of `spread` as they stand in the stills (bench renders at 1440×792, the faint futures included)
		crop: {
			stage: { forecast: { at: 100 }, act: { at: 100 }, branch: { at: 100 }, centred: { span: [0.375, 0.72] }, across: { span: [0.087, 0.913] }, block: { span: [0.28, 0.721] } },
			head: { forecast: { at: 100 }, act: { at: 100 }, branch: { at: 100 }, centred: { span: [0.426, 0.768] }, across: { span: [0.425, 0.959] }, block: { span: [0.371, 0.9] } }
		}
	}
};

/** The query of the open address, as the browser last read it. */
export const asked = $state({ search: '' });

/** The way an area's place is shown (null: it has only the one). */
export function readingOf(id: TopicId, search: string = asked.search): string | null {
	const r = READINGS[id];
	if (!r) return null;
	const v = new URLSearchParams(search).get(r.key);
	return v && r.all.includes(v) ? v : r.first;
}

/** The part of the query that picks the ways of the places ('?prob=act', or ''), which links keep. */
export function keep(search: string = asked.search): string {
	const from = new URLSearchParams(search);
	const out = new URLSearchParams();
	for (const r of Object.values(READINGS)) {
		const v = from.get(r.key);
		if (v && v !== r.first && r.all.includes(v)) out.set(r.key, v);
	}
	const q = out.toString();
	return q ? `?${q}` : '';
}
