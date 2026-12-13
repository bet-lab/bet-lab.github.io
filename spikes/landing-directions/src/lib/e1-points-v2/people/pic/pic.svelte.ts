// The frame of a member's picture can be tried in other forms: the address picks one (…/people/?pic=b), and without the
// key the frame is as it has always been. Each form is one stylesheet here (a.css … e.css), and it acts only while the
// document says that form is shown (`data-pics` on the root). The four places a picture stands — a card of the list,
// the head of a profile, the small pictures of the members written with and of the members before and after — carry
// `data-frame` and this file's attachment, so a form is drawn the same way in all four.
//
// A form's still look is plain style: without scripts, or with reduced motion, the frame stands still. The script adds
// what moves — a frame coming into the window for the first time shows its way in (`data-pic-in`), and what turns or
// breathes runs only while the frame is in the window (`data-pic-live`).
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

/** Called by each People page: while it is open, the document says which form its frames take. */
export const usePics = () => {
	$effect(() => {
		const v = shown;
		if (!v) return;
		const root = document.documentElement;
		open++;
		root.dataset.pics = v;
		return () => {
			if (--open === 0) delete root.dataset.pics;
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
// What is watched is an empty box laid in the frame over the part its form draws: the whole frame, or less where the
// form leaves an empty band at the top or the foot (b's ring stands low) and says so as fractions of the frame's height,
// the same in all four places (`--pic-drawn-top`, `--pic-drawn-foot`). The box is the drawn part itself, so its edges
// are reported as they cross the window's, also in a window too low to hold the frame.
//
// While the phone menu or a panel of the head line is open, what moves rests (frame.css holds the keyframes; what a
// pointer had set going, a transition, is held here), and no frame is seen for the first time: one that shows then is
// kept as it was. Contact's panel is small, so only a frame wholly under it rests and is kept; one out of it is seen as
// ever. When what was open closes, the frames are watched again — what was queued while it was open is dropped, what
// shows at that moment comes in, and what has gone by waits.
let watcher: IntersectionObserver | undefined;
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
	box.style.cssText =
		'position: absolute; inset: calc(var(--pic-drawn-top, 0) * 100%) 0 calc(var(--pic-drawn-foot, 0) * 100%); pointer-events: none;';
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
/** a part of the window lies wholly under a panel */
const within = (part: DOMRectReadOnly, panel: DOMRectReadOnly) =>
	part.left >= panel.left && part.right <= panel.right && part.top >= panel.top && part.bottom <= panel.bottom;

/** watches, while frames are watched, for a menu or a panel to open or close */
let cover: MutationObserver | undefined;
/** a cover of the whole page is open */
let over = false;
/** Contact's panel, while it is open */
let panel: HTMLElement | null = null;
/** a frame rests: a cover of the whole page is open, or Contact's panel lies over all of the frame in the window */
const rests = (el: HTMLElement) => over || el.dataset.picHid !== undefined;
/** a frame's transitions held (or let go) */
const holdIn = (el: Element, on: boolean) => {
	for (const a of el.getAnimations({ subtree: true }))
		if (a instanceof CSSTransition) {
			if (on) a.pause();
			else if (a.playState === 'paused') a.play();
		}
};
/** one that starts in a resting frame (the pointer losing a card to the dark ground a panel lays) is held too */
const holdNew = (e: Event) => {
	const el = e.target instanceof Element ? e.target.closest('[data-frame]') : null;
	if (el instanceof HTMLElement && watching.has(el) && rests(el)) holdIn(el, true);
};
/** a frame goes wholly under Contact's panel, or comes out of it */
const hide = (el: HTMLElement, on: boolean) => {
	if (on === (el.dataset.picHid !== undefined)) return;
	if (on) el.dataset.picHid = '';
	else delete el.dataset.picHid;
	if (!over) holdIn(el, on);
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
const partOf = (box: Element) => {
	const r = box.getBoundingClientRect();
	const { clientWidth: w, clientHeight: h } = document.documentElement;
	const top = Math.max(r.top, under);
	const bottom = Math.min(r.bottom, h);
	const left = Math.max(r.left, 0);
	const right = Math.min(r.right, w);
	return bottom > top && right > left ? new DOMRect(left, top, right - left, bottom - top) : null;
};

// While Contact's panel is open, the frames in the window are looked at again as the page moves under it (the watcher
// reports only what crosses the window's edges): one that goes wholly under the panel rests, and one that comes out
// of it is seen.
let looking = 0;
const lookNow = () => {
	looking = 0;
	if (!panel || over) return;
	const at = panel.getBoundingClientRect();
	const came: HTMLElement[] = [];
	for (const [el, box] of watching) {
		if (el.dataset.picLive === undefined) continue;
		const part = partOf(box);
		const hid = part !== null && within(part, at);
		hide(el, hid);
		if (!hid && part && !seen.has(el) && see(el)) came.push(el);
	}
	for (const el of came) settle(el);
};
const look = () => {
	if (!looking) looking = requestAnimationFrame(lookNow);
};

const turnOver = () => {
	const now = covered();
	const p = contactIn();
	if (now === over && p === panel) return;
	// what closes leaves the frames to be watched again
	const closed = (over && !now) || (panel !== null && p === null);
	over = now;
	if (p !== panel) {
		if (!panel) {
			window.addEventListener('scroll', look, { passive: true });
			window.addEventListener('resize', look);
		}
		panel = p;
		if (p) look();
		else {
			window.removeEventListener('scroll', look);
			window.removeEventListener('resize', look);
			if (looking) cancelAnimationFrame(looking);
			looking = 0;
			for (const el of watching.keys()) delete el.dataset.picHid;
		}
	}
	for (const el of watching.keys()) holdIn(el, rests(el));
	if (over || panel) document.addEventListener('transitionrun', holdNew, true);
	else document.removeEventListener('transitionrun', holdNew, true);
	if (closed) rewatch();
};

const report = (entries: IntersectionObserverEntry[]) => {
	const came: HTMLElement[] = [];
	const at = contactIn()?.getBoundingClientRect();
	for (const e of entries) {
		const el = frames.get(e.target);
		if (!el || watching.get(el) !== e.target) continue;
		const now = shows(e);
		if (now) el.dataset.picLive = '';
		else delete el.dataset.picLive;
		hide(el, now && at !== undefined && within(e.intersectionRect, at));
		if (seen.has(el)) continue;
		if (!now) {
			waiting.add(el);
			el.dataset.picWait = '';
			continue;
		}
		if (covered() || el.dataset.picHid !== undefined) continue;
		if (see(el)) came.push(el);
	}
	// the ways in are read when every frame of the report is marked: the page's style is worked out once for them all
	for (const el of came) settle(el);
};

const make = (one: Element) => {
	under = headAt(one);
	// past an edge by a hair: far under the least step of a layout (1/64 px) over the tallest box, so the first bit of a
	// box past the edge it was touching is reported
	return new IntersectionObserver(report, { rootMargin: `${-under}px 0px 0px`, threshold: [0, 1e-6] });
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
			document.removeEventListener('transitionrun', holdNew, true);
			window.removeEventListener('resize', refit);
			window.removeEventListener('scroll', look);
			window.removeEventListener('resize', look);
			if (looking) cancelAnimationFrame(looking);
			looking = 0;
		}
		report(rest);
	};
};
