import { expect, test } from "bun:test";
import { integrityOf, type Layout, problemsIn } from "../../scripts/cdn/layout";

const svg = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';

function layout(changes: Record<string, string> = {}): Layout {
	const files = new Map(
		Object.entries({
			"LICENSE.txt": "License",
			"css/canvas.css": "a{}",
			"css/canvas.min.css": "a{}",
			"icons/linear.svg": svg,
			"icons/linear/check.svg": svg,
			"icons/manifest.json": '[{"name":"check","styles":["linear"]}]',
			"themes/themes.css": "a{}",
			"tokens/tokens.css": "a{}",
			...changes,
		}),
	);
	return files.set("integrity.json", JSON.stringify(integrityOf(files)));
}

test("a complete layout has no problems", () => {
	expect(problemsIn(layout())).toEqual([]);
});

test("missing icons and changed files are reported", () => {
	const files = layout();
	files.delete("icons/linear/check.svg");
	expect(problemsIn(files)).toEqual([
		"icons/linear/check.svg is missing",
		"integrity.json does not match the files",
	]);
});

test("files that would break on another host are reported", () => {
	expect(
		problemsIn(
			layout({
				"css/canvas.css": '@import "./base.css";',
				"css/canvas.min.css": "a{background:url(data:image/png;base64,)}",
				"icons/linear.svg": "<svg></svg>",
				"icons/linear/check.svg": `${svg}<script></script>`,
				"themes/../dark.css": "a{}",
				"tokens/tokens.css": 'a{background:url("x.png")}',
				"tokens/tokens.js": "",
			}),
		).sort(),
	).toEqual([
		"css/canvas.css loads another file",
		"icons/linear.svg does not open on its own",
		"icons/linear/check.svg has a script or an outside reference",
		"themes/../dark.css is not a plain path",
		"tokens/tokens.css loads another file",
		"tokens/tokens.js has no content type",
	]);
});
