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
// reaches the window. Waiting only hides a frame (no form moves or clips it then), so the box watched is where the
// frame stands, and it comes in as soon as a pixel of what it draws shows: inside the window and below the head line,
// which stands over the page on its own ground. The line's height is the page's `--head`; the watcher is made again when
// a resize changes it. A form whose drawing leaves an empty band at the top or the foot of the frame (b's ring stands
// low) gives the drawn part as fractions of the frame's height, the same in all four places: `--pic-drawn-top`,
// `--pic-drawn-foot`.
let watcher: IntersectionObserver | undefined;
/** the form the watcher was made for (another form on the same page, and it is made again) */
let made: string | null = null;
/** the head line's height the watcher was made for */
let under = 0;
/** the band of the frame the form draws in, as fractions of its height cut from the top and from the foot */
let drawn = { top: 0, foot: 0 };
const watching = new Set<HTMLElement>();
const seen = new WeakSet<Element>();
const waiting = new WeakSet<Element>();
/** the way in a frame is playing (its own token, so that a way in given up does not end a later one) */
const ins = new WeakMap<Element, object>();

/** the head line's height where a frame stands */
const headAt = (el: Element) => parseFloat(getComputedStyle(el).getPropertyValue('--head')) || 0;

const fraction = (s: CSSStyleDeclaration, name: string) => Math.min(0.49, Math.max(0, parseFloat(s.getPropertyValue(name)) || 0));

/** Some of what the frame draws shows: a box that only touches the edge already counts as intersecting, with nothing
 * of it seen. */
const shows = (e: IntersectionObserverEntry) => {
	if (!e.isIntersecting || e.intersectionRatio <= 0) return false;
	const r = e.boundingClientRect;
	const i = e.intersectionRect;
	return i.bottom > r.top + r.height * drawn.top && i.top < r.bottom - r.height * drawn.foot;
};

/** The way in has played: every animation and transition it started in the frame (its picture and marks too) is over,
 * also when something held them (the phone menu stops them); then the frame is left as any other. */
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

const report = (entries: IntersectionObserverEntry[]) => {
	for (const e of entries) {
		const el = e.target as HTMLElement;
		if (!watching.has(el)) continue;
		const now = shows(e);
		if (now) el.dataset.picLive = '';
		else delete el.dataset.picLive;
		if (seen.has(el)) continue;
		if (!now) {
			waiting.add(el);
			el.dataset.picWait = '';
			continue;
		}
		seen.add(el);
		if (!waiting.has(el)) continue;
		delete el.dataset.picWait;
		el.dataset.picIn = '';
		settle(el);
	}
};

const make = (el: Element) => {
	const s = getComputedStyle(el);
	under = parseFloat(s.getPropertyValue('--head')) || 0;
	drawn = { top: fraction(s, '--pic-drawn-top'), foot: fraction(s, '--pic-drawn-foot') };
	// past an edge by a hair: far under the least step of a layout (1/64 px) over the tallest frame. The first bit of a
	// frame past the edge it was touching, and with a drawn band, the first bit of the band (coming in at the foot of the
	// window the frame's top shows first; at the head line, its foot) — and every fiftieth of the frame besides, for a
	// window too low to hold the band whole
	const hair = 1e-6;
	const steps = drawn.top || drawn.foot ? Array.from({ length: 51 }, (_, i) => i / 50) : [];
	const threshold = [...new Set([0, hair, drawn.top + hair, drawn.foot + hair, ...steps])].sort((a, b) => a - b);
	return new IntersectionObserver(report, { rootMargin: `${-under}px 0px 0px`, threshold });
};

/** After a resize: if the head line changed height, the frames are watched again under the new one. */
const refit = () => {
	const one = watching.values().next().value;
	if (!watcher || !one) return;
	if (headAt(one) === under) return;
	const rest = watcher.takeRecords();
	watcher.disconnect();
	report(rest);
	watcher = make(one);
	for (const el of watching) watcher.observe(el);
};

// The watcher is made a moment after the first frames are attached: the page says which form it shows in its own effect,
// which runs after its frames' attachments, and the form's style has to be on when a frame is measured.
let starting = false;
const start = () => {
	starting = false;
	const one = watching.values().next().value;
	if (watcher || !one) return;
	made = shown;
	watcher = make(one);
	window.addEventListener('resize', refit);
	for (const el of watching) watcher.observe(el);
};

/** The attachment of a frame: watched while a form is shown, and left alone otherwise. */
export const frame = (el: HTMLElement) => {
	if (!shown) return;
	watching.add(el);
	if (watcher && made !== shown) {
		// another form on the same page: its style comes on with the page's effect, so the watcher is made again after it
		watcher.disconnect();
		watcher = undefined;
		window.removeEventListener('resize', refit);
	}
	if (watcher) watcher.observe(el);
	else if (!starting) {
		starting = true;
		queueMicrotask(start);
	}
	return () => {
		// reports already queued: this frame's are dropped (it may be watched again at once), the others' are read now
		const rest = watcher?.takeRecords().filter((e) => e.target !== el) ?? [];
		watcher?.unobserve(el);
		watching.delete(el);
		ins.delete(el);
		seen.delete(el);
		waiting.delete(el);
		delete el.dataset.picLive;
		delete el.dataset.picWait;
		delete el.dataset.picIn;
		if (watching.size === 0) {
			watcher?.disconnect();
			watcher = undefined;
			window.removeEventListener('resize', refit);
		}
		report(rest);
	};
};
