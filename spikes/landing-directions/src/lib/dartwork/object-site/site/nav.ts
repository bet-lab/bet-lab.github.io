// The three ways the site's pages can be arranged. Every root has the same landing; what differs
// is which pages stand under it, what the head line lists, and where a field is read about.
import { getContext, setContext } from 'svelte';
import { resolve } from '$app/paths';
import { FIELDS, type Field } from '../content.js';

export type SiteId = 'a' | 'b' | 'c';

export type MenuItem = {
	label: string;
	/** The page under the root ('fields/'). */
	path: string;
	/** Opens the panel of the five fields instead of leaving the page at once. */
	panel?: boolean;
};

export type SiteSpec = {
	id: SiteId;
	/** The address of the landing, with the trailing slash. */
	root: string;
	/** The names on the head line, left to right; Contact stands apart on the right. */
	menu: MenuItem[];
	/** Each field has a page of its own (otherwise it is a section of the Fields page). */
	fieldPages: boolean;
	/** The second column of the sitemap in the foot. */
	company: MenuItem[];
};

const CONTACT: MenuItem = { label: 'Contact', path: 'contact/' };

export const SITES: Record<SiteId, SiteSpec> = {
	a: {
		id: 'a',
		root: '/sites/dartwork/object-site/',
		menu: [
			{ label: 'Fields', path: 'fields/', panel: true },
			{ label: 'About', path: 'about/' },
			{ label: 'Works', path: 'works/' }
		],
		fieldPages: true,
		company: [
			{ label: 'About', path: 'about/' },
			{ label: 'Works', path: 'works/' },
			CONTACT
		]
	},
	b: {
		id: 'b',
		root: '/sites/dartwork/object-site-b/',
		menu: [
			{ label: 'Fields', path: 'fields/' },
			{ label: 'About', path: 'about/' },
			{ label: 'Works', path: 'works/' }
		],
		fieldPages: false,
		company: [
			{ label: 'About', path: 'about/' },
			{ label: 'Works', path: 'works/' },
			CONTACT
		]
	},
	c: {
		id: 'c',
		root: '/sites/dartwork/object-site-c/',
		menu: [
			{ label: 'Fields', path: 'fields/' },
			{ label: 'Approach', path: 'approach/' },
			{ label: 'Works', path: 'works/' },
			{ label: 'About', path: 'about/' }
		],
		fieldPages: false,
		company: [
			{ label: 'Approach', path: 'approach/' },
			{ label: 'Works', path: 'works/' },
			{ label: 'About', path: 'about/' },
			CONTACT
		]
	}
};

export { CONTACT };

/** `resolve` is typed by the app's own routes; these addresses are built from data. */
const address = resolve as unknown as (path: string) => string;

export type Site = {
	spec: SiteSpec;
	/** The address of a page under the root ('' is the landing; a '#…' may follow the path). */
	to: (path?: string) => string;
	/** Where a field is read about: its own page, or its section of the Fields page. */
	fieldHref: (field: Field) => string;
};

export const makeSite = (spec: SiteSpec): Site => {
	const to = (path = '') => {
		const [page, hash] = path.split('#');
		return address(`${spec.root}${page}`) + (hash ? `#${hash}` : '');
	};
	return {
		spec,
		to,
		fieldHref: (field) => (spec.fieldPages ? to(`fields/${field.slug}/`) : to(`fields/#${field.slug}`))
	};
};

const KEY = Symbol('dartwork-object-site');
export const setSite = (site: Site) => setContext(KEY, site);
export const getSite = () => getContext<Site>(KEY);

export const fieldBySlug = (slug: string) => FIELDS.find((f) => f.slug === slug);
