/**
 * Graph views: what a saved view keeps besides the color groups, as plain data.
 * The option names are the ones Obsidian's graph keeps in graph.json (and in a local graph's state).
 * No Obsidian imports here, so the module can be tested on its own.
 */

/** Parts of a view the person picks when saving it. */
export type ViewPart = "colors" | "filters" | "display" | "forces" | "depth";

export const VIEW_PARTS: ViewPart[] = ["colors", "filters", "display", "forces", "depth"];

/** Graph options in each part (besides "colors", which are the color groups). */
export const PART_KEYS: Record<Exclude<ViewPart, "colors">, readonly string[]> = {
	filters: ["search", "showTags", "showAttachments", "hideUnresolved", "showOrphans"],
	display: ["showArrow", "textFadeMultiplier", "nodeSizeMultiplier", "lineSizeMultiplier"],
	forces: ["centerStrength", "repelStrength", "linkStrength", "linkDistance"],
	depth: ["localJumps", "localBacklinks", "localForelinks", "localInterlinks"],
};

export type GraphOptionValue = string | number | boolean;
export type GraphOptions = Record<string, GraphOptionValue>;

const ALL_KEYS = new Set(Object.values(PART_KEYS).flat());
const MAX_SEARCH = 2000;

/** One option value as it may be stored, or null if it is not one. */
function cleanValue(key: string, v: unknown): GraphOptionValue | null {
	if (key === "search") return typeof v === "string" ? v.slice(0, MAX_SEARCH) : null;
	if (typeof v === "boolean") return v;
	if (typeof v === "number" && Number.isFinite(v)) return Math.min(1e6, Math.max(-1e6, v));
	return null;
}

/** The known graph options of the chosen parts, taken from the graph's options. */
export function pickOptions(options: Record<string, unknown> | null, parts: readonly ViewPart[]): GraphOptions {
	const out: GraphOptions = Object.create(null) as GraphOptions;
	if (!options) return out;
	for (const part of parts) {
		if (part === "colors") continue;
		for (const key of PART_KEYS[part]) {
			const v = cleanValue(key, options[key]);
			if (v !== null) out[key] = v;
		}
	}
	return out;
}

/** Stored options checked one by one (data.json can come from a synced vault). */
export function sanitizeOptions(v: unknown): GraphOptions {
	const out: GraphOptions = Object.create(null) as GraphOptions;
	if (typeof v !== "object" || v === null || Array.isArray(v)) return out;
	for (const [key, value] of Object.entries(v as Record<string, unknown>)) {
		if (!ALL_KEYS.has(key)) continue;
		const clean = cleanValue(key, value);
		if (clean !== null) out[key] = clean;
	}
	return out;
}

export function sanitizeParts(v: unknown): ViewPart[] {
	if (!Array.isArray(v)) return ["colors"];
	return VIEW_PARTS.filter((p) => v.includes(p));
}

/** Which parts a saved view holds, in the usual order (a view saved before 3.0 holds only colors). */
export function partsOf(view: { parts?: ViewPart[] }): ViewPart[] {
	return view.parts ?? ["colors"];
}

/**
 * Options of a view that a graph can take: a local graph's depth means nothing to the global graph,
 * so those are left out there.
 */
export function optionsFor(options: GraphOptions, isLocal: boolean): GraphOptions {
	const out: GraphOptions = Object.create(null) as GraphOptions;
	for (const [key, value] of Object.entries(options)) {
		if (!isLocal && PART_KEYS.depth.includes(key)) continue;
		out[key] = value;
	}
	return out;
}

/** The same keys as `options`, with the values a graph has now (for undo). */
export function currentValues(now: Record<string, unknown> | null, options: GraphOptions): GraphOptions {
	const out: GraphOptions = Object.create(null) as GraphOptions;
	if (!now) return out;
	for (const key of Object.keys(options)) {
		const v = cleanValue(key, now[key]);
		if (v !== null) out[key] = v;
	}
	return out;
}

/** True when the graph shows these options already. */
export function sameOptions(now: Record<string, unknown> | null, options: GraphOptions): boolean {
	if (!now) return false;
	return Object.entries(options).every(([k, v]) => now[k] === v);
}
