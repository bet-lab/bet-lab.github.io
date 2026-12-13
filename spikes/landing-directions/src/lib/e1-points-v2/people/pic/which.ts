// Which form of the picture frame the address asks for (…/people/?pic=b), and the link that keeps it. Read by the site's
// frame (Shell `to`) without the forms' styles, which only the People pages load (pic.svelte.ts).
import { asked } from '../../readings.svelte.js';

export const PICS = ['a', 'b', 'c', 'd', 'e'] as const;
export type Pic = (typeof PICS)[number];
const KEY = 'pic';

/** The form the address asks for, or null for the frame as it is. */
export const picOf = (search: string = asked.search): Pic | null => {
	const v = new URLSearchParams(search).get(KEY);
	return v && (PICS as readonly string[]).includes(v) ? (v as Pic) : null;
};

/** Keeps the form in a link to another page of the site. */
export const keepPic = (query: URLSearchParams, search: string = asked.search) => {
	const v = picOf(search);
	if (v) query.set(KEY, v);
};
