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
	/** where a wide still is cropped in a landscape frame narrower than it — its horizontal object-position (%),
	 *  50 unless told — per way, on the landing's stand and at the head of the area's page (with the head's own
	 *  stills): a chart whose far end stands near the right edge keeps that end (100); one that stands between
	 *  the middle and that edge is kept whole down to a square frame */
	readonly at?: { readonly stage?: Readonly<Record<string, number>>; readonly head?: Readonly<Record<string, number>> };
};

export const READINGS: Partial<Record<TopicId, Reading>> = {
	probabilistic: {
		key: 'prob',
		first: 'b',
		all: ['b', 'forecast', 'act', 'branch', 'centred', 'across', 'block'],
		heads: ['forecast', 'act', 'branch', 'centred', 'across', 'block'],
		at: {
			stage: { forecast: 100, act: 100, branch: 100, across: 100 },
			head: { forecast: 100, act: 100, branch: 100, across: 94, block: 80 }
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
