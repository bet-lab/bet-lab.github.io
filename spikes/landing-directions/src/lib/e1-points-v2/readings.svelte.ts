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
	/** where a wide still is cropped in a frame narrower than it — its horizontal object-position (%) in a
	 *  landscape frame and in a portrait one, 50 unless told — per way, on the landing's stand and at the head of
	 *  the area's page (with the head's own stills). Each pair keeps the chart whole as far as the frame allows,
	 *  and where it cannot, its far end (the futures) before its start (the past) */
	readonly at?: { readonly stage?: Readonly<Record<string, Crop>>; readonly head?: Readonly<Record<string, Crop>> };
};
/** [in a landscape frame, in a portrait one] */
export type Crop = readonly [number, number];

export const READINGS: Partial<Record<TopicId, Reading>> = {
	probabilistic: {
		key: 'prob',
		first: 'b',
		all: ['b', 'forecast', 'act', 'branch', 'centred', 'across', 'block'],
		heads: ['forecast', 'act', 'branch', 'centred', 'across', 'block'],
		// forecast · act · branch keep their far end in a landscape frame and the middle in a portrait one, as
		// they did; the three layouts of `spread` are set from where their charts stand in the stills
		at: {
			stage: { forecast: [100, 50], act: [100, 50], branch: [100, 50], centred: [50, 57], across: [72, 86], block: [50, 56] },
			head: { forecast: [100, 50], act: [100, 50], branch: [100, 50], centred: [50, 66], across: [94, 94], block: [80, 82] }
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
