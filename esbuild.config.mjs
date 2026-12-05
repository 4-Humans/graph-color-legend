import esbuild from "esbuild";
import { readFileSync } from "fs";
import process from "process";

const { version } = JSON.parse(readFileSync("manifest.json", "utf8"));

const prod = process.argv[2] === "production";

const context = await esbuild.context({
	entryPoints: ["src/main.ts"],
	bundle: true,
	external: ["obsidian", "electron", "@codemirror/*", "@lezer/*"],
	format: "cjs",
	target: "es2020",
	logLevel: "info",
	sourcemap: prod ? false : "inline",
	// Who made it and under which license, for anyone who finds this file on its own.
	banner: { js: `/*! Graph Color Legend ${version}, (c) 2026 4 Humans, https://4humans.io. Apache License 2.0, see LICENSE and NOTICE at https://github.com/4-Humans/graph-color-legend */` },
	treeShaking: true,
	minify: prod,
	outfile: "main.js",
});

if (prod) {
	await context.rebuild();
	process.exit(0);
} else {
	await context.watch();
}
