/**
 * Everything that touches the graph view's internal (undocumented) state lives here.
 * Each access is checked, so a change in a future Obsidian version makes the
 * related feature switch off instead of throwing.
 *
 * Checked against Obsidian 1.15.0:
 *   view.dataEngine (global graph) or view.engine (local graph)
 *   engine.colorGroupOptions.getColoredQueries(): { query, color: { a, rgb } }[]
 *   view.renderer.nodes[]: { id, type, color: { a, rgb } | null, circle, text, render() }
 *   view.renderer.links[]: { source, target, line, arrow, render() }
 *   view.renderer.changed()
 *   view.renderer.highlightNode: the node under the pointer, or null (checked against 1.15.1)
 *   engine.getOptions() / engine.setOptions(options): the graph's filters, display and forces
 */
import type { View } from "obsidian";

export interface ColorGroup {
	query: string;
	rgb: number;
	alpha: number;
}

interface GraphColor {
	a: number;
	rgb: number;
}

interface DisplayObject {
	alpha: number;
}

export interface GraphNode {
	id: string;
	type: string;
	color: GraphColor | null;
	renderer: GraphRenderer;
	circle?: DisplayObject | null;
	text?: DisplayObject | null;
	render(): void;
}

export interface GraphLink {
	source: GraphNode;
	target: GraphNode;
	renderer: GraphRenderer;
	line?: DisplayObject | null;
	arrow?: DisplayObject | null;
	render(): void;
}

export interface GraphRenderer {
	nodes: GraphNode[];
	links: GraphLink[];
	changed(): void;
	/** The node under the pointer (undocumented, like the rest: read with care). */
	highlightNode?: unknown;
}

interface ColorGroupOptions {
	getColoredQueries(): { query: string; color: GraphColor | null }[];
}

interface GraphEngine {
	colorGroupOptions?: ColorGroupOptions;
}

type GraphLikeView = View & {
	dataEngine?: GraphEngine;
	engine?: GraphEngine;
	renderer?: GraphRenderer;
};

function isObject(v: unknown): v is Record<string, unknown> {
	return typeof v === "object" && v !== null;
}

export function normalizeGroups(raw: unknown): ColorGroup[] | null {
	if (!Array.isArray(raw)) return null;
	const out: ColorGroup[] = [];
	for (const g of raw) {
		if (!isObject(g)) continue;
		const query = typeof g.query === "string" ? g.query : "";
		const color = isObject(g.color) ? g.color : null;
		if (!color || typeof color.rgb !== "number") continue;
		const alpha = typeof color.a === "number" ? color.a : 1;
		out.push({ query, rgb: color.rgb, alpha });
	}
	return out;
}

/** Color groups as currently shown in the graph's own settings panel. */
export function readLiveGroups(view: View): ColorGroup[] | null {
	try {
		const v = view as GraphLikeView;
		const engine = v.dataEngine ?? v.engine;
		const opts = engine?.colorGroupOptions;
		if (!opts || typeof opts.getColoredQueries !== "function") return null;
		return normalizeGroups(opts.getColoredQueries());
	} catch {
		return null;
	}
}

export function getRenderer(view: View): GraphRenderer | null {
	const r = (view as GraphLikeView).renderer;
	if (!isObject(r)) return null;
	if (!Array.isArray(r.nodes) || !Array.isArray(r.links) || typeof r.changed !== "function") return null;
	return r;
}

/** Legend key of the row for nodes that no color group colors (never a query of the graph). */
export const UNGROUPED = "graph-legend:ungrouped";

/** Fill color of a node as an RGB integer, or null if it has no group color. */
export function nodeRgb(node: GraphNode): number | null {
	const c = node.color;
	return isObject(c) && typeof c.rgb === "number" ? c.rgb : null;
}

/**
 * The node under the pointer, as the graph itself tracks it. Only read, never set.
 * Null when there is none, or when this Obsidian version keeps it somewhere else.
 */
export function hoveredNode(view: View): GraphNode | null {
	try {
		const node = getRenderer(view)?.highlightNode;
		return isObject(node) && typeof node.id === "string" ? (node as unknown as GraphNode) : null;
	} catch {
		return null;
	}
}

interface WritableColorGroupOptions extends ColorGroupOptions {
	setColorQueries(groups: { query: string; color: GraphColor | null }[]): void;
}

interface GraphPluginInstance {
	options?: { colorGroups?: unknown } & Record<string, unknown>;
	saveOptions?: () => void;
}

/**
 * Rewrites the color group queries of an open graph view (global or local).
 * The view saves its own settings after that. Returns true if something changed.
 */
export function rewriteLiveGroupQueries(view: View, rewrite: (q: string) => string): boolean {
	try {
		const v = view as GraphLikeView & { dataEngine?: { updateSearch?: () => void }; engine?: { updateSearch?: () => void } };
		const engine = (v.dataEngine ?? v.engine);
		const opts = engine?.colorGroupOptions as WritableColorGroupOptions | undefined;
		if (!opts || typeof opts.getColoredQueries !== "function" || typeof opts.setColorQueries !== "function") return false;
		const groups = opts.getColoredQueries();
		let changed = false;
		const next = groups.map((g) => {
			const q = rewrite(g.query);
			if (q !== g.query) changed = true;
			return { query: q, color: g.color };
		});
		if (!changed) return false;
		opts.setColorQueries(next);
		if (typeof engine?.updateSearch === "function") engine.updateSearch();
		return true;
	} catch {
		return false;
	}
}

/** The core graph plugin's stored options (what graph.json holds), if reachable. */
export function getGraphPluginInstance(app: unknown): GraphPluginInstance | null {
	try {
		const a = app as { internalPlugins?: { getPluginById?: (id: string) => { instance?: unknown } | null } };
		const inst = a.internalPlugins?.getPluginById?.("graph")?.instance;
		return isObject(inst) ? (inst) : null;
	} catch {
		return null;
	}
}

/** Rewrites queries in a raw colorGroups array (as stored in graph.json). */
export function rewriteRawGroups(raw: unknown, rewrite: (q: string) => string): { groups: unknown[]; changed: boolean } | null {
	if (!Array.isArray(raw)) return null;
	let changed = false;
	const groups = raw.map((g: unknown) => {
		if (!isObject(g) || typeof g.query !== "string") return g;
		const q = rewrite(g.query);
		if (q === g.query) return g;
		changed = true;
		return { ...g, query: q };
	});
	return { groups, changed };
}

/**
 * Sets the color of one color group (matched by query) in an open graph view.
 * The view saves its own settings after that. Returns true if something changed.
 */
export function setLiveGroupColor(view: View, query: string, rgb: number): boolean {
	try {
		const v = view as GraphLikeView & { dataEngine?: { updateSearch?: () => void }; engine?: { updateSearch?: () => void } };
		const engine = v.dataEngine ?? v.engine;
		const opts = engine?.colorGroupOptions as WritableColorGroupOptions | undefined;
		if (!opts || typeof opts.getColoredQueries !== "function" || typeof opts.setColorQueries !== "function") return false;
		let changed = false;
		const next = opts.getColoredQueries().map((g) => {
			if (g.query !== query || (g.color && g.color.rgb === rgb)) return { query: g.query, color: g.color };
			changed = true;
			return { query: g.query, color: { a: g.color?.a ?? 1, rgb } };
		});
		if (!changed) return false;
		opts.setColorQueries(next);
		if (typeof engine?.updateSearch === "function") engine.updateSearch();
		return true;
	} catch {
		return false;
	}
}

/** Sets the color of one group in a raw colorGroups array (as stored in graph.json). */
export function setRawGroupColor(raw: unknown, query: string, rgb: number): { groups: unknown[]; changed: boolean } | null {
	if (!Array.isArray(raw)) return null;
	let changed = false;
	const groups = raw.map((g: unknown) => {
		if (!isObject(g) || g.query !== query) return g;
		const color = isObject(g.color) ? g.color : {};
		if (color.rgb === rgb) return g;
		changed = true;
		return { ...g, color: { ...color, a: typeof color.a === "number" ? color.a : 1, rgb } };
	});
	return { groups, changed };
}

/**
 * Replaces the whole list of color groups of an open graph view (new order, new or changed groups).
 * The view saves its own settings after that. Returns false if the view's groups are not reachable.
 */
export function setLiveGroups(view: View, groups: ColorGroup[]): boolean {
	try {
		const v = view as GraphLikeView & { dataEngine?: { updateSearch?: () => void }; engine?: { updateSearch?: () => void } };
		const engine = v.dataEngine ?? v.engine;
		const opts = engine?.colorGroupOptions as WritableColorGroupOptions | undefined;
		if (!opts || typeof opts.getColoredQueries !== "function" || typeof opts.setColorQueries !== "function") return false;
		opts.setColorQueries(groups.map((g) => ({ query: g.query, color: { a: g.alpha, rgb: g.rgb } })));
		if (typeof engine?.updateSearch === "function") engine.updateSearch();
		return true;
	} catch {
		return false;
	}
}

/**
 * The stored colorGroups array (graph.json) rewritten to the given list.
 * Groups that were there keep any extra fields they had; the same query may appear more than once.
 */
export function mergeRawGroups(raw: unknown, groups: ColorGroup[]): unknown[] {
	const pool = Array.isArray(raw) ? raw.filter(isObject) : [];
	const used = new Set<Record<string, unknown>>();
	return groups.map((g) => {
		const old = pool.find((x) => !used.has(x) && x.query === g.query);
		if (old) used.add(old);
		const color = old && isObject(old.color) ? old.color : {};
		return { ...(old ?? {}), query: g.query, color: { ...color, a: g.alpha, rgb: g.rgb } };
	});
}

/** Opens Obsidian's own search with a query (core Search plugin). Returns false if it is off. */
export function openGlobalSearch(app: unknown, query: string): boolean {
	try {
		const a = app as { internalPlugins?: { getPluginById?: (id: string) => { enabled?: boolean; instance?: unknown } | null } };
		const plugin = a.internalPlugins?.getPluginById?.("global-search");
		const inst = plugin?.instance as { openGlobalSearch?: (q: string) => void } | undefined;
		if (!plugin?.enabled || typeof inst?.openGlobalSearch !== "function") return false;
		inst.openGlobalSearch(query);
		return true;
	} catch {
		return false;
	}
}

interface OptionsEngine {
	getOptions?: () => unknown;
	setOptions?: (options: Record<string, unknown>) => void;
}

/** The options an open graph view shows now (filters, display, forces, a local graph's depth), or null. */
export function readGraphOptions(view: View): Record<string, unknown> | null {
	try {
		const v = view as GraphLikeView & { dataEngine?: OptionsEngine; engine?: OptionsEngine };
		const engine = v.dataEngine ?? v.engine;
		if (typeof engine?.getOptions !== "function") return null;
		const o = engine.getOptions();
		return isObject(o) ? o : null;
	} catch {
		return null;
	}
}

/**
 * Puts some options into an open graph view; the others stay as they are.
 * The view redraws itself and saves its own state. Returns false if the view's options are not reachable.
 */
export function setGraphOptions(view: View, options: Record<string, unknown>): boolean {
	try {
		const v = view as GraphLikeView & { dataEngine?: OptionsEngine; engine?: OptionsEngine };
		const engine = v.dataEngine ?? v.engine;
		if (typeof engine?.getOptions !== "function" || typeof engine.setOptions !== "function") return false;
		const now = engine.getOptions();
		if (!isObject(now)) return false;
		engine.setOptions({ ...now, ...options });
		return true;
	} catch {
		return false;
	}
}
