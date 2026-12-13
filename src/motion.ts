/**
 * Smooth folding of the legend and of its sections, with one time and one curve, as Obsidian's folders and
 * the theme's sheets: opening 350 ms on a fast-start curve, closing 250 ms ease-in. Themes set them with
 * --gcl-motion-in / --gcl-motion-out and --gcl-ease-in / --gcl-ease-out; 0ms (or the system's
 * "reduce motion") turns movement off.
 *
 * Nothing is resized frame by frame. The legend stands at its final size at once and only what is seen
 * of it changes (a clip); its outer shadow goes on a layer of its own; rows only fade and shift.
 */

export interface Times {
	inMs: number;
	outMs: number;
	inEase: string;
	outEase: string;
}

const IN_MS = 350;
const OUT_MS = 250;
const IN_EASE = "cubic-bezier(0.33, 1, 0.68, 1)";
const OUT_EASE = "cubic-bezier(0.42, 0, 1, 1)";

function ms(v: string, d: number): number {
	const x = parseFloat(v);
	if (!v.trim() || isNaN(x)) return d;
	return v.trim().endsWith("ms") ? x : v.trim().endsWith("s") ? x * 1000 : x;
}

/** The times of the theme (or the plugin's own), and none when the system asks for less motion. */
export function times(el: HTMLElement): Times {
	const cs = el.win.getComputedStyle(el);
	const reduce = el.win.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
	return {
		inMs: reduce ? 0 : ms(cs.getPropertyValue("--gcl-motion-in"), IN_MS),
		outMs: reduce ? 0 : ms(cs.getPropertyValue("--gcl-motion-out"), OUT_MS),
		inEase: cs.getPropertyValue("--gcl-ease-in").trim() || IN_EASE,
		outEase: cs.getPropertyValue("--gcl-ease-out").trim() || OUT_EASE,
	};
}

/** A cubic Bézier curve as a function of the share of time (0..1). */
function bezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
	const cx = 3 * x1;
	const bx = 3 * (x2 - x1) - cx;
	const ax = 1 - cx - bx;
	const cy = 3 * y1;
	const by = 3 * (y2 - y1) - cy;
	const ay = 1 - cy - by;
	const X = (t: number): number => ((ax * t + bx) * t + cx) * t;
	const Y = (t: number): number => ((ay * t + by) * t + cy) * t;
	const dX = (t: number): number => (3 * ax * t + 2 * bx) * t + cx;
	return (x: number): number => {
		let t = x;
		for (let i = 0; i < 8; i++) {
			const d = dX(t);
			if (Math.abs(d) < 1e-6) break;
			t -= (X(t) - x) / d;
		}
		return Y(Math.min(1, Math.max(0, t)));
	};
}

const KEYWORDS: Record<string, [number, number, number, number]> = {
	linear: [0, 0, 1, 1],
	ease: [0.25, 0.1, 0.25, 1],
	"ease-in": [0.42, 0, 1, 1],
	"ease-out": [0, 0, 0.58, 1],
	"ease-in-out": [0.42, 0, 0.58, 1],
};

function curve(ease: string): (x: number) => number {
	const m = /cubic-bezier\(([^)]+)\)/.exec(ease);
	const nums = m ? m[1].split(",").map((v) => parseFloat(v)) : KEYWORDS[ease.trim()];
	if (nums && nums.length === 4 && nums.every((v) => Number.isFinite(v))) return bezier(nums[0], nums[1], nums[2], nums[3]);
	return bezier(0.33, 1, 0.68, 1);
}

/** The parts of a box shadow, split at the commas between them. */
function shadowParts(bs: string): string[] {
	if (!bs || bs === "none") return [];
	const parts: string[] = [];
	let depth = 0;
	let cur = "";
	for (const ch of bs) {
		if (ch === "(") depth++;
		else if (ch === ")") depth--;
		if (ch === "," && depth === 0) {
			parts.push(cur.trim());
			cur = "";
		} else cur += ch;
	}
	parts.push(cur.trim());
	return parts.filter(Boolean);
}

/** What a move needs from a running animation: to be waited for and to be stopped. */
interface Running {
	finished: Promise<unknown>;
	cancel(): void;
}

/** Insets of a box inside a bigger one: top, right, bottom, left. */
export type Insets = [number, number, number, number];

/** How far `small` lies inside `big` from each side. */
export function insetsOf(small: DOMRect, big: DOMRect): Insets {
	return [
		Math.max(0, small.top - big.top),
		Math.max(0, big.right - small.right),
		Math.max(0, big.bottom - small.bottom),
		Math.max(0, small.left - big.left),
	];
}

const clipOf = (v: number[], radius: string): string => `inset(${v[0]}px ${v[1]}px ${v[2]}px ${v[3]}px round ${radius})`;

/**
 * A clip set frame by frame from a script. Phones' WebView does not draw a clip animated with animate()
 * on a part that blurs what lies behind it (a glass theme); a style set each frame it draws.
 */
function frameClip(el: HTMLElement, from: Insets, to: Insets, d: number, ease: string, radius: string): Running {
	const win = el.win;
	const f = curve(ease);
	const t0 = win.performance.now();
	let raf = 0;
	let resolve: () => void = () => {};
	let reject: (e: unknown) => void = () => {};
	const finished = new Promise<void>((res, rej) => {
		resolve = res;
		reject = rej;
	});
	const set = (p: number): void => {
		el.style.setProperty("clip-path", clipOf(from.map((a, i) => a + (to[i] - a) * p), radius));
	};
	const step = (now: number): void => {
		const x = Math.min(1, (now - t0) / d);
		set(f(x));
		if (x < 1) raf = win.requestAnimationFrame(step);
		else resolve();
	};
	set(0);
	raf = win.requestAnimationFrame(step);
	return {
		finished,
		cancel(): void {
			win.cancelAnimationFrame(raf);
			el.style.removeProperty("clip-path");
			reject(new Error("cancelled"));
		},
	};
}

/**
 * One move at a time for one legend. A new one stops the old where it is and puts every
 * temporary change back.
 */
export class Mover {
	private anims: Running[] = [];
	private after: (() => void)[] = [];
	private token = 0;

	get running(): boolean {
		return this.anims.length > 0;
	}

	stop(): void {
		this.token++;
		const anims = this.anims;
		const after = this.after;
		this.anims = [];
		this.after = [];
		for (const a of anims) {
			try {
				a.cancel();
			} catch {
				// Already gone with its element.
			}
		}
		for (const f of after) f();
	}

	/** Something to put back when the move ends or is stopped. */
	cleanup(f: () => void): void {
		this.after.push(f);
	}

	/** Adds an animation of `el` to the move (Web Animations: transform and opacity only). */
	animate(el: Element, frames: Keyframe[], opt: KeyframeAnimationOptions): void {
		this.anims.push(el.animate(frames, { fill: "both", ...opt }));
	}

	/**
	 * What is seen of `el` goes from `from` insets to `to` insets. Its outer shadow is drawn by a layer of its own
	 * that follows the clip (a clip would cut it off); the element keeps only its inner shadow meanwhile.
	 */
	clip(el: HTMLElement, from: Insets, to: Insets, d: number, ease: string): void {
		const cs = el.win.getComputedStyle(el);
		const radius = cs.borderTopLeftRadius || "0px";
		const glass = [cs.backdropFilter, cs.getPropertyValue("-webkit-backdrop-filter")].some((v) => !!v && v !== "none");
		if (glass) {
			this.anims.push(frameClip(el, from, to, d, ease, radius));
			this.after.push(() => el.style.removeProperty("clip-path"));
		} else {
			this.anims.push(el.animate([{ clipPath: clipOf(from, radius) }, { clipPath: clipOf(to, radius) }], { duration: d, easing: ease, fill: "both" }));
		}
		const parts = shadowParts(cs.boxShadow);
		const outer = parts.filter((p) => !/\binset\b/.test(p)).join(", ");
		if (!outer) return;
		const inner = parts.filter((p) => /\binset\b/.test(p)).join(", ") || "none";
		const parent = el.offsetParent ?? el.parentElement;
		if (!parent) return;
		const pr = parent.getBoundingClientRect();
		const r = el.getBoundingClientRect();
		const shade = (el.parentElement ?? parent).createDiv({ cls: "gcl-shade" });
		shade.setCssProps({
			"--gcl-shade-left": `${r.left - pr.left - parent.clientLeft + parent.scrollLeft}px`,
			"--gcl-shade-top": `${r.top - pr.top - parent.clientTop + parent.scrollTop}px`,
			"--gcl-shade-width": `${r.width}px`,
			"--gcl-shade-height": `${r.height}px`,
			"--gcl-shade-radius": cs.borderRadius,
			"--gcl-shade-shadow": outer,
			"--gcl-shade-z": cs.zIndex === "auto" ? "0" : cs.zIndex,
		});
		el.before(shade);
		const prev = el.style.getPropertyValue("box-shadow");
		const prio = el.style.getPropertyPriority("box-shadow");
		el.style.setProperty("box-shadow", inner, "important");
		this.after.push(() => {
			shade.remove();
			if (prev) el.style.setProperty("box-shadow", prev, prio);
			else el.style.removeProperty("box-shadow");
		});
		// The shade is the legend's own size: it is scaled to what is seen (no repaint), from the top left corner.
		const scale = (v: Insets): string =>
			`translate(${v[3]}px, ${v[0]}px) scale(${Math.max(0.001, (r.width - v[1] - v[3]) / r.width)}, ${Math.max(0.001, (r.height - v[0] - v[2]) / r.height)})`;
		this.anims.push(shade.animate([{ transform: scale(from) }, { transform: scale(to) }], { duration: d, easing: ease, fill: "both" }));
	}

	/** Waits for everything added since `stop()`, puts the temporary changes back, then calls `done`. */
	run(done?: () => void): void {
		const mine = this.token;
		const list = this.anims;
		if (list.length === 0) {
			const after = this.after;
			this.after = [];
			for (const f of after) f();
			done?.();
			return;
		}
		void Promise.all(list.map((a) => a.finished))
			.then(() => {
				if (mine !== this.token) return;
				for (const a of this.anims) {
					try {
						a.cancel();
					} catch {
						// Gone with its element.
					}
				}
				this.anims = [];
				const after = this.after;
				this.after = [];
				for (const f of after) f();
				done?.();
			})
			.catch(() => {
				// Stopped: stop() has put things back.
			});
	}
}
