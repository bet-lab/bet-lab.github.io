// What every part of this site shares: the language of the page, how to reach its pages, and where
// its pictures are. The English version is at /sites/betlab/e1-points-v2/, the Korean one under ko/.
import { getContext, setContext } from 'svelte';
import { asset, resolve } from '$app/paths';
import type { Lang, TopicId } from '#lib/site/topics.js';
import { READINGS, readingOf, type Crop } from './readings.svelte.js';

export const ROOT = '/sites/betlab/e1-points-v2/';
const KEY = Symbol('e1-points-v2');

/** `resolve` is typed by the app's own routes; these addresses are built from data. */
const address = resolve as unknown as (path: string) => string;

export type Site = {
	readonly lang: Lang;
	/**
	 * The address of a page of the site in the current language ('' is the landing). It keeps the
	 * part of the query that picks the ways of the places, and adds the given terms.
	 */
	to: (path?: string, terms?: Record<string, string>) => string;
	/** The page under the site's root that is open, without the language ('research/', ''). */
	readonly path: string;
	/** The query of the open address ('?area=…', or ''), which the other language's link keeps. */
	readonly search: string;
};

/** The language and the page of an address inside the site. */
export const read = (pathname: string): { lang: Lang; path: string } => {
	const at = pathname.indexOf(ROOT);
	const rest = at < 0 ? '' : pathname.slice(at + ROOT.length);
	const ko = rest === 'ko' || rest.startsWith('ko/');
	return { lang: ko ? 'ko' : 'en', path: ko ? rest.slice(3) : rest };
};

export const addressOf = (lang: Lang, path = '') => address(`${ROOT}${lang === 'ko' ? 'ko/' : ''}${path}`);

export const setSite = (site: Site) => setContext(KEY, site);
export const getSite = () => getContext<Site>(KEY);

/** `asset` is typed by the files of the checkout; the pictures are not in the repository. */
const file = asset as unknown as (path: string) => string;

/** A file of the site's pictures. */
export const media = (name: string) => file(`sites/betlab/e1-points-v2/media/${name}`);

/**
 * The still picture of an area's place: the small upright one, the wide one, the tall one. A place
 * shown another way than its first has its own (…-probabilistic-act.webp); `head`: the one for the head of
 * the area's page, which some ways show from a view of their own (head-tall-probabilistic-act.webp).
 */
export const still = (id: TopicId, cut: 'door' | 'wide' | 'tall', head = false) => {
	const v = readingOf(id);
	const own = head && cut !== 'door' && !!v && !!READINGS[id]?.heads?.includes(v);
	return media(`${own ? 'head-' : ''}${cut}-${id}${v && v !== READINGS[id]?.first ? `-${v}` : ''}.webp`);
};

/** The shape of every wide still (1920 × 1056). */
export const WIDE = 1920 / 1056;

/** How a wide still of a place is cropped (readings.svelte.ts `crop`), or nothing for its middle. */
export const cropOf = (id: TopicId, head = false): Crop | undefined => {
	const v = readingOf(id);
	if (!v) return undefined;
	const own = head && !!READINGS[id]?.heads?.includes(v);
	return READINGS[id]?.crop?.[own ? 'head' : 'stage']?.[v];
};

/** Where a wide still of a place that is cropped by its chart (`span`) stands in a frame of this size: how far its
 *  left part is cut off (px), and the least that can be — its far end kept, and the frame still covered. */
const stillAt = (c: Crop, box: { w: number; h: number }) => {
	// the still as cover draws it (as wide as the frame or as tall, whichever is more), moved as little from its
	// middle as keeps the chart whole, and where it cannot, so far that its far end stays
	if (!('span' in c)) return null;
	const iw = Math.max(box.w, box.h * WIDE), least = Math.max(0, c.span[1] * iw - box.w);
	return { x: Math.max(least, Math.min((iw - box.w) / 2, c.span[0] * iw)), least };
};

/** The object-position of a wide still of a place in a frame of this size ('' for its middle); `nudge`: px the
 *  picture moves right, as the dots' view does where its chart keeps clear of the words (frameOf; never more than
 *  `stillSlack` gives). */
export const stillCrop = (id: TopicId, head: boolean, box: { w: number; h: number }, nudge = 0) => {
	const c = cropOf(id, head);
	if (!c) return '';
	if ('at' in c) return box.w >= box.h && c.at !== 50 ? `${c.at}% 50%` : '';
	const s = stillAt(c, box)!;
	return `${(-Math.max(s.least, s.x - nudge)).toFixed(1)}px 50%`;
};

/** Where the whole wide still of a place's stage lies in a frame of this size (px from the frame's corner), as
 *  `stillCrop` places it with no nudge — for a view that goes further than the crop can follow (Stage `far`),
 *  which draws the still uncut there and moves it, so that what the crop would leave out comes in with it. */
export const stillRect = (id: TopicId, box: { w: number; h: number }) => {
	const iw = Math.max(box.w, box.h * WIDE), ih = iw / WIDE, c = cropOf(id, false);
	const s = c && 'span' in c ? stillAt(c, box) : null;
	const x = s ? -Math.max(s.least, s.x) : c && 'at' in c && box.w >= box.h ? ((box.w - iw) * c.at) / 100 : (box.w - iw) / 2;
	return { x, y: (box.h - ih) / 2, w: iw, h: ih };
};

/** How far right the wide still of a place's stage can move in a frame of this size (0 for one that is not cropped
 *  by its chart): the dots' view moves no further, so that the two stay together. */
export const stillSlack = (id: TopicId, box: { w: number; h: number }) => {
	const c = cropOf(id, false), s = c && stillAt(c, box);
	return s ? s.x - s.least : 0;
};

/** Where a tool of the lab stands on the Software page (the head line's Software panel links there). */
export const toolId = (name: string) => `tool-${name.toLowerCase()}`;

// Every move the reader makes counts here: a press of a link (Shell), a step back or forward, a choice
// that changes the page (an area of the publications, a group of the people). A press that waits for its
// page acts only if no move came after it.
let moves = 0;
/** Counts a move and returns its number. */
export const moved = () => ++moves;
/** Whether the move numbered `n` is still the last one. */
export const lastMove = (n: number) => n === moves;

/** The name a picture takes while it moves from a door to the head of its area's page. */
export const SCENE = 'e1v2-scene';

// The picture of the door that was pressed, and where its link leads. It only takes the name once a
// transition to that place really starts (depart); a press that goes nowhere new (the area whose page is
// open), or a way somewhere else that comes first (a step back), leaves every name as it was.
let from: { pic: HTMLElement; to: string } | null = null;
const placeOf = (url: URL) => url.pathname + url.search;

/**
 * Called by Shell when it takes a press on a link, before the way starts: a door's picture is the one
 * that travels, a link without one names none. (A handler on the door itself could run only after the
 * way has reached its transition, as the browser may finish Shell's first steps in between.)
 */
export const carry = (a: HTMLAnchorElement) => {
	const pic = a.querySelector<HTMLElement>('[data-e1v2-pic]');
	from = pic ? { pic, to: placeOf(new URL(a.href)) } : null;
};

/** A navigation that does not animate drops the pressed door. */
export const forget = () => {
	from = null;
};

/**
 * Names the pressed door's picture as the one that leaves with this page, if this way goes where the
 * door leads, and the head of an area's
 * page (which holds the name by style) stands down meanwhile. The returned call gives the names back,
 * whether the transition ran, was skipped or failed.
 */
export const depart = (to: URL | undefined) => {
	const pic = from && from.pic.isConnected && to && placeOf(to) === from.to ? from.pic : null;
	from = null;
	if (!pic) return () => {};
	const heads = [...document.querySelectorAll<HTMLElement>('[data-e1v2-hero]')];
	for (const el of heads) el.style.viewTransitionName = 'none';
	pic.style.viewTransitionName = SCENE;
	return () => {
		pic.style.viewTransitionName = '';
		for (const el of heads) el.style.viewTransitionName = '';
	};
};
