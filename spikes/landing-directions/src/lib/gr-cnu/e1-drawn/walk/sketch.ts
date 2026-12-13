// The pencil lines. Each sheet is drawn in the coordinates of the picture it lies on, in units of
// half the picture's pixels (1360 × 765 for every still), so a line sits on the wall, the window or
// the roof it is about at any size of screen. The opening sheet is drawn on the tracing paper in the
// studio window and comes back at dusk; the five sheets are laid over the five buildings.
//
// Strokes are listed in the order the hand draws them. `dash` strokes are construction lines (the
// sun, the air, the water): they come in by fading rather than by being drawn along.

export type Stroke = { d: string; dash?: boolean };
export type Paper = { x: number; y: number; w: number; h: number; rot: number };
export type Sheet = { paper?: Paper; strokes: Stroke[]; /** a region of warm ground, filled faintly */ warm?: string };

const f = (n: number) => Math.round(n * 10) / 10;

/** A zig-zag between two points, the way insulation is hatched in a section. */
function zig(x1: number, y1: number, x2: number, y2: number, amp: number, step: number) {
	const len = Math.hypot(x2 - x1, y2 - y1);
	const ux = (x2 - x1) / len;
	const uy = (y2 - y1) / len;
	const n = Math.max(2, Math.round(len / step));
	let d = `M${f(x1)} ${f(y1)}`;
	for (let i = 1; i <= n; i++) {
		const t = (i / n) * len;
		const side = i === n ? 0 : i % 2 ? 1 : -1;
		d += ` L${f(x1 + ux * t - uy * amp * side)} ${f(y1 + uy * t + ux * amp * side)}`;
	}
	return d;
}

/** A short wavy stroke, the way heat or wind is drawn. */
function wave(x: number, y: number, dx: number, dy: number, bends: number, amp: number) {
	const len = Math.hypot(dx, dy);
	const ux = dx / len;
	const uy = dy / len;
	let d = `M${f(x)} ${f(y)}`;
	for (let i = 0; i < bends; i++) {
		const a = (i + 0.5) / bends;
		const b = (i + 1) / bends;
		const side = i % 2 ? -1 : 1;
		d += ` Q${f(x + dx * a - uy * amp * side)} ${f(y + dy * a + ux * amp * side)} ${f(x + dx * b)} ${f(y + dy * b)}`;
	}
	return d;
}

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
const line = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1} L${x2} ${y2}`;
/** An arc from the point at distance r along one ray from (cx, cy) to the same distance along another. */
function angle(cx: number, cy: number, ax: number, ay: number, bx: number, by: number, r: number) {
	const la = Math.hypot(ax - cx, ay - cy);
	const lb = Math.hypot(bx - cx, by - cy);
	const p = [cx + ((ax - cx) / la) * r, cy + ((ay - cy) / la) * r];
	const q = [cx + ((bx - cx) / lb) * r, cy + ((by - cy) / lb) * r];
	return `M${f(p[0])} ${f(p[1])} A${r} ${r} 0 0 0 ${f(q[0])} ${f(q[1])}`;
}

/** Fins standing in front of a window wall seen in perspective, with the tilt marked on each. */
function fins() {
	const out: Stroke[] = [];
	for (let x = 590; x <= 1262; x += 42) {
		const u = (x - 560) / 710;
		const top = 168 - 78 * u;
		const bottom = 428 + 26 * u;
		out.push({ d: `M${f(x)} ${f(top)} L${f(x)} ${f(bottom)} M${f(x - 7)} ${f((top + bottom) / 2 + 6)} L${f(x + 7)} ${f((top + bottom) / 2 - 6)}` });
	}
	return out;
}

/** An air grille in a wall: its frame and its blades. */
const grille = (x: number, y: number, w: number, h: number) =>
	`${rect(x, y, w, h)} M${x + 4} ${f(y + h * 0.3)} H${x + w - 4} M${x + 4} ${f(y + h * 0.5)} H${x + w - 4} M${x + 4} ${f(y + h * 0.7)} H${x + w - 4}`;

/** Under a pair of grilles, the two airs crossing: the heat of one handed to the other. */
const crossing = (x1: number, x2: number, y: number) =>
	`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 22} ${x2} ${y} M${x1} ${y + 16} Q${(x1 + x2) / 2} ${y - 6} ${x2} ${y + 16}`;

/** Grass drawn as short strokes along a bed. */
function tufts(points: [number, number][]) {
	return points.map(([x, y]) => `M${x - 6} ${y} L${x - 2} ${y - 12} M${x} ${y} L${x + 1} ${y - 15} M${x + 6} ${y} L${x + 3} ${y - 11}`).join(' ');
}

/**
 * The opening sheet, on the tracing paper in the studio window (coordinates of the window picture).
 * Five bundles over the five things the walk will meet: the sun's two angles on the house's eave,
 * the insulation along its wall and slab, the air's loop through the building on the right, the
 * panel's tilt on its roof under the sun's path, and the wind and the rain down the lane.
 */
export const PLAN: Sheet = {
	strokes: [
		{ d: line(548, 584, 1098, 584) },
		{ d: `M600 196 L636 368 M540 300 L636 368 ${angle(636, 368, 600, 196, 540, 300, 40)}` },
		{ d: `${zig(625, 372, 625, 468, 5, 7)} M690 437 H878 M690 443 H878` },
		{ d: `M720 250 Q880 150 1080 232`, dash: true },
		{ d: `M985 418 L1042 396 M1042 396 L1042 418 ${angle(985, 418, 1042, 396, 1040, 418, 22)}` },
		{ d: `M1012 562 V482 H1092 V542 ${rect(1032, 502, 38, 38)} M1032 502 L1070 540 M1070 502 L1032 540` },
		{ d: `${wave(944, 444, -10, 100, 4, 6)} ${wave(964, 452, -8, 104, 4, 6)}`, dash: true },
		{ d: `M904 562 Q880 580 858 596`, dash: true }
	]
};

/** One sheet for each building, over the picture of it as it stands now. */
export const FIELDS: Sheet[] = [
	// 빌딩피직스 — the multi-family house: heat leaking along the balcony slab, the insulation
	// wrapped round the slab's edge and up the wall, the windows set deeper in the thicker wall
	{
		paper: { x: 676, y: 262, w: 640, h: 372, rot: -0.6 },
		strokes: [
			{ d: `${wave(770, 594, 0, 30, 3, 5)} ${wave(900, 594, 0, 30, 3, 5)} ${wave(1040, 594, 0, 30, 3, 5)} ${wave(1170, 594, 0, 30, 3, 5)}`, dash: true },
			{ d: `M700 543 H1302 M700 594 H1302 ${zig(702, 568, 1300, 568, 18, 16)}` },
			{ d: `M1236 300 V543 M1250 300 V594 ${zig(1243, 302, 1243, 590, 5, 12)}` },
			{ d: `${rect(700, 322, 280, 175)} M700 322 L712 332 M980 322 L968 332` },
			{ d: `${rect(1052, 327, 158, 143)} M1052 327 L1062 337 M1210 327 L1200 337` },
			{ d: `M690 332 H1300 M690 460 H1300`, dash: true }
		]
	},
	// 건축 열환경 — the small library: the low sun reaching deep across the tables, the fins outside
	// the glass that turn with the sun, and a seat along the window
	{
		paper: { x: 540, y: 70, w: 772, h: 500, rot: 0.5 },
		strokes: [
			{ d: `M1292 140 L860 520 M1292 200 L930 522 M1292 262 L1000 524`, dash: true },
			...fins(),
			{ d: `M550 415 L1300 454 L1300 471 L550 431 Z M680 422 V438 M830 430 V446 M980 437 V454 M1130 445 V462` },
			{ d: `M570 160 L1268 84 M570 430 L1268 456`, dash: true }
		]
	},
	// 건축설비 — the health centre: the units hung all over the wall ringed, the old flue to come off,
	// a pair of grilles beside the windows on each floor with the two airs crossing under it (a heat
	// recovery unit in the wall), and the heat pumps gathered at the foot behind a slatted screen
	{
		paper: { x: 120, y: 36, w: 830, h: 692, rot: -0.4 },
		strokes: [
			{ d: `M445 205 A75 75 0 1 0 295 205 A75 75 0 1 0 445 205 M710 450 A60 60 0 1 0 590 450 A60 60 0 1 0 710 450`, dash: true },
			{ d: `M686 62 V700 M700 62 V700`, dash: true },
			{ d: `${grille(327, 52, 31, 44)} ${grille(373, 63, 31, 43)} ${crossing(342, 388, 116)}` },
			{ d: `${grille(325, 312, 33, 40)} ${grille(373, 314, 31, 39)} ${crossing(341, 388, 362)}` },
			{ d: `${grille(325, 566, 33, 44)} ${grille(373, 562, 31, 39)} ${crossing(341, 388, 618)}` },
			{ d: `M778 619 m-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0 M814 619 m-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0`, dash: true },
			{ d: `${rect(738, 574, 98, 86)} ${Array.from({ length: 11 }, (_, i) => line(746 + i * 8, 578, 746 + i * 8, 656)).join(' ')}` }
		]
	},
	// 재생에너지 시스템 — the senior centre's roof: the sun's path and its ray onto a pergola of panels
	// tilted to it, the posts and the benches in its shade, the planted beds round it, and the light
	// coat on the rest of the floor sending the sun back
	{
		paper: { x: 492, y: 236, w: 850, h: 520, rot: 0.4 },
		strokes: [
			{ d: `M560 268 Q900 196 1300 262`, dash: true },
			{ d: `M1170 262 L930 352`, dash: true },
			{ d: `M479 303 L870 339 L1022 375 L631 360 Z M609 315 L761 365 M740 327 L892 370` },
			{ d: `${angle(631, 360, 479, 303, 560, 360, 34)} M631 360 L556 360` },
			{ d: `M515 335 V588 M651 366 V637 M842 380 V594 M973 379 V571 M631 368 L1002 381` },
			{ d: `M519 586 L671 619 L989 573 L870 553 Z`, dash: true },
			{ d: `M568 551 L703 578 M797 525 L926 536` },
			{ d: `M500 612 L764 646 L1016 676 ${tufts([[560, 668], [640, 700], [720, 690], [820, 712], [900, 700]])}` },
			{ d: `M896 580 L1336 572 M963 606 L1120 642 L1336 600 ${tufts([[1000, 608], [1080, 616], [1170, 606], [1260, 592]])}` },
			{ d: `M1170 742 L1206 672 L1242 742`, dash: true }
		]
	},
	// 도시환경 — the lane, the houses along it taken together: three wells of the ground's heat under
	// the new paving, their loops going down, the pipe that joins them to the one heat pump behind the
	// slatted wall, the heat it hands across the lane to the houses, the insulation round the first
	// house with its window set deep, and the bench round the tree
	{
		paper: { x: 300, y: 300, w: 1000, h: 460, rot: -0.5 },
		strokes: [
			{ d: `M585 600 A34 7 0 1 0 517 600 A34 7 0 1 0 585 600 M577 621 A36 8 0 1 0 505 621 A36 8 0 1 0 577 621 M569 647 A40 9 0 1 0 489 647 A40 9 0 1 0 569 647` },
			{ d: `M551 607 V748 M541 629 V752 M529 656 V756`, dash: true },
			{ d: `M529 647 Q452 640 372 562 ${rect(342, 306, 29, 252)} ${Array.from({ length: 11 }, (_, k) => line(346, 326 + k * 20, 367, 326 + k * 20)).join(' ')}` },
			{ d: `${wave(380, 430, 590, 40, 6, 7)}`, dash: true },
			{ d: `${zig(985, 330, 985, 540, 5, 10)} ${rect(1004, 332, 22, 98)} M1004 332 L1012 340 M1026 332 L1018 340` },
			{ d: `M916 503 A112 10 0 1 0 692 503 A112 10 0 1 0 916 503 M692 503 V526 M916 503 V526` }
		]
	}
];

// The ground's heat under the lane, which no photograph shows. `GROUND` is laid on the lane's sheet:
// the paving cut through in section, the soil hatched under it, and the warm, even ground the three
// loops go down into, drawn as a faint warm band with its lines of equal warmth. `GLOW` is laid on
// the lane after the work: the three covers, where that warmth comes up, and the buried pipe it runs
// along to the heat pump behind the slatted wall.
export const GROUND: { warm: string; strokes: Stroke[] } = {
	warm: 'M420 676 Q570 664 740 674 L760 790 L400 790 Z',
	strokes: [
		{ d: `M436 664 L470 661 L512 665 L560 662 L612 666 L664 662 L720 665 ${Array.from({ length: 12 }, (_, k) => line(446 + k * 23, 670, 438 + k * 23, 682)).join(' ')}` },
		{ d: `${wave(452, 708, 250, -2, 7, 4)} ${wave(452, 732, 250, -2, 7, 4)} ${wave(452, 754, 250, -2, 7, 4)}`, dash: true }
	]
};

export type Glow = { cx: number; cy: number; rx: number; ry: number };
export const GLOW: { covers: Glow[]; pipe: string; pump: { x: number; y: number; w: number; h: number } } = {
	covers: [
		{ cx: 551, cy: 600, rx: 34, ry: 7 },
		{ cx: 541, cy: 621, rx: 36, ry: 8 },
		{ cx: 529, cy: 647, rx: 40, ry: 9 }
	],
	pipe: 'M551 600 Q545 620 529 647 Q452 640 372 562',
	pump: { x: 342, y: 306, w: 29, h: 252 }
};
