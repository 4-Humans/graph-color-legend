import assert from "node:assert/strict";
import { currentValues, optionsFor, partsOf, pickOptions, sameOptions, sanitizeOptions, sanitizeParts } from "./views.bundle.mjs";

const plain = (o) => ({ ...o });

// What Obsidian's global graph returns from getOptions(), trimmed.
const graph = {
	search: "path:Work/",
	showTags: true,
	showAttachments: false,
	hideUnresolved: true,
	showOrphans: false,
	colorGroups: [{ query: "tag:#a", color: { a: 1, rgb: 1 } }],
	showArrow: true,
	textFadeMultiplier: -1.2,
	nodeSizeMultiplier: 1.5,
	lineSizeMultiplier: 2,
	centerStrength: 0.5,
	repelStrength: 12,
	linkStrength: 1,
	linkDistance: 250,
	scale: 0.8,
	close: false,
	"collapse-filter": true,
};

// Only the chosen parts are taken; colors, zoom and panel state never.
assert.deepEqual(plain(pickOptions(graph, ["colors", "filters"])), {
	search: "path:Work/",
	showTags: true,
	showAttachments: false,
	hideUnresolved: true,
	showOrphans: false,
});
assert.deepEqual(Object.keys(pickOptions(graph, ["display", "forces"])).sort(), [
	"centerStrength",
	"lineSizeMultiplier",
	"linkDistance",
	"linkStrength",
	"nodeSizeMultiplier",
	"repelStrength",
	"showArrow",
	"textFadeMultiplier",
]);
assert.deepEqual(plain(pickOptions(null, ["filters"])), {});
// The global graph has no depth: nothing is invented.
assert.deepEqual(plain(pickOptions(graph, ["depth"])), {});

// A local graph's depth and link directions.
const local = { ...graph, localJumps: 2, localBacklinks: true, localForelinks: false, localInterlinks: true };
assert.deepEqual(plain(pickOptions(local, ["depth"])), { localJumps: 2, localBacklinks: true, localForelinks: false, localInterlinks: true });

// Depth is left out when a view is applied to the global graph.
const saved = pickOptions(local, ["filters", "depth"]);
assert.ok(!("localJumps" in optionsFor(saved, false)));
assert.equal(optionsFor(saved, true).localJumps, 2);

// Stored data is checked: unknown keys, wrong types, endless numbers and long text are dropped or cut.
const dirty = sanitizeOptions({
	search: "x".repeat(5000),
	showTags: "yes",
	repelStrength: Infinity,
	linkDistance: 1e9,
	__proto__: { showTags: true },
	evil: "<img>",
	showArrow: false,
});
assert.equal(dirty.search.length, 2000);
assert.ok(!("showTags" in dirty));
assert.ok(!("repelStrength" in dirty));
assert.equal(dirty.linkDistance, 1e6);
assert.ok(!("evil" in dirty));
assert.equal(dirty.showArrow, false);
assert.deepEqual(plain(sanitizeOptions(null)), {});
assert.deepEqual(plain(sanitizeOptions([1, 2])), {});

// Parts: known ones in the usual order; a view saved before 3.0 holds only colors.
assert.deepEqual(sanitizeParts(["forces", "colors", "nope"]), ["colors", "forces"]);
assert.deepEqual(sanitizeParts("colors"), ["colors"]);
assert.deepEqual(partsOf({ name: "old", groups: [] }), ["colors"]);
assert.deepEqual(partsOf({ name: "new", groups: [], parts: ["filters"] }), ["filters"]);

// Undo keeps the values the graph had for exactly the keys a view changes.
assert.deepEqual(plain(currentValues(graph, { search: "", repelStrength: 3 })), { search: "path:Work/", repelStrength: 12 });
assert.equal(sameOptions(graph, { search: "path:Work/", showTags: true }), true);
assert.equal(sameOptions(graph, { search: "" }), false);
assert.equal(sameOptions(null, {}), false);

console.log("views: ok");
