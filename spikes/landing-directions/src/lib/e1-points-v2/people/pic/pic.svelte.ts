// The frame of a member's picture can be tried in other forms: the address picks one (…/people/?pic=b), and without the
// key the frame is as it has always been. Each form is one stylesheet here (a.css … e.css), and it acts only while the
// document says that form is shown (`data-pics` on the root). The four places a picture stands — a card of the list,
// the head of a profile, the small pictures of the members written with and of the members before and after — carry
// `data-frame` and this file's attachment, so a form is drawn the same way in all four.
//
// A form's still look is plain style: without scripts, or with reduced motion, the frame stands still. The script adds
// the way in — a frame coming into the window for the first time shows it (`data-pic-in`) — and says which frames are in
// the window (`data-pic-live`). Nothing else moves on its own, and nothing for long: what a form changes when its member
// is pointed at (a's pebble taking a breath, b's ring turning a quarter) is a short transition there and back.
import { picOf } from './which.js';
import './frame.css';
import './a.css';
import './b.css';
import './c.css';
import './d.css';
import './e.css';

/** how many People pages are open (one, and a moment two while one gives way to the other) */
let open = 0;

/** The form shown. It changes only when the address's key does: the query's other keys leave the frames, and what has
 * been seen of them, alone. */
const shown = $derived(picOf());

/** The frames' styles worked out once while nothing eases (`data-pics-still`), then easing as before: what a frame
 *  shows then is where it stands, and nothing goes on from what it showed before. */
const stand = (root: HTMLElement) => {
	root.getBoundingClientRect();
	delete root.dataset.picsStill;
};

/** Called by each People page: while it is open, the document says which form its frames take. */
export const usePics = () => {
	$effect(() => {
		const v = shown;
		if (!v) return;
		const root = document.documentElement;
		open++;
		// the frames drawn before the form is shown (or before it takes another's place) take its look at once: for that
		// moment nothing eases (frame.css), so they stand as the form has them, as a frame drawn after
		const turn = root.dataset.pics !== v;
		if (turn) root.dataset.picsStill = '';
		root.dataset.pics = v;
		// the engine knows the properties the forms register (frame.css), so a form may move by them (c's dots grow by
		// them on the way in; an engine without registration would step them, so there it comes in by its opacity)
		if (getComputedStyle(root).getPropertyValue('--pic-drawn-top').trim()) root.dataset.picsRegistered = '';
		if (turn) stand(root);
		return () => {
			if (--open > 0) return;
			// and when no form is shown any more, the frames left take the page's own look at once, as it was
			root.dataset.picsStill = '';
			delete root.dataset.pics;
			delete root.dataset.picsRegistered;
			stand(root);
		};
	});
};

// One watcher for every frame. A frame in the window at its first report has been seen as it is: it does not come in
// again. A frame first reported out of the window waits in its form's first state (`data-pic-wait`) and comes in when it
// reaches the window. Waiting only hides a frame (no form moves or clips it then), so where the frame stands is where it
// is watched, and it comes in as soon as a pixel of what it draws shows: inside the window and below the head line,
// which stands over the page on its own ground. The line's height is the page's `--head`; the watcher is made again when
// a resize changes it.
//
// A page opened in a frame of another page has no way in: what the page around it shows of the frame, and what it lays
// over it (its own head line, a panel, a clip from another origin), cannot be known from inside, so no picture there
// waits to be seen — every one is drawn as it is, as when the script is off. The watcher still says which are in the
// page's own window (`data-pic-live`).
//
// What is watched is an empty box laid in the frame over the part its form draws: the whole frame, or less where the
// form leaves an empty band at the top or the foot (b's ring stands low) and says so as fractions of the frame's height,
// the same in all four places (`--pic-drawn-top`, `--pic-drawn-foot`). The box is the drawn part itself, so its edges
// are reported as they cross the window's, also in a window too low to hold the frame.
//
// While the phone menu or a panel of the head line is open, what moves rests (frame.css holds the keyframes; what a
// pointer had set going, a transition, is held here), and no frame is seen for the first time: one that shows then is
// kept as it was. Contact's panel is small, so only a frame all of whose drawing in the window lies under it is kept
// and rests (its keyframes rest, unless its way in will lay it where it shows past the panel; a transition the pointer
// starts runs on, as it moves what is drawn); one out of it is seen as ever. When what was open closes, the frames are
// watched again — what was queued while it was open is dropped, what shows at that moment comes in, and what has gone
// by waits.
let watcher: IntersectionObserver | undefined;
/** the page is opened in a frame of another page (then nothing waits) */
let framed = false;
/** the head line's height the watcher was made for */
let under = 0;
/** each frame watched, with the box of what it draws */
const watching = new Map<HTMLElement, HTMLElement>();
/** the frame of each box */
const frames = new WeakMap<Element, HTMLElement>();
const seen = new WeakSet<Element>();
const waiting = new WeakSet<Element>();
/** the way in a frame is playing (its own token, so that a way in given up does not end a later one) */
const ins = new WeakMap<Element, object>();

/** the head line's height where a frame stands */
const headAt = (el: Element) => parseFloat(getComputedStyle(el).getPropertyValue('--head')) || 0;

/** The box of what a frame draws. It stands in the frame (every form places the frame), out of the flow; it is empty,
 * and takes nothing from the pointer or from what is read aloud. */
const drawnIn = (el: HTMLElement) => {
	const box = document.createElement('span');
	box.dataset.picDrawn = '';
	box.setAttribute('aria-hidden', 'true');
	// (a form may cut more from the foot than a share of the height: `--pic-drawn-trim`, a length — c's empty band under its
	// last row of dots, which a height that is no whole number of rows leaves)
	box.style.cssText =
		'position: absolute; inset: calc(var(--pic-drawn-top, 0) * 100%) calc(var(--pic-drawn-side, 0) * 100%) calc(var(--pic-drawn-foot, 0) * 100% + var(--pic-drawn-trim, 0px)); pointer-events: none;';
	el.append(box);
	frames.set(box, el);
	return box;
};

/** Some of what the frame draws shows: a box that only touches the edge already counts as intersecting, with nothing
 * of it seen. */
const shows = (e: IntersectionObserverEntry) => e.isIntersecting && e.intersectionRatio > 0;

/** The way in has played: every animation and transition it started in the frame (its picture and marks too) is over,
 * also when something held them (an open menu stops them); then the frame is left as any other. */
const settle = (el: HTMLElement) => {
	const mine = {};
	ins.set(el, mine);
	const running = el.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
	void Promise.allSettled(running.map((a) => a.finished)).then(() => {
		if (ins.get(el) !== mine) return;
		ins.delete(el);
		delete el.dataset.picIn;
	});
};

/** the phone menu and the panels of the head line: each lies over the whole page while it is open (its own ground, or
 * the dark it lays over the rest), and is in the document only then */
const covers = '#e1v2-menu, #e1v2-research, #e1v2-publications, #e1v2-software';
const covered = () => document.querySelector(covers) !== null;
/** Contact's panel, a small one under the head line at the right: it covers only what lies under it */
const contactIn = () => document.getElementById('e1v2-contact');

type Rect = { l: number; r: number; t: number; b: number };

/** the pieces of a part of the window that lie outside a panel */
const outside = (v: DOMRectReadOnly, p: DOMRectReadOnly) => {
	const out: Rect[] = [];
	const l = Math.max(v.left, p.left);
	const r = Math.min(v.right, p.right);
	out.push({ l: v.left, r: Math.min(v.right, p.left), t: v.top, b: v.bottom });
	out.push({ l: Math.max(v.left, p.right), r: v.right, t: v.top, b: v.bottom });
	out.push({ l, r, t: v.top, b: Math.min(v.bottom, p.top) });
	out.push({ l, r, t: Math.max(v.top, p.bottom), b: v.bottom });
	return out.filter((q) => q.r > q.l && q.b > q.t);
};

// What a frame draws, for the panel's test: its box as it stands on the screen — the box's own sides and corners (frame.css
// gives it the frame's rounding, b the ring's disc), turned and sized as the frame and the box are (e's print is tilted,
// and laid down by its way in);
// and within them, where a form draws nothing past an oval (c's edge fades out to none), that oval, and where it draws only
// a grid of dots between a whole middle and the oval (c's points), the middle and the grid. A form that draws only dots
// round a disc in its box (b's ring) gives them, and then what it draws is those circles alone.
type Circle = [x: number, y: number, r: number];
type Drawn = {
	cx: number;
	cy: number;
	cos: number;
	sin: number;
	s: number;
	w: number;
	h: number;
	r: number[];
	o?: number[];
	fill?: number[];
	grid?: number[];
	dots?: Circle[];
};
type Within = Pick<Drawn, 'o' | 'fill' | 'grid'>;

const numberIn = (v: string) => {
	const n = parseFloat(v);
	return Number.isFinite(n) ? n : 0;
};
/** an angle as the page works it out, in degrees (none: 0) */
const degreesOf = (v: string) => {
	const m = /^(-?[\d.]+(?:e[-+]?\d+)?)(deg|rad|grad|turn)$/.exec(v.trim());
	if (!m) return 0;
	const n = parseFloat(m[1]);
	return m[2] === 'deg' ? n : m[2] === 'rad' ? (n * 180) / Math.PI : m[2] === 'grad' ? n * 0.9 : n * 360;
};
const sizeOf = (st: CSSStyleDeclaration) => (st.scale === 'none' ? 1 : numberIn(st.scale) || 1);
/** the turn (degrees) and the size a computed `transform` gives: a way in turns and sizes evenly by it (e's print laid
 *  down), on top of the frame's own `rotate` and `scale` */
const transformOf = (v: string): [deg: number, size: number] => {
	const m = /^matrix\(([^)]+)\)$/.exec(v.trim());
	if (!m) return [0, 1];
	const [a, b] = m[1].split(',').map(Number);
	return [(Math.atan2(b, a) * 180) / Math.PI, Math.hypot(a, b) || 1];
};

/** a box of these sides and corners (and what it draws within them), turned (degrees) and sized about a middle */
const shapeAt = (cx: number, cy: number, w: number, h: number, r: number[], deg: number, s: number, within: Within): Drawn => {
	const turn = (deg * Math.PI) / 180;
	return { cx, cy, cos: Math.cos(turn), sin: Math.sin(turn), s, w, h, r, ...within };
};

/** an oval a form gives (its middle across and down, its radii across and down, as percentages of the frame's width and
 * height), in the box's own measure from the box's middle, the frame's left and top edge and its sides being given in
 * that measure; none when the form gives none */
const ovalOf = (v: string, fl: number, ft: number, fw: number, fh: number) => {
	const n = v.trim().split(/\s+/).map((q) => (q.endsWith('%') ? parseFloat(q) / 100 : NaN));
	if (n.length !== 4 || !n.every((q) => Number.isFinite(q)) || n[2] <= 0 || n[3] <= 0) return undefined;
	return [fl + n[0] * fw, ft + n[1] * fh, n[2] * fw, n[3] * fh];
};
/** What a form draws within the frame, in the box's own measure: the oval it draws nothing past (`--pic-drawn-oval`); and,
 * where it draws only dots between a whole middle and that oval, the middle (`--pic-drawn-fill`, an oval drawn whole) and
 * the dots (`--pic-drawn-grid`: their pitch, the first row's middle from the frame's top, their radius — every column about
 * the frame's middle). The frame is the box with what is cut from it put back (the box's own insets: c cuts the empty band
 * under its last row of dots). The dots and the middle are taken grown (c's way in grows them from none), at the size
 * they have now otherwise (pointed at, they swell until they close up, and shrink back after). Nothing of it when the
 * form gives no oval; and no oval while the form draws past it (`--pic-drawn-past` above 0: c's outer dots, pointed at
 * and fading after), only the middle and the dots. */
const withinOf = (bs: CSSStyleDeclaration, w: number, h: number): Within => {
	const [it, ir, ib, il] = [bs.top, bs.right, bs.bottom, bs.left].map(numberIn);
	const fl = -w / 2 - il;
	const ft = -h / 2 - it;
	const fw = w + il + ir;
	const fh = h + it + ib;
	const o = ovalOf(bs.getPropertyValue('--pic-drawn-oval'), fl, ft, fw, fh);
	if (!o) return {};
	const g = bs.getPropertyValue('--pic-drawn-grid').trim().split(/\s+/).map(numberIn);
	const grid = g.length === 3 && g[0] > 0 && g[2] > 0 ? [g[0], ft + g[1], g[2], fl + fw / 2] : undefined;
	const past = numberIn(bs.getPropertyValue('--pic-drawn-past')) > 0;
	return { o: past ? undefined : o, fill: grid && ovalOf(bs.getPropertyValue('--pic-drawn-fill'), fl, ft, fw, fh), grid };
};
/** Do a rectangle and some ovals ([middle across, middle down, radius across, radius down]) share some area. For each x
 * they all reach, the rectangle and the ovals leave an interval of y; its length (foot less top) is concave in x — the
 * least of the ovals' upper halves less the most of their lower ones — so its greatest is found by a golden section. */
const together = (ovals: number[][], l: number, r: number, t: number, b: number) => {
	let lo = l;
	let hi = r;
	for (const e of ovals) {
		lo = Math.max(lo, e[0] - e[2]);
		hi = Math.min(hi, e[0] + e[2]);
	}
	if (hi <= lo || b <= t) return false;
	const room = (x: number) => {
		let top = t;
		let foot = b;
		for (const e of ovals) {
			const u = (x - e[0]) / e[2];
			const half = e[3] * Math.sqrt(Math.max(0, 1 - u * u));
			top = Math.max(top, e[1] - half);
			foot = Math.min(foot, e[1] + half);
		}
		return foot - top;
	};
	const k = (Math.sqrt(5) - 1) / 2;
	let p = hi - k * (hi - lo);
	let q = lo + k * (hi - lo);
	let fp = room(p);
	let fq = room(q);
	for (let i = 0; i < 64; i++) {
		if (fp > 1e-9 || fq > 1e-9) return true;
		if (fp < fq) {
			lo = p;
			p = q;
			fp = fq;
			q = lo + k * (hi - lo);
			fq = room(q);
		} else {
			hi = q;
			q = p;
			fq = fp;
			p = hi - k * (hi - lo);
			fp = room(p);
		}
	}
	return room((lo + hi) / 2) > 1e-9;
};
/** Does a part of the frame (a rectangle in the box's own measure, with the ovals that bound it there: a corner's curve,
 * the oval past which the form draws nothing) share some area with a dot of the grid. */
const gridMeets = (d: Drawn, bound: number[][], l: number, r: number, t: number, b: number) => {
	const [pitch, top, rad, mid] = d.grid!;
	for (let k = Math.ceil((l - rad - mid) / pitch); mid + k * pitch < r + rad; k++)
		for (let j = Math.ceil((t - rad - top) / pitch); top + j * pitch < b + rad; j++)
			if (together([...bound, [mid + k * pitch, top + j * pitch, rad, rad]], l, r, t, b)) return true;
	return false;
};
/** does the oval reach into a rectangle (in the box's own measure): the point of it nearest the oval's middle says */
const reaches = (o: number[], l: number, r: number, t: number, b: number) => {
	const x = Math.min(Math.max(o[0], l), r);
	const y = Math.min(Math.max(o[1], t), b);
	return ((x - o[0]) / o[2]) ** 2 + ((y - o[1]) / o[3]) ** 2 < 1;
};

/** The dots a form draws round a disc, and the disc, on the screen. The form says where they stand in shares of its box's
 * half width (the box being the ring's square, sized with the ring) about the box's middle: `--pic-drawn-dots` so many dots
 * evenly round from the right, at a distance, of a radius, then after a slash more dots, each an angle (degrees, the way
 * the page turns, from the right), a distance and a radius; `--pic-drawn-disc` the disc's radius. The dots turn as the
 * frame's `::after` (the ring) does; the disc is as large as the frame's `::before` stands against the ring, or as large
 * as it will stand: its way in (a `transform`, growing it) is left out, and its own size is taken at the larger of what
 * it stands at and what it eases to, `--pic-drawn-grow` (b's picture swells for a member pointed at). None when the form
 * gives no dots. */
const dotsOf = (el: HTMLElement, bs: CSSStyleDeclaration, at: DOMRectReadOnly): Circle[] | undefined => {
	const [even = '', more = ''] = bs.getPropertyValue('--pic-drawn-dots').split('/');
	const nums = (q: string) => q.trim().split(/\s+/).map(Number);
	const [n, d, r] = nums(even);
	if (!(n >= 1 && d >= 0 && r > 0)) return undefined;
	const marks = more.split(',').map(nums).filter((m) => m.length === 3 && m.every(Number.isFinite));
	const ring = getComputedStyle(el, '::after');
	const turn = degreesOf(ring.rotate);
	const half = at.width / 2;
	const cx = at.left + half;
	const cy = at.top + at.height / 2;
	const dot = (deg: number, dist: number, rad: number): Circle => {
		const a = ((deg + turn) * Math.PI) / 180;
		return [cx + Math.cos(a) * dist * half, cy + Math.sin(a) * dist * half, rad * half];
	};
	const all = [...Array.from({ length: n }, (_, i) => dot((360 / n) * i, d, r)), ...marks.map(([a, q, w]) => dot(a, q, w))];
	const disc = numberIn(bs.getPropertyValue('--pic-drawn-disc'));
	if (disc > 0) {
		const grows = Math.max(numberIn(bs.getPropertyValue('--pic-drawn-grow')), 1);
		const grown = Math.max(sizeOf(getComputedStyle(el, '::before')), grows);
		all.push([cx, cy, (disc * half * grown) / sizeOf(ring)]);
	}
	return all;
};
/** does a circle on the screen reach into a rectangle: the point of the rectangle nearest its middle says */
const circleMeets = ([x, y, r]: Circle, q: Rect) => {
	const px = Math.min(Math.max(x, q.l), q.r);
	const py = Math.min(Math.max(y, q.t), q.b);
	return (px - x) ** 2 + (py - y) ** 2 < r * r;
};

/** the upright bounds a shape fills on the screen */
const boundsOf = (d: Drawn) => {
	const c = Math.abs(d.cos);
	const n = Math.abs(d.sin);
	const hw = (d.s * (c * d.w + n * d.h)) / 2;
	const hh = (d.s * (n * d.w + c * d.h)) / 2;
	return new DOMRect(d.cx - hw, d.cy - hh, 2 * hw, 2 * hh);
};

/** The box of a frame as drawn now, from its upright bounds on the screen; and, while its way in turns or sizes it, as it
 * will lie when the way in has played: at the turn its form gives it at rest (`--pic-turn`, frame.css) and at its own
 * size, about the same middle (a form that turns its frame draws in the whole of it, and it turns about its middle). */
const drawnOf = (el: HTMLElement, box: Element, at: DOMRectReadOnly): [Drawn, Drawn?] => {
	const fs = getComputedStyle(el);
	const bs = getComputedStyle(box);
	const own = degreesOf(bs.rotate);
	const [laid, sized] = transformOf(fs.transform);
	const deg = degreesOf(fs.rotate) + own + laid;
	const s = sizeOf(fs) * sizeOf(bs) * sized;
	// the box's own sides, from the upright bounds its turned self fills
	const c = Math.abs(Math.cos((deg * Math.PI) / 180));
	const n = Math.abs(Math.sin((deg * Math.PI) / 180));
	const det = c * c - n * n;
	const bw = at.width / s;
	const bh = at.height / s;
	const w = n > 1e-6 && det > 1e-3 ? (c * bw - n * bh) / det : bw;
	const h = n > 1e-6 && det > 1e-3 ? (c * bh - n * bw) / det : bh;
	const r = [bs.borderTopLeftRadius, bs.borderTopRightRadius, bs.borderBottomRightRadius, bs.borderBottomLeftRadius].flatMap(
		(v) => {
			const [x, y = x] = v.split(' ');
			const len = (q: string, side: number) => (q.endsWith('%') ? (numberIn(q) / 100) * side : numberIn(q));
			return [len(x, w), len(y, h)];
		}
	);
	// corners that together pass a side are drawn smaller, all by the same share (as CSS does)
	const fit = (side: number, a: number, b: number) => (a + b > side ? side / (a + b) : 1);
	const f = Math.min(fit(w, r[0], r[2]), fit(w, r[6], r[4]), fit(h, r[1], r[7]), fit(h, r[3], r[5]));
	const cx = at.left + at.width / 2;
	const cy = at.top + at.height / 2;
	const corners = r.map((v) => v * f);
	const within = withinOf(bs, w, h);
	const now = shapeAt(cx, cy, w, h, corners, deg, s, within);
	// (a form that draws dots does not turn or size its frame or box: the ring turns inside)
	now.dots = deg === 0 && s === 1 ? dotsOf(el, bs, at) : undefined;
	if (el.dataset.picIn === undefined) return [now];
	const restDeg = degreesOf(fs.getPropertyValue('--pic-turn')) + own;
	const restSize = sizeOf(bs);
	if (Math.abs(restDeg - deg) < 1e-3 && Math.abs(restSize - s) < 1e-4) return [now];
	return [now, shapeAt(cx, cy, w, h, corners, restDeg, restSize, within)];
};

/** the box upright: does a piece of the rectangle (in the box's own measure, from its middle) lie inside its corners */
const meetsUpright = (d: Drawn, l: number, r: number, t: number, b: number) => {
	const W = d.w / 2;
	const H = d.h / 2;
	l = Math.max(l, -W);
	r = Math.min(r, W);
	t = Math.max(t, -H);
	b = Math.min(b, H);
	if (r <= l || b <= t) return false;
	const [tlx, tly, trx, try_, brx, bry, blx, bly] = d.r;
	// each corner: the square its curve is cut from (left, right, top, foot), the middle of the curve, its radii
	const corners = [
		[-W, -W + tlx, -H, -H + tly, -W + tlx, -H + tly, tlx, tly],
		[W - trx, W, -H, -H + try_, W - trx, -H + try_, trx, try_],
		[W - brx, W, H - bry, H, W - brx, H - bry, brx, bry],
		[-W, -W + blx, H - bly, H, -W + blx, H - bly, blx, bly]
	].filter((k) => k[6] > 0 && k[7] > 0);
	// a piece out of every corner's square is drawn
	const cut = (lo: number, hi: number, at: number[]) =>
		[lo, hi, ...at.filter((v) => v > lo && v < hi)].sort((p, q) => p - q);
	const xs = cut(l, r, corners.flatMap((k) => [k[0], k[1]]));
	const ys = cut(t, b, corners.flatMap((k) => [k[2], k[3]]));
	// a form that draws within an oval, or only dots and a whole middle: each part of the piece (in or out of a corner's
	// square) is drawn where its own bounds (the corner's curve, the oval) and what is drawn there (the middle, or a dot)
	// share some area — all at once, not each somewhere else in the piece
	if (d.o || d.grid) {
		for (let i = 0; i + 1 < xs.length; i++)
			for (let j = 0; j + 1 < ys.length; j++) {
				const [pl, pr, pt, pb] = [xs[i], xs[i + 1], ys[j], ys[j + 1]];
				if (pr <= pl || pb <= pt) continue;
				const x = (pl + pr) / 2;
				const y = (pt + pb) / 2;
				const bound = corners.filter((k) => x > k[0] && x < k[1] && y > k[2] && y < k[3]).map((k) => k.slice(4));
				if (d.o) bound.push(d.o);
				if (!together(bound, pl, pr, pt, pb)) continue;
				// between the whole middle and the oval, only the dots are drawn: their gaps are not
				if (!d.grid || (d.fill && together([...bound, d.fill], pl, pr, pt, pb)) || gridMeets(d, bound, pl, pr, pt, pb))
					return true;
			}
		return false;
	}
	for (let i = 0; i + 1 < xs.length; i++)
		for (let j = 0; j + 1 < ys.length; j++) {
			if (xs[i + 1] <= xs[i] || ys[j + 1] <= ys[j]) continue;
			const x = (xs[i] + xs[i + 1]) / 2;
			const y = (ys[j] + ys[j + 1]) / 2;
			if (!corners.some((k) => x > k[0] && x < k[1] && y > k[2] && y < k[3])) return true;
		}
	// in a corner's square, a piece inside its curve is drawn: the point of the piece nearest the curve's middle (measured
	// in the curve's own radii) says
	for (const k of corners) {
		const ul = Math.max(l, k[0]);
		const ur = Math.min(r, k[1]);
		const ut = Math.max(t, k[2]);
		const ub = Math.min(b, k[3]);
		if (ur <= ul || ub <= ut) continue;
		const x = Math.min(Math.max(k[4], ul), ur);
		const y = Math.min(Math.max(k[5], ut), ub);
		if (((x - k[4]) / k[6]) ** 2 + ((y - k[5]) / k[7]) ** 2 < 1) return true;
	}
	return false;
};

type Point = [number, number];
/** how far apart two convex outlines are: below zero when they share some area */
const gap = (a: Point[], b: Point[]) => {
	const edges = (p: Point[]) => p.map((q, i) => [q, p[(i + 1) % p.length]] as const);
	let apart = false;
	for (const [p, q] of [...edges(a), ...edges(b)]) {
		const nx = q[1] - p[1];
		const ny = p[0] - q[0];
		const on = (pts: Point[]) => pts.map(([x, y]) => x * nx + y * ny);
		const pa = on(a);
		const pb = on(b);
		if (Math.max(...pa) <= Math.min(...pb) || Math.max(...pb) <= Math.min(...pa)) apart = true;
	}
	if (!apart) return -1;
	const toSegment = ([x, y]: Point, [p, q]: readonly [Point, Point]) => {
		const dx = q[0] - p[0];
		const dy = q[1] - p[1];
		const t = dx || dy ? Math.min(1, Math.max(0, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy))) : 0;
		return Math.hypot(x - p[0] - t * dx, y - p[1] - t * dy);
	};
	let least = Infinity;
	for (const pt of a) for (const e of edges(b)) least = Math.min(least, toSegment(pt, e));
	for (const pt of b) for (const e of edges(a)) least = Math.min(least, toSegment(pt, e));
	return least;
};

/** does a piece of a rectangle on the screen lie inside what the frame draws */
const meets = (d: Drawn, q: Rect) => {
	if (d.dots) return d.dots.some((c) => circleMeets(c, q));
	if (Math.abs(d.sin) < 1e-6 && d.cos > 0)
		return meetsUpright(d, (q.l - d.cx) / d.s, (q.r - d.cx) / d.s, (q.t - d.cy) / d.s, (q.b - d.cy) / d.s);
	// turned (only by a few degrees): the rectangle in the box's own measure is turned the other way, and the box is taken
	// with every corner as round as its roundest, which leaves it no larger than it is drawn
	const own = (x: number, y: number): Point => [
		((x - d.cx) * d.cos + (y - d.cy) * d.sin) / d.s,
		(-(x - d.cx) * d.sin + (y - d.cy) * d.cos) / d.s
	];
	const piece = [own(q.l, q.t), own(q.r, q.t), own(q.r, q.b), own(q.l, q.b)];
	// past the oval, nothing (the turned piece taken by the upright bounds it fills, which is no smaller)
	if (d.o) {
		const xs = piece.map((p) => p[0]);
		const ys = piece.map((p) => p[1]);
		if (!reaches(d.o, Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys))) return false;
	}
	const round = Math.min(Math.max(...d.r), d.w / 2, d.h / 2);
	const W = d.w / 2 - round;
	const H = d.h / 2 - round;
	const core: Point[] = [
		[-W, -H],
		[W, -H],
		[W, H],
		[-W, H]
	];
	const g = gap(core, piece);
	return g < 0 || g < round;
};

/** two rectangles share some area */
const crosses = (a: DOMRectReadOnly, b: DOMRectReadOnly) =>
	Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);

/** None of a shape shows past the panel: what of its part in the window lies outside the panel is none of what it draws
 * (a ring's or an arch's empty corners, the corners a tilted print leaves). Out of the window, none of it shows. */
const coveredBy = (d: Drawn, part: DOMRectReadOnly | null, at: DOMRectReadOnly) => {
	if (!part) return true;
	const out = outside(part, at);
	return out.length === 0 || (crosses(part, at) && !out.some((q) => meets(d, q)));
};

/** How a frame in the window lies under Contact's panel: `hid`, all of what it draws there lies under it now (it is not
 * seen for the first time); `rests`, so it will also when its way in has played (its keyframes rest — resting a way in
 * that has turned or sized the frame to lie under the panel would keep it there, though its place shows past it). */
const underOf = (el: HTMLElement, box: Element, part: DOMRectReadOnly, bounds: DOMRectReadOnly, at: DOMRectReadOnly) => {
	// clear of the panel: shown as it is
	if (!crosses(part, at)) return clear;
	const [now, rest] = drawnOf(el, box, bounds);
	const hid = coveredBy(now, part, at);
	return { hid, rests: hid && (!rest || coveredBy(rest, partOf(boundsOf(rest)), at)) };
};
const clear = { hid: false, rests: false };

/** watches, while frames are watched, for a menu or a panel to open or close */
let cover: MutationObserver | undefined;
/** a cover of the whole page is open */
let over = false;
/** Contact's panel, while it is open */
let panel: HTMLElement | null = null;
/** a frame's transitions held (or let go) */
const holdIn = (el: Element, on: boolean) => {
	for (const a of el.getAnimations({ subtree: true }))
		if (a instanceof CSSTransition) {
			if (on) a.pause();
			else if (a.playState === 'paused') a.play();
		}
};
/** a transition that starts in a frame: held while a cover of the whole page is open (the pointer losing a card to the
 * dark ground a panel lays); while Contact's panel is open it may move what the frame draws, so the frames are followed */
const onRun = (e: Event) => {
	const el = e.target instanceof Element ? e.target.closest('[data-frame]') : null;
	if (!(el instanceof HTMLElement) || !watching.has(el)) return;
	if (over) holdIn(el, true);
	else if (panel) look();
};
/** a frame goes wholly under Contact's panel (its keyframes rest, frame.css), or comes out of it */
const hide = (el: HTMLElement, on: boolean) => {
	if (on === (el.dataset.picHid !== undefined)) return;
	if (on) el.dataset.picHid = '';
	else delete el.dataset.picHid;
};

/** a frame is seen for the first time: one that waited comes in (and says so) */
const see = (el: HTMLElement) => {
	seen.add(el);
	if (!waiting.has(el)) return false;
	delete el.dataset.picWait;
	el.dataset.picIn = '';
	return true;
};

/** the part of a box in the window, below the head line */
const partOf = (r: DOMRectReadOnly) => {
	const { clientWidth: w, clientHeight: h } = document.documentElement;
	const top = Math.max(r.top, under);
	const bottom = Math.min(r.bottom, h);
	const left = Math.max(r.left, 0);
	const right = Math.min(r.right, w);
	return bottom > top && right > left ? new DOMRect(left, top, right - left, bottom - top) : null;
};

/** a frame in the window is changing (a transition the pointer started moves or sizes what it draws) */
const changing = () => {
	for (const el of watching.keys())
		if (el.dataset.picLive !== undefined)
			for (const a of el.getAnimations({ subtree: true }))
				if (a instanceof CSSTransition && a.playState === 'running') return true;
	return false;
};

/** a keyframe animation that moves, turns, sizes or rounds what a frame draws (e's print laid down) */
const shaping = new WeakMap<Animation, boolean>();
const shapes = /^(rotate|scale|translate|transform|border\w*Radius|--pic-drawn-\w+)$/;
const reshapes = (a: Animation) => {
	let v = shaping.get(a);
	if (v === undefined) {
		const steps = a.effect instanceof KeyframeEffect ? a.effect.getKeyframes() : [];
		v = steps.some((k) => Object.keys(k).some((p) => shapes.test(p)));
		shaping.set(a, v);
	}
	return v;
};
/** the frame's own keyframes are reshaping it */
const reshaping = (el: HTMLElement) =>
	el.getAnimations().some((a) => a instanceof CSSAnimation && a.playState === 'running' && reshapes(a));
/** a frame stands at or near the panel: by a tenth of its size, more than a way in grows or turns it */
const near = (b: DOMRectReadOnly, p: DOMRectReadOnly) => {
	const m = 0.1 * Math.max(b.width, b.height);
	return b.left - m < p.right && b.right + m > p.left && b.top - m < p.bottom && b.bottom + m > p.top;
};

// While Contact's panel is open, the frames in the window are looked at again whenever what they draw may have moved
// against it (the watcher reports only what crosses the window's edges): as the page scrolls or the window changes, as
// the pointer comes onto or leaves something (a hover sizes b's ring and lifts e's print), and frame by frame while a
// transition runs or while keyframes at the panel reshape a frame. One that goes wholly under the panel rests (unless
// its way in will lay it where it shows), and one that comes out of it is seen.
let looking = 0;
const lookNow = () => {
	looking = 0;
	if (!panel || over) return;
	const at = panel.getBoundingClientRect();
	// every frame is read first and marked after (a mark changes the page's style, which a read after it would work out
	// again), all against the panel and the style of the same moment
	const read: { el: HTMLElement; bounds: DOMRectReadOnly; rests: boolean; shows: boolean }[] = [];
	for (const [el, box] of watching) {
		if (el.dataset.picLive === undefined) continue;
		const bounds = box.getBoundingClientRect();
		const part = partOf(bounds);
		const u = part ? underOf(el, box, part, bounds, at) : clear;
		read.push({ el, bounds, rests: u.rests, shows: part !== null && !u.hid });
	}
	const came: HTMLElement[] = [];
	for (const { el, rests, shows } of read) {
		hide(el, rests);
		if (shows && !seen.has(el) && see(el)) came.push(el);
	}
	for (const el of came) settle(el);
	const again = read.some(({ el, bounds }) => el.dataset.picHid === undefined && near(bounds, at) && reshaping(el));
	if (again || changing()) look();
};
const look = () => {
	if (!looking) looking = requestAnimationFrame(lookNow);
};
/** fonts being fetched: once they are all in (WebKit says when they start, not always when they are done) */
const fontsIn = () => {
	if (document.fonts?.status === 'loading') void document.fonts.ready.then(look);
};
/** while Contact's panel is open, what moves frames on the screen without the watcher telling: the page or the window
 *  moving, the pointer coming onto or off something (a hover changes what is drawn), a font arriving late (the lines
 *  above a frame break again and move it) */
const lookOn = (on: boolean) => {
	if (on) {
		addEventListener('scroll', look, { passive: true });
		addEventListener('resize', look);
		addEventListener('pointerover', look, { capture: true, passive: true });
		addEventListener('pointerout', look, { capture: true, passive: true });
		document.fonts?.addEventListener('loading', fontsIn);
		document.fonts?.addEventListener('loadingdone', look);
		fontsIn();
		return;
	}
	removeEventListener('scroll', look);
	removeEventListener('resize', look);
	removeEventListener('pointerover', look, true);
	removeEventListener('pointerout', look, true);
	document.fonts?.removeEventListener('loading', fontsIn);
	document.fonts?.removeEventListener('loadingdone', look);
	if (looking) cancelAnimationFrame(looking);
	looking = 0;
};

const turnOver = () => {
	const now = covered();
	const p = contactIn();
	if (now === over && p === panel) return;
	// what closes leaves the frames to be watched again
	const closed = (over && !now) || (panel !== null && p === null);
	over = now;
	if (p !== panel) {
		if (!panel) lookOn(true);
		panel = p;
		if (p) look();
		else {
			lookOn(false);
			for (const el of watching.keys()) hide(el, false);
		}
	}
	for (const el of watching.keys()) holdIn(el, over);
	if (over || panel) document.addEventListener('transitionrun', onRun, true);
	else document.removeEventListener('transitionrun', onRun, true);
	if (closed) rewatch();
};

const report = (entries: IntersectionObserverEntry[]) => {
	const came: HTMLElement[] = [];
	// While Contact's panel is open, a frame that shows is seen on the next frame (lookNow), where it stands then against
	// the panel: a report says where it stood when it was made, and the page may have moved since.
	const contact = contactIn() !== null;
	for (const e of entries) {
		const el = frames.get(e.target);
		if (!el || watching.get(el) !== e.target) continue;
		const now = shows(e);
		if (now) el.dataset.picLive = '';
		else {
			delete el.dataset.picLive;
			hide(el, false);
		}
		if (seen.has(el) || framed) continue;
		if (!now) {
			waiting.add(el);
			el.dataset.picWait = '';
			continue;
		}
		if (covered() || contact) continue;
		if (see(el)) came.push(el);
	}
	// the ways in are read when every frame of the report is marked: the page's style is worked out once for them all
	for (const el of came) settle(el);
	if (contact) look();
};

const make = (one: Element) => {
	under = headAt(one);
	// past an edge by a hair: far under the least step of a layout (1/64 px) over the tallest box, so the first bit of a
	// box past the edge it was touching is reported
	const how = { rootMargin: `${-under}px 0px 0px`, threshold: [0, 1e-6] };
	// the page's own window is the root, so that the head line is taken off the top of it in a frame of another page
	// too (the window of the whole tab is the root by default, and the margin is laid on that); an engine that does not
	// take a document as a root watches the tab's
	try {
		return new IntersectionObserver(report, { ...how, root: document });
	} catch {
		return new IntersectionObserver(report, how);
	}
};
/** the page is opened in a frame of another page (if that cannot be read, it is taken to be) */
const inFrame = () => {
	try {
		return window.top !== window.self;
	} catch {
		return true;
	}
};

/** The frames are watched again: reports already queued are dropped, and the new watcher's first reports say where
 * every frame is now. */
const rewatch = () => {
	const one = watching.keys().next().value;
	if (!watcher || !one) return;
	watcher.takeRecords();
	watcher.disconnect();
	watcher = make(one);
	for (const box of watching.values()) watcher.observe(box);
};

/** After a resize: if the head line changed height, the frames are watched again under the new one (what was queued
 * was measured under the old line). */
const refit = () => {
	const one = watching.keys().next().value;
	if (watcher && one && headAt(one) !== under) rewatch();
};

// The watcher is made a moment after the first frames are attached, and watches them together.
let starting = false;
const start = () => {
	starting = false;
	const one = watching.keys().next().value;
	if (watcher || !one) return;
	framed = inFrame();
	watcher = make(one);
	window.addEventListener('resize', refit);
	over = false;
	panel = null;
	cover = new MutationObserver(turnOver);
	cover.observe(document.body, { childList: true, subtree: true });
	for (const box of watching.values()) watcher.observe(box);
	turnOver();
};

/** The attachment of a frame: watched while a form is shown, and left alone otherwise. */
export const frame = (el: HTMLElement) => {
	if (!shown) return;
	const box = drawnIn(el);
	watching.set(el, box);
	if (watcher) watcher.observe(box);
	else if (!starting) {
		starting = true;
		queueMicrotask(start);
	}
	return () => {
		// reports already queued: this frame's are dropped (it may be watched again at once), the others' are read now
		const rest = watcher?.takeRecords().filter((e) => e.target !== box) ?? [];
		watcher?.unobserve(box);
		box.remove();
		// the frame's state is its own box's (a frame attached again before this let go keeps what its new box found)
		if (watching.get(el) === box) {
			watching.delete(el);
			ins.delete(el);
			seen.delete(el);
			waiting.delete(el);
			delete el.dataset.picLive;
			delete el.dataset.picWait;
			delete el.dataset.picIn;
			delete el.dataset.picHid;
		}
		if (watching.size === 0) {
			watcher?.disconnect();
			watcher = undefined;
			cover?.disconnect();
			cover = undefined;
			over = false;
			panel = null;
			document.removeEventListener('transitionrun', onRun, true);
			window.removeEventListener('resize', refit);
			lookOn(false);
		}
		report(rest);
	};
};
