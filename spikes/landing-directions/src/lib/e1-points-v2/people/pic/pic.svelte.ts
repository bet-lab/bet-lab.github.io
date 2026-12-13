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

/** Called by each People page: while it is open, the document says which form its frames take. */
export const usePics = () => {
	$effect(() => {
		const v = picOf();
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
// again. A frame first reported out of the window waits in its form's first state (`data-pic-wait`, out of sight) and
// comes in when it reaches the window. What is watched is the box the frame stands in, not the frame: a form may move
// or clip the frame while it waits (a print held lower, a window still shut), and the frame must come in as soon as its
// place is in the window, whatever it looks like before.
let watcher: IntersectionObserver | undefined;
/** the box watched → its frame, and when it began to be watched (a report from before that is not about it) */
const watched = new WeakMap<Element, { el: HTMLElement; since: number }>();
const seen = new WeakSet<Element>();
const waiting = new WeakSet<Element>();
const ins = new WeakMap<Element, number>();

const watch = () =>
	(watcher ??= new IntersectionObserver((entries) => {
		for (const e of entries) {
			const w = watched.get(e.target);
			if (!w || e.time < w.since) continue;
			const el = w.el;
			if (e.isIntersecting) el.dataset.picLive = '';
			else delete el.dataset.picLive;
			if (seen.has(el)) continue;
			if (!e.isIntersecting) {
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
	}));

/** The attachment of a frame: watched while a form is shown, and left alone otherwise. */
export const frame = (el: HTMLElement) => {
	if (!picOf()) return;
	const w = watch();
	const box = el.parentElement ?? el;
	watched.set(box, { el, since: performance.now() });
	w.observe(box);
	return () => {
		w.unobserve(box);
		watched.delete(box);
		clearTimeout(ins.get(el));
		seen.delete(el);
		waiting.delete(el);
		delete el.dataset.picLive;
		delete el.dataset.picWait;
		delete el.dataset.picIn;
	};
};
