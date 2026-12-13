// Where the plates' pictures are. Every page of the site reaches them by an absolute address, so the
// same plate can stand on the landing and at the head of an inner page.
import { asset } from '$app/paths';
import type { PlateId } from './world.js';

/** `asset` is typed by the files of the checkout; the pictures are not in the repository. */
const file = asset as unknown as (path: string) => string;

/** The pieces of glass the three newer fields stand on. */
export type Pieces = 'now' | 'a' | 'b' | 'c';
export const PIECES: Pieces[] = ['now', 'a', 'b', 'c'];

/** Which picture stands in each place on the wall: `<folder>/<name>`. */
const BASE: Record<PlateId, string> = {
	hero: 'object-v2/hero',
	mol: 'object-v2/mol',
	heat: 'object-v2/energy',
	forecast: 'object-v2/bayes',
	ml: 'object-v2/ml',
	mpc: 'object-v2/sim',
	path: 'object-v2/path',
	end: 'object-v2/end'
};

const SETS: Record<Exclude<Pieces, 'now'>, Partial<Record<PlateId, string>>> = {
	a: { heat: 'object-v2/energy', forecast: 'object-site/forecast-a', mpc: 'object-site/mpc-a' },
	b: { heat: 'object-site/heat-b', forecast: 'object-site/forecast-b', mpc: 'object-site/mpc-b' },
	c: { heat: 'object-site/heat-b', forecast: 'object-site/forecast-b', mpc: 'object-site/mpc-b' }
};

export const pictureOf = (id: PlateId, pieces: Pieces = 'now') =>
	(pieces === 'now' ? undefined : SETS[pieces][id]) ?? BASE[id];

export const plateSrc = (
	id: PlateId,
	kind: 'lit' | 'dark',
	width: number,
	pieces: Pieces = 'now'
) => file(`sites/dartwork/media/${pictureOf(id, pieces)}-${kind}-${width}.webp`);

export type PlateSource = (id: PlateId, kind: 'lit' | 'dark', width: number) => string;

/** Every plate has the same pixel shape. */
export const PLATE_W = 2864;
export const PLATE_H = 1618;
