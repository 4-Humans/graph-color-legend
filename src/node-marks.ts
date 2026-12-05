/**
 * Marks drawn on the graph's own nodes, inside their render() (see highlight.ts, which calls paint()):
 *
 *  - Rings: a note in several color groups gets a ring around its dot, one piece per other group,
 *    in that group's color. The dot itself keeps the color the graph gave it.
 *  - Pointing at a node: the notes of the group that gave it its color glow (full alpha);
 *    the notes it shares another group with pulse in their own colors while the pointer stays.
 *
 * Nothing is added to the graph but a child of the node's own circle, which goes with the node.
 */
import { GraphNode, GraphRenderer } from "./graph-internals";

/** Ring around the dot, in radii of the dot: inner and outer edge (chosen on the live graph). */
export const RING_INNER = 1.55;
export const RING_OUTER = 2.1;
/** At most this many other groups in a ring; more are left out. */
export const RING_MAX = 6;
/** Below this radius on screen (px) the dot is too small for a ring. */
const RING_MIN_PX = 4;
/** Gap between the pieces of a ring, in radians. */
const RING_GAP = 0.18;

/** Pulse of the shared groups: the UI library's timing (1200 ms, ease-in-out); alpha low and high. */
const PULSE_MS = 1200;
const PULSE_LOW = 0.2;
/** With reduced motion: a steady glow, a little below full. */
const STEADY_ALPHA = 0.7;

interface Drawable {
	alpha: number;
	visible: boolean;
	destroyed?: boolean;
	worldTransform?: { a: number; b: number };
	getLocalBounds?: () => { x: number; y: number; width: number; height: number };
	addChild?: (child: Drawable) => unknown;
	removeChild?: (child: Drawable) => unknown;
	destroy?: () => void;
	clear?: () => unknown;
	beginFill?: (color: number, alpha?: number) => unknown;
	moveTo?: (x: number, y: number) => unknown;
	lineTo?: (x: number, y: number) => unknown;
	arc?: (cx: number, cy: number, r: number, start: number, end: number, anticlockwise?: boolean) => unknown;
	closePath?: () => unknown;
	endFill?: () => unknown;
}

type Ctor = new () => Drawable;

interface MarkedNode extends GraphNode {
	gclRing?: Drawable & { gclKey?: string };
}

interface RendererMarks {
	/** Node id → colors of the ring (the other groups of the note). */
	rings: Map<string, number[]> | null;
	glow: Set<string>;
	pulse: Set<string>;
	start: number;
	steady: boolean;
	win: Window | null;
	frame: number;
}

function canDraw(g: Drawable): boolean {
	return (
		typeof g.clear === "function" &&
		typeof g.beginFill === "function" &&
		typeof g.moveTo === "function" &&
		typeof g.lineTo === "function" &&
		typeof g.arc === "function" &&
		typeof g.endFill === "function"
	);
}

export class NodeMarks {
	private marks = new Map<GraphRenderer, RendererMarks>();
	/** False once drawing a ring failed (a future graph without these methods): rings switch off. */
	private ringsOk = true;

	private stateOf(renderer: GraphRenderer): RendererMarks {
		let m = this.marks.get(renderer);
		if (!m) {
			m = { rings: null, glow: new Set(), pulse: new Set(), start: 0, steady: false, win: null, frame: 0 };
			this.marks.set(renderer, m);
		}
		return m;
	}

	/** Rings of this graph; null takes them away. */
	setRings(renderer: GraphRenderer, rings: Map<string, number[]> | null): void {
		const m = this.stateOf(renderer);
		m.rings = rings && rings.size > 0 ? rings : null;
		if (!m.rings) this.dropRings(renderer);
		this.changed(renderer);
	}

	/** Nodes that glow and pulse while the pointer is on a node; empty sets clear it. */
	setHover(renderer: GraphRenderer, glow: Set<string>, pulse: Set<string>, win: Window): void {
		const m = this.stateOf(renderer);
		const same = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((id) => b.has(id));
		if (same(glow, m.glow) && same(pulse, m.pulse)) return;
		m.glow = glow;
		m.pulse = pulse;
		m.start = performance.now();
		m.win = win;
		m.steady = win.matchMedia("(prefers-reduced-motion: reduce)").matches;
		this.stopLoop(m);
		if (pulse.size > 0 && !m.steady) this.loop(renderer, m);
		this.changed(renderer);
	}

	/** Called from the node's render(), after the graph has drawn it. */
	paint(node: GraphNode): void {
		const m = this.marks.get(node.renderer);
		if (!m) return;
		const circle = node.circle as Drawable | null | undefined;
		if (!circle) return;
		if (m.pulse.has(node.id)) {
			const a = m.steady ? STEADY_ALPHA : PULSE_LOW + (1 - PULSE_LOW) * this.phase(m);
			circle.alpha = a;
			if (node.text) node.text.alpha = Math.max(node.text.alpha, a);
		} else if (m.glow.has(node.id)) {
			circle.alpha = 1;
			if (node.text) node.text.alpha = Math.max(node.text.alpha, 0.9);
		}
		this.paintRing(node, circle, m.rings?.get(node.id) ?? null);
	}

	destroy(): void {
		for (const [renderer, m] of this.marks) {
			this.stopLoop(m);
			this.dropRings(renderer);
			this.changed(renderer);
		}
		this.marks.clear();
	}

	/** A renderer that went away (its graph closed). */
	forget(renderer: GraphRenderer): void {
		const m = this.marks.get(renderer);
		if (!m) return;
		this.stopLoop(m);
		this.dropRings(renderer);
		this.marks.delete(renderer);
		this.changed(renderer);
	}

	// ---- inside ----------------------------------------------------------------

	/** 0..1..0 over one period, eased in and out like the legend rows. */
	private phase(m: RendererMarks): number {
		const t = ((performance.now() - m.start) % PULSE_MS) / PULSE_MS;
		return (1 - Math.cos(2 * Math.PI * t)) / 2;
	}

	/** The graph redraws only when told to: while something pulses, every frame. */
	private loop(renderer: GraphRenderer, m: RendererMarks): void {
		const win = m.win;
		if (!win) return;
		const step = () => {
			m.frame = 0;
			if (m.pulse.size === 0 || m.steady || this.marks.get(renderer) !== m) return;
			this.changed(renderer);
			m.frame = win.requestAnimationFrame(step);
		};
		m.frame = win.requestAnimationFrame(step);
	}

	private stopLoop(m: RendererMarks): void {
		if (m.frame && m.win) m.win.cancelAnimationFrame(m.frame);
		m.frame = 0;
	}

	private changed(renderer: GraphRenderer): void {
		try {
			renderer.changed();
		} catch {
			// ignore
		}
	}

	private paintRing(node: MarkedNode, circle: Drawable, colors: number[] | null): void {
		let ring = node.gclRing;
		if (!colors || !this.ringsOk) {
			if (ring && !ring.destroyed) ring.visible = false;
			return;
		}
		try {
			if (!ring || ring.destroyed) {
				const Graphics = circle.constructor as Ctor;
				ring = new Graphics();
				if (!canDraw(ring) || typeof circle.addChild !== "function" || typeof circle.getLocalBounds !== "function") {
					this.ringsOk = false;
					return;
				}
				circle.addChild(ring);
				node.gclRing = ring;
			}
			// Measure the dot without the ring.
			ring.visible = false;
			const b = circle.getLocalBounds?.();
			if (!b || !(b.width > 0)) return;
			const r = b.width / 2;
			const t = circle.worldTransform;
			const scale = t ? Math.hypot(t.a, t.b) : 1;
			if (r * scale < RING_MIN_PX) return;
			ring.visible = true;
			const key = `${colors.join(",")}|${r.toFixed(3)}`;
			if (ring.gclKey === key) return;
			ring.gclKey = key;
			drawRing(ring, b.x + r, b.y + r, r, colors);
		} catch {
			this.ringsOk = false;
			if (ring && !ring.destroyed) ring.visible = false;
		}
	}

	private dropRings(renderer: GraphRenderer): void {
		for (const node of renderer.nodes as MarkedNode[]) {
			const ring = node.gclRing;
			if (!ring) continue;
			try {
				(node.circle as Drawable | null | undefined)?.removeChild?.(ring);
				ring.destroy?.();
			} catch {
				// ignore
			}
			node.gclRing = undefined;
		}
	}
}

/** One piece per color, clockwise from the top, with a small gap between pieces. */
function drawRing(g: Drawable, cx: number, cy: number, r: number, colors: number[]): void {
	const inner = r * RING_INNER;
	const outer = r * RING_OUTER;
	const n = colors.length;
	const gap = n > 1 ? RING_GAP : 0;
	const top = -Math.PI / 2;
	g.clear?.();
	colors.forEach((color, i) => {
		const a0 = top + (2 * Math.PI * i) / n + gap / 2;
		const a1 = top + (2 * Math.PI * (i + 1)) / n - gap / 2;
		g.beginFill?.(color, 1);
		g.moveTo?.(cx + outer * Math.cos(a0), cy + outer * Math.sin(a0));
		g.arc?.(cx, cy, outer, a0, a1);
		g.lineTo?.(cx + inner * Math.cos(a1), cy + inner * Math.sin(a1));
		g.arc?.(cx, cy, inner, a1, a0, true);
		g.closePath?.();
		g.endFill?.();
	});
}
