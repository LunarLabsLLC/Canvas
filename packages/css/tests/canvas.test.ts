import { expect, test } from "bun:test";
import { canvasCss, minify } from "../scripts/assemble";

const css = await canvasCss();
const minified = minify(css);
const components = css.slice(css.indexOf("@layer canvas.components {"));
const authored = css.slice(css.indexOf("@layer canvas.base {"));

const names = (text: string, pattern: RegExp) =>
	new Set([...text.matchAll(pattern)].map(([, name]) => name ?? ""));

test("layers are declared before any rule", () => {
	expect(css).toStartWith(
		"@layer canvas.reset, canvas.tokens, canvas.base, canvas.components;",
	);
});

test("ships every component, variant and size", () => {
	const classes = [...names(components, /\.(cv-[\w-]+)/g)].sort();
	const variants = new Map<string, string[]>();
	for (const name of classes) {
		const [base = name, variant] = name.split("--");
		variants.set(base, [
			...(variants.get(base) ?? []),
			...(variant === undefined ? [] : [variant]),
		]);
	}
	expect(
		[...variants].map(([base, list]) => [base, ...list].join(" ")),
	).toMatchSnapshot();
});

const setWhileRunning = [
	"--active-tab-height",
	"--active-tab-left",
	"--active-tab-top",
	"--active-tab-width",
	"--anchor-width",
	"--at",
	"--available-height",
	"--base",
	"--drawer-grow",
	"--drawer-snap",
	"--drawer-swipe",
	"--grid-columns",
	"--gutter",
	"--grid-width",
	"--color",
	"--color-hue",
	"--keyboard-inset",
	"--level",
	"--pinned-end",
	"--pinned-start",
	"--progress",
	"--room",
	"--rows",
	"--size",
	"--toast-count",
	"--toast-front-height",
	"--toast-height",
	"--toast-index",
	"--toast-offset",
	"--toast-stack-height",
	"--toast-swipe-x",
	"--toast-swipe-y",
	"--transform-origin",
	"--y",
];

test("every variable in use is declared or set while running", () => {
	const declared = new Set([...names(css, /(--[\w-]+):/g), ...setWhileRunning]);
	const missing = [...names(css, /var\((--[\w-]+)/g)].filter(
		(name) => !declared.has(name),
	);
	expect(missing).toEqual([]);
});

test("authored rules use logical properties only", () => {
	const physical = authored.match(
		/^\s*(?:(?:(?:margin|padding|border|inset)-)?(?:top|right|bottom|left)|(?:min-|max-)?(?:width|height)|text-align:\s*(?:left|right))\b.*$/gm,
	);
	expect(physical).toBeNull();
});

test("every moving part respects reduced motion", async () => {
	const source = new URL("../src/", import.meta.url).pathname;
	for (const path of new Bun.Glob("components/**/*.css").scanSync(source)) {
		const sheet = await Bun.file(`${source}${path}`).text();
		const still = [
			...sheet.matchAll(
				/^@media \(prefers-reduced-motion: reduce\) \{\n(.*?)^\}/gms,
			),
		].join("\n");
		for (const [, selector = "", body = ""] of sheet.matchAll(
			/^([.:][^{]+) \{\n(.*?)^\}/gms,
		))
			if (
				/^\t(?:animation: (?!none)|transition:[^;]*\b(?:translate|scale|rotate|size|stroke-dashoffset)\b)/m.test(
					body,
				)
			)
				expect(still).toContain(selector);
	}
});

test("menu items drop native button and link styles", () => {
	const [, rule] = components.match(/^\.cv-menu-item \{\n(.*?)^\}/ms) ?? [];
	for (const reset of [
		"inline-size: 100%",
		"border: 0",
		"background-color: transparent",
		"color: inherit",
		"text-align: start",
		"text-decoration: none",
	])
		expect(rule).toContain(`\t${reset};\n`);
});

test("keeps a visible focus ring", () => {
	expect(authored).toContain("outline: 2px solid var(--cv-color-focus-ring)");
	expect(authored).not.toMatch(/outline(?:-style)?:\s*(?:none|0)\b/);
});

test("minified output is smaller and keeps every class and variable", () => {
	expect(minified.length).toBeLessThan(css.length);
	expect(names(minified, /\.(cv-[\w-]+)/g)).toEqual(
		names(css, /\.(cv-[\w-]+)/g),
	);
	expect(names(minified, /(--cv-[\w-]+):/g)).toEqual(
		names(css, /(--cv-[\w-]+):/g),
	);
});
