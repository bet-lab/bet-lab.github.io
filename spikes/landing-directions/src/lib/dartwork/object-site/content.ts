// Copy and facts for the site. Facts (the open-source tools) come from the company's own site
// content. The five fields are named as the company names them.

import type { PlateId } from './world.js';

export const EMAIL = 'contact@dartwork.io';

export const NAV = [
	{ label: 'Fields', href: '#fields' },
	{ label: 'About', href: '#path' }
] as const;

export type FieldId = 'mol' | 'heat' | 'forecast' | 'ml' | 'mpc';

export type Field = {
	plate: FieldId;
	/** The field's address under fields/. */
	slug: string;
	name: string;
	line: string;
};

export const FIELDS: Field[] = [
	{
		plate: 'mol',
		slug: 'molecular-chemistry',
		name: 'Molecular chemistry',
		line: 'Simulate how molecules meet a material, and find the structure that holds the one you want.'
	},
	{
		plate: 'heat',
		slug: 'thermodynamics-heat-transfer',
		name: 'Thermodynamics · Heat transfer',
		line: 'Heat followed through a system: where it enters, where it is handed over, and what leaves unused.'
	},
	{
		plate: 'forecast',
		slug: 'probabilistic-forecasting',
		name: 'Probabilistic forecasting',
		line: 'Bayesian forecasts that carry their uncertainty, and tighten as new data arrives.'
	},
	{
		plate: 'ml',
		slug: 'machine-learning-ai',
		name: 'Machine learning · AI',
		line: 'Models that learn where the data is, and carry what they learned to where there is none.'
	},
	{
		plate: 'mpc',
		slug: 'model-predictive-control',
		name: 'Model predictive control',
		line: 'Control that looks ahead: plan the coming hours, act, measure, and plan again.'
	}
];

export const STEPS = [
	{ x: 0.23, title: 'Define the question', line: 'We start by deciding what to solve.' },
	{
		x: 0.5,
		title: 'Experiment and compute',
		line: 'Hypothesis, experiment, computation, through to a conclusion.'
	},
	{
		x: 0.77,
		title: 'Run in the field',
		line: 'Delivered as software and systems that run in the field.'
	}
] as const;

export const TOOLS = [
	{ name: 'dartwork-mpl', license: 'MIT', href: 'https://mpl.dartwork.io/' },
	{ name: 'Limn', license: 'AGPL-3.0', href: 'https://github.com/dartworklabs/limn' }
] as const;

/** What each picture shows, keyed by the picture (a place on the wall can hold another one). */
export const PICTURE_ALT: Record<string, string> = {
	'object-v2/hero':
		'A glass rod lying on a dark studio floor: rough cast glass full of bubbles at one end, polished optical glass along its length, a machined titanium collar at the other end. A thin beam of white light enters the rough end, splits into a spectrum inside the glass, and leaves the collar as a single white beam.',
	'object-v2/mol':
		'A ball-and-stick molecular model built from glass spheres joined by thin metal rods. The beam of light passes through the spheres and leaves small spectra on the floor.',
	'object-v2/energy':
		'A long slab of glass with a metal pipe set through its middle. Fine streamlines inside the glass bend around the pipe, and the light turns from cool blue on one side to amber on the other.',
	'object-v2/bayes':
		'A block of clear glass on a dark studio floor. Inside it float three clouds of nested contour rings along the beam of light: the first wide and faint, the last narrow and bright.',
	'object-v2/ml':
		'Five thin panes of glass standing in a row on a metal rail. Between each pair of panes the beam of light fans out into fine rays that cross and meet again at the next pane.',
	'object-v2/sim':
		'A tapering piece of glass cut into triangular facets, coarse at its wide end and finer and finer toward the point, where the beam of light leaves it.',
	'object-v2/path':
		'Three pieces of glass in a row along the beam of light: a rough cast lump, a lump half cut into a polished block, and a finished prism held in a titanium mount that throws a spectrum onto the floor.',
	'object-v2/end':
		'A single lump of rough, uncut glass on the dark floor. The beam of light reaches it and ends inside it; beyond it the studio is dark.'
};

export const fieldOf = (id: PlateId) => FIELDS.find((f) => f.plate === id);
