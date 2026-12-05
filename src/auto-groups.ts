/**
 * "Color the graph": suggests color groups for the notes that have no color yet, by folders,
 * by tags or by the values of a property. Pure helpers (no Obsidian imports), so they can be unit-tested.
 *
 * A note gets the color of the first group that matches it. Every list of items here is therefore
 * kept in the order the groups are written in, and the counts shown to the user follow that order.
 */
import { queryKey, type NoteInfo } from "./query-match";

export type AutoMode = "folders" | "tags" | "property";

/** One suggested color group. */
export interface AutoItem {
	query: string;
	/** Notes without a color that this query matches. */
	ids: string[];
	/** The top-level tag (`tag:#a`) of a family of nested tags; its members get shades of one color. */
	family?: string;
}

/** One way to color the graph. */
export interface AutoOption {
	mode: AutoMode;
	/** The property (mode "property"); the folder the suggested folders lie in (mode "folders", "" for the vault root). */
	key: string;
	/** In writing order: a note takes the first chosen item that matches it. */
	items: AutoItem[];
}

export interface AutoInput {
	/** The notes behind the nodes of the graph. */
	notes: NoteInfo[];
	/** Tags and property values of those notes, as the legend lists them (`tag:#name`, `[key:value]`). */
	tags: AutoItem[];
	properties: AutoItem[];
	/** Ids of the notes no color group colors yet; null when the graph has no groups (all notes are free). */
	free: Set<string> | null;
	/** Queries of the groups the graph already has: they are not suggested again. */
	existing: string[];
}

/** Groups switched on at first: more colors than this are hard to tell apart. */
export const AUTO_MAX_DEFAULT = 12;
/** A folder with this share of the notes is opened up, and its subfolders are suggested instead. */
const DESCEND_SHARE = 0.8;
const MAX_DEPTH = 6;
/** At most this many nested tags of one family get shades of their own; more shades are hard to tell apart. */
export const MAX_SHADES = 4;
/** No more suggestions than this in one list (a vault can have thousands of tags). */
const MAX_ITEMS = 300;

function folderParts(path: string): string[] {
	const parts = path.split("/");
	parts.pop();
	return parts;
}

/** `path:` query for a folder, written the way people write it by hand. */
export function folderQuery(parts: string[]): string {
	const p = parts.join("/") + "/";
	return /^[\p{L}\p{N}_\-./]+$/u.test(p) ? `path:${p}` : `path:"${p}"`;
}

/** Notes grouped by the folder they lie in at this depth (notes right in the parent folder are left out). */
function childFolders(notes: NoteInfo[], depth: number): Map<string, NoteInfo[]> {
	const out = new Map<string, NoteInfo[]>();
	for (const note of notes) {
		const name = folderParts(note.path)[depth];
		if (name === undefined) continue;
		const list = out.get(name);
		if (list) list.push(note);
		else out.set(name, [note]);
	}
	return out;
}

/**
 * Puts items in an order where nobody takes another item's notes by accident. `path:` matches any part
 * of a path, so `path:Notes/` also matches "Meeting Notes/…": the item whose own notes would be taken
 * goes first. Items are otherwise kept by size, largest first.
 */
function orderFolders(items: { item: AutoItem; own: Set<string> }[]): AutoItem[] {
	const bySize = [...items].sort((a, b) => b.item.ids.length - a.item.ids.length || a.item.query.localeCompare(b.item.query));
	const before = new Map<number, Set<number>>();
	bySize.forEach((a, i) => {
		bySize.forEach((b, j) => {
			if (i === j) return;
			// a matches notes that lie in b's folder: b must be written first.
			if (a.item.ids.some((id) => b.own.has(id))) {
				let set = before.get(i);
				if (!set) before.set(i, (set = new Set<number>()));
				set.add(j);
			}
		});
	});
	const done = new Set<number>();
	const out: AutoItem[] = [];
	while (out.length < bySize.length) {
		let next = bySize.findIndex((_x, i) => !done.has(i) && [...(before.get(i) ?? [])].every((j) => done.has(j)));
		// Two folders that match each other's notes (A/B/ and B/A/): no right order, keep the larger first.
		if (next < 0) next = bySize.findIndex((_x, i) => !done.has(i));
		const picked = bySize[next];
		if (!picked) break;
		done.add(next);
		out.push(picked.item);
	}
	return out;
}

function folderOption(notes: NoteInfo[], free: NoteInfo[]): AutoOption {
	let base: string[] = [];
	let pool = notes;
	for (let depth = 0; depth < MAX_DEPTH; depth++) {
		let top: [string, NoteInfo[]] | null = null;
		for (const entry of childFolders(pool, base.length)) if (!top || entry[1].length > top[1].length) top = entry;
		// Nearly everything lies in one folder: its subfolders tell more than the folder itself.
		if (!top || top[1].length < pool.length * DESCEND_SHARE) break;
		if (childFolders(top[1], base.length + 1).size < 2) break;
		base = [...base, top[0]];
		pool = top[1];
	}
	const prefix = base.length ? base.join("/").toLowerCase() + "/" : "";
	const items: { item: AutoItem; own: Set<string> }[] = [];
	for (const [name, list] of childFolders(pool, base.length)) {
		if (!name || name.includes('"')) continue;
		const query = folderQuery([...base, name]);
		const needle = prefix + name.toLowerCase() + "/";
		const own = new Set(list.map((n) => n.id));
		// The same test the graph's search does: the text anywhere in the path, letter case ignored.
		const ids = free.filter((n) => n.path.toLowerCase().includes(needle)).map((n) => n.id);
		if (ids.length > 0) items.push({ item: { query, ids }, own });
	}
	// The largest ones only, cut before the ordering: it compares every pair.
	const top = items.sort((a, b) => b.item.ids.length - a.item.ids.length || a.item.query.localeCompare(b.item.query)).slice(0, MAX_ITEMS);
	return { mode: "folders", key: base.join("/"), items: orderFolders(top) };
}

/**
 * The writing order for tags and property values: the largest first, as the legend will then list them.
 * Only where two of them share notes is the rarer one written first, so a note with a common and a
 * rare tag shows the rare one, which says more about it. `items` come largest first.
 */
function rareBeforeCommon(items: AutoItem[]): AutoItem[] {
	const out: AutoItem[] = [];
	const placed = new Map<string, AutoItem[]>();
	for (const item of items) {
		const shared = new Set<AutoItem>();
		for (const id of item.ids) for (const other of placed.get(id) ?? []) shared.add(other);
		const at = shared.size > 0 ? out.findIndex((o) => shared.has(o)) : -1;
		if (at < 0) out.push(item);
		else out.splice(at, 0, item);
		for (const id of item.ids) {
			const list = placed.get(id);
			if (list) list.push(item);
			else placed.set(id, [item]);
		}
	}
	return out;
}

/** `tag:#a/b` -> "a/b" (null for anything else). */
function tagName(query: string): string | null {
	return query.startsWith("tag:#") ? query.slice(5) : null;
}

/**
 * Items for coloring by tags. A top-level tag stands for itself (`tag:#a` covers `#a/b` too), unless it has
 * two or more nested tags one level down: then it becomes a family. The largest nested tags (up to
 * MAX_SHADES) are written first, each its own group, and the top-level tag after them takes the rest.
 * The members of a family stand together and later get shades of one color.
 */
function tagItems(all: AutoItem[]): AutoItem[] {
	const byName = new Map<string, AutoItem>();
	for (const item of all) {
		const name = tagName(item.query);
		if (name !== null) byName.set(name.toLowerCase(), item);
	}
	const tops = largest(all.filter((i) => !(tagName(i.query) ?? "/").includes("/")));
	const blocks = new Map<AutoItem, AutoItem[]>();
	for (const top of tops) {
		const prefix = (tagName(top.query) ?? "").toLowerCase() + "/";
		const children = largest(
			[...byName]
				.filter(([name]) => name.startsWith(prefix) && !name.slice(prefix.length).includes("/"))
				.map(([, item]) => item),
		).slice(0, MAX_SHADES);
		if (children.length < 2) {
			blocks.set(top, [top]);
			continue;
		}
		const family = top.query;
		const members: AutoItem[] = children.map((c) => ({ query: c.query, ids: c.ids, family }));
		const covered = new Set(children.flatMap((c) => c.ids));
		// The top-level tag takes the notes no member took; it is left out when there are none.
		if (top.ids.some((id) => !covered.has(id))) members.push({ query: top.query, ids: top.ids, family });
		blocks.set(top, members);
	}
	// A rare tag before the common one it shares notes with, a whole family at a time.
	return rareBeforeCommon(tops).flatMap((top) => blocks.get(top) ?? [top]);
}

function largest(items: AutoItem[]): AutoItem[] {
	return [...items].sort((a, b) => b.ids.length - a.ids.length || a.query.localeCompare(b.query)).slice(0, MAX_ITEMS);
}

function onlyFree(items: AutoItem[], free: Set<string> | null): AutoItem[] {
	if (!free) return items.filter((i) => i.ids.length > 0);
	return items.map((i) => ({ query: i.query, ids: i.ids.filter((id) => free.has(id)) })).filter((i) => i.ids.length > 0);
}

/** `[key:value]` -> key (null for anything else). */
function propertyKey(query: string): string | null {
	const m = /^\[([^:\]]+):.*\]$/.exec(query);
	return m ? (m[1] ?? "").trim() : null;
}

/**
 * The ways this graph can be colored, each with at least two groups to offer: folders, then tags,
 * then one option per property (the property most notes have first).
 */
export function autoOptions(input: AutoInput): AutoOption[] {
	const taken = new Set(input.existing.map((q) => queryKey(q)));
	const fresh = (items: AutoItem[]) => items.filter((i) => !taken.has(queryKey(i.query)));
	const freeNotes = input.free ? input.notes.filter((n) => input.free?.has(n.id)) : input.notes;
	const out: AutoOption[] = [];

	const folders = folderOption(input.notes, freeNotes);
	folders.items = fresh(folders.items);
	out.push(folders);

	out.push({ mode: "tags", key: "", items: tagItems(fresh(onlyFree(input.tags, input.free))) });

	const byKey = new Map<string, AutoItem[]>();
	for (const item of fresh(onlyFree(input.properties, input.free))) {
		const key = propertyKey(item.query);
		if (key === null) continue;
		const list = byKey.get(key);
		if (list) list.push(item);
		else byKey.set(key, [item]);
	}
	const props: AutoOption[] = [...byKey].map(([key, items]) => ({ mode: "property", key, items: rareBeforeCommon(largest(items)) }));
	const reach = (o: AutoOption) => new Set(o.items.flatMap((i) => i.ids)).size;
	props.sort((a, b) => reach(b) - reach(a) || a.key.localeCompare(b.key));
	out.push(...props);

	return out.filter((o) => o.items.length >= 2);
}

/**
 * Items in the order they are listed for the user: the one that colors the most notes first
 * (counted with every item switched on, so the order does not jump while items are switched).
 */
export function listed(option: AutoOption): AutoItem[] {
	const { counts } = assign(option, new Set(option.items.map((i) => i.query)));
	const n = (i: AutoItem) => counts.get(i.query) ?? 0;
	const order = (a: AutoItem, b: AutoItem) => n(b) - n(a) || b.ids.length - a.ids.length || a.query.localeCompare(b.query);
	// The members of a family stay together, the family placed by all the notes it colors; its top-level tag last.
	const blocks = new Map<string, AutoItem[]>();
	for (const item of option.items) {
		const key = item.family ?? item.query;
		const list = blocks.get(key);
		if (list) list.push(item);
		else blocks.set(key, [item]);
	}
	const total = (list: AutoItem[]) => list.reduce((sum, i) => sum + n(i), 0);
	const sorted = [...blocks.values()].map((list) =>
		[...list].sort((a, b) => Number(a.query === a.family) - Number(b.query === b.family) || order(a, b)),
	);
	sorted.sort((a, b) => total(b) - total(a) || order(a[0], b[0]));
	return sorted.flat();
}

/**
 * The groups switched on at first: the largest ones, a dozen at most. A group that would color no note
 * (every one of its notes is taken by a group before it) stays off: it would add an empty row and a color.
 */
export function defaultChosen(option: AutoOption): Set<string> {
	const queue = listed(option).map((i) => i.query);
	const chosen = new Set(queue.splice(0, AUTO_MAX_DEFAULT));
	for (;;) {
		const { counts } = assign(option, chosen);
		const empty = [...chosen].filter((q) => (counts.get(q) ?? 0) === 0);
		if (empty.length === 0) return chosen;
		for (const q of empty) chosen.delete(q);
		// Room again: the next ones in line, which may color notes the dropped ones could not.
		while (chosen.size < AUTO_MAX_DEFAULT && queue.length > 0) chosen.add(queue.shift() ?? "");
		if (chosen.size === 0) return chosen;
	}
}

/** How many notes each chosen group will color (first match wins, in writing order), and how many in all. */
export function assign(option: AutoOption, chosen: Set<string>): { counts: Map<string, number>; total: number } {
	const seen = new Set<string>();
	const counts = new Map<string, number>();
	for (const item of option.items) {
		if (!chosen.has(item.query)) continue;
		let n = 0;
		for (const id of item.ids) {
			if (seen.has(id)) continue;
			seen.add(id);
			n++;
		}
		counts.set(item.query, n);
	}
	return { counts, total: seen.size };
}

/** The option that colors the most notes with its first choice; folders win a tie, then tags. */
export function bestOption(options: AutoOption[]): AutoOption | null {
	let best: AutoOption | null = null;
	let most = -1;
	for (const o of options) {
		const total = assign(o, defaultChosen(o)).total;
		if (total > most) [best, most] = [o, total];
	}
	return best;
}

// ---- colors ---------------------------------------------------------------

/** Relative luminance of an RGB integer (WCAG). */
export function luminance(rgb: number): number {
	const channel = (v: number) => {
		const x = v / 255;
		return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
	};
	return 0.2126 * channel((rgb >> 16) & 255) + 0.7152 * channel((rgb >> 8) & 255) + 0.0722 * channel(rgb & 255);
}

export function contrast(a: number, b: number): number {
	const x = luminance(a);
	const y = luminance(b);
	return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Below this a node is hard to see on the graph's background (dark blue on a dark theme, yellow on a light one). */
const MIN_CONTRAST = 2;

function hslToRgb(h: number, s: number, l: number): number {
	const a = s * Math.min(l, 1 - l);
	const f = (n: number) => {
		const k = (n + h / 30) % 12;
		return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
	};
	return (f(0) << 16) | (f(8) << 8) | f(4);
}

function rgbToHsl(rgb: number): [number, number, number] {
	const r = ((rgb >> 16) & 255) / 255;
	const g = ((rgb >> 8) & 255) / 255;
	const b = (rgb & 255) / 255;
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const l = (max + min) / 2;
	if (max === min) return [0, 0, l];
	const d = max - min;
	const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
	let h: number;
	if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
	else if (max === g) h = ((b - r) / d + 2) * 60;
	else h = ((r - g) / d + 4) * 60;
	return [h, s, l];
}

// Colors are compared in OKLab, where equal distances look about equally different to the eye.
function oklab(rgb: number): [number, number, number] {
	const lin = (v: number) => {
		const x = v / 255;
		return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
	};
	const r = lin((rgb >> 16) & 255);
	const g = lin((rgb >> 8) & 255);
	const b = lin(rgb & 255);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const t = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * t,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * t,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * t,
	];
}

/** How different two colors look: 0 for the same color, about 1 between black and white. */
export function colorDistance(a: number, b: number): number {
	const x = oklab(a);
	const y = oklab(b);
	return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

/** The colors that show on this background, in their order. */
export function visibleColors(colors: number[], background: number): number[] {
	return colors.filter((c) => contrast(c, background) >= MIN_CONTRAST);
}

/**
 * Closer than this, two small dots on a graph are hard to tell apart (neighboring shades of one color).
 * The colors of the built-in palette all lie further apart (the closest pair at 0.074), while plain red
 * (#ff0000, a color AI agents like to pick) against the palette's first color, crimson, is 0.069 and counts as similar.
 */
const SIMILAR_DISTANCE = 0.072;

/** Two different colors that are hard to tell apart. The same color is not "similar": that has its own warning. */
export function similarColors(a: number, b: number): boolean {
	return a !== b && colorDistance(a, b) < SIMILAR_DISTANCE;
}

/** Neither one of the colors in use, nor hard to tell from one of them. */
function standsApart(c: number, used: number[]): boolean {
	return used.every((u) => u !== c && colorDistance(u, c) >= SIMILAR_DISTANCE);
}

/**
 * The next color for a new group: the first palette color that stands out on the background and is
 * neither used yet nor hard to tell from a used one; then the first unused one that stands out; when
 * those run out, the unused color that stands out best; then new hues, so two groups never share a
 * color (same-colored groups are highlighted together).
 */
export function nextColor(palette: number[], used: number[], background: number): number {
	const free = palette.filter((c) => !used.includes(c));
	const visible = free.filter((c) => contrast(c, background) >= MIN_CONTRAST);
	const apart = visible.find((c) => standsApart(c, used));
	if (apart !== undefined) return apart;
	const clear = visible[0];
	if (clear !== undefined) return clear;
	if (free.length > 0) return [...free].sort((a, b) => contrast(b, background) - contrast(a, background))[0] ?? 0;
	const light = luminance(background) > 0.4 ? 0.42 : 0.62;
	let fallback: number | null = null;
	for (let i = 0; i < 360; i++) {
		const c = hslToRgb((used.length * 137.508 + i * 23) % 360, 0.7, light);
		if (used.includes(c)) continue;
		if (standsApart(c, used)) return c;
		fallback ??= c;
	}
	return fallback ?? 0x888888;
}

/**
 * A color for a group whose color is the same as, or hard to tell from, another group's: the one that
 * lies furthest from all the other colors and still shows on the background. Palette colors win a tie.
 */
export function distinctColor(palette: number[], others: number[], background: number): number {
	const candidates = [...palette];
	for (const l of [0.62, 0.45, 0.78]) for (let h = 0; h < 360; h += 10) candidates.push(hslToRgb(h, 0.7, l));
	let best = 0x888888;
	let bestGap = -1;
	for (const c of candidates) {
		if (contrast(c, background) < MIN_CONTRAST) continue;
		let gap = Infinity;
		for (const o of others) gap = Math.min(gap, colorDistance(c, o));
		if (gap > bestGap) [best, bestGap] = [c, gap];
	}
	return best;
}

/** Contrast each shade of a tag family should have against the graph's background. */
const SHADE_CONTRAST = 3;

/**
 * `n` shades of one color for the members of a tag family: the same hue, lighter and darker, every one
 * showing on the background and easy to tell from the others. The base color itself is one of them.
 * From light to dark.
 */
export function shadeColors(base: number, n: number, background: number): number[] {
	if (n <= 1) return [base];
	const [h, sat] = rgbToHsl(base);
	const s = Math.max(0.45, sat);
	// Shades of one family sit next to each other, so each should stand out clearly from the background:
	// 3:1 (WCAG non-text contrast) where the hue allows enough steps, else the plugin's usual minimum.
	const lightness = (min: number) => {
		const out: number[] = [];
		for (let l = 0.2; l <= 0.86; l += 0.01) {
			const c = hslToRgb(h, s, l);
			if (contrast(c, background) >= min) out.push(c);
		}
		return out;
	};
	const clear = lightness(SHADE_CONTRAST);
	const steps = clear.length >= n * 4 ? clear : lightness(MIN_CONTRAST);
	if (steps.length === 0) return Array.from({ length: n }, () => base);
	// Light to dark: the lightest step first.
	steps.sort((a, b) => luminance(b) - luminance(a));
	const pick: number[] = [];
	for (let i = 0; i < n; i++) pick.push(steps[Math.round((i * (steps.length - 1)) / (n - 1))] ?? base);
	// Put the base color in place of the shade closest to it, so the family keeps the color it was given.
	let near = 0;
	for (let i = 1; i < pick.length; i++) {
		if (colorDistance(pick[i] ?? base, base) < colorDistance(pick[near] ?? base, base)) near = i;
	}
	const spaced = pick.every((c, i) => i === near || colorDistance(c, base) >= SIMILAR_DISTANCE);
	if (spaced && contrast(base, background) >= MIN_CONTRAST) pick[near] = base;
	// Few visible steps (a pale hue on a light theme): a shade that repeats or comes too close to another
	// one is replaced by a neighboring hue of the same lightness, so no two members share a color.
	for (let i = 0; i < pick.length; i++) {
		const clash = (c: number) => pick.some((o, j) => j !== i && (o === c || similarColors(o, c)));
		const c = pick[i] ?? base;
		if (!clash(c)) continue;
		const [, , l] = rgbToHsl(c);
		for (let shift = 20; shift <= 180; shift += 20) {
			const alt = [hslToRgb((h + shift) % 360, s, l), hslToRgb((h + 360 - shift) % 360, s, l)].find(
				(x) => contrast(x, background) >= MIN_CONTRAST && !clash(x),
			);
			if (alt !== undefined) {
				pick[i] = alt;
				break;
			}
		}
	}
	return pick;
}

/** Positions for `k` of `n` shades, as far apart as they go: both ends first, then evenly between. */
export function spreadSlots(k: number, n: number): number[] {
	if (k <= 0) return [];
	if (k === 1 || n <= 1) return [Math.floor((n - 1) / 2)].slice(0, k);
	const out: number[] = [];
	for (let i = 0; i < k; i++) out.push(Math.round((i * (n - 1)) / (k - 1)));
	return out;
}
