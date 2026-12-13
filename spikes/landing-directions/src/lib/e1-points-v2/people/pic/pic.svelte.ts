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
// frame stands, and it comes in as soon as a pixel of it shows: inside the window and below the head line, which stands
// over the page on its own ground. The line's height is the page's `--head`; the watcher is made again when a resize
// changes it.
let watcher: IntersectionObserver | undefined;
/** the head line's height the watcher was made for */
let under = 0;
const watching = new Set<HTMLElement>();
const seen = new WeakSet<Element>();
const waiting = new WeakSet<Element>();
const ins = new WeakMap<Element, number>();

/** the head line's height where a frame stands */
const headAt = (el: Element) => parseFloat(getComputedStyle(el).getPropertyValue('--head')) || 0;

/** Some of the frame shows: a box that only touches the edge already counts as intersecting, with nothing of it seen. */
const shows = (e: IntersectionObserverEntry) => e.isIntersecting && e.intersectionRatio > 0;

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
		// the way in has played (each form's is under a second and a half); the frame is left as any other
		ins.set(
			el,
			window.setTimeout(() => {
				delete el.dataset.picIn;
			}, 1800)
		);
	}
};

const make = (head: number) => {
	under = head;
	// the second threshold reports the first bit of a frame past the edge it was touching: far under the least step of
	// a layout (1/64 px) over the tallest frame, so any of it showing is past it
	return new IntersectionObserver(report, { rootMargin: `${-head}px 0px 0px`, threshold: [0, 1e-6] });
};

/** After a resize: if the head line changed height, the frames are watched again under the new one. */
const refit = () => {
	const one = watching.values().next().value;
	if (!watcher || !one) return;
	const head = headAt(one);
	if (head === under) return;
	const rest = watcher.takeRecords();
	watcher.disconnect();
	report(rest);
	watcher = make(head);
	for (const el of watching) watcher.observe(el);
};

/** The attachment of a frame: watched while a form is shown, and left alone otherwise. */
export const frame = (el: HTMLElement) => {
	if (!shown) return;
	if (!watcher) {
		watcher = make(headAt(el));
		window.addEventListener('resize', refit);
	}
	watching.add(el);
	watcher.observe(el);
	return () => {
		// reports already queued: this frame's are dropped (it may be watched again at once), the others' are read now
		const rest = watcher?.takeRecords().filter((e) => e.target !== el) ?? [];
		watcher?.unobserve(el);
		watching.delete(el);
		clearTimeout(ins.get(el));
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
