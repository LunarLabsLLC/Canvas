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
	const classes = names(components, /\.(cv-[\w-]+)/g);
	expect([...classes].sort()).toEqual([
		"cv-badge",
		"cv-badge--error",
		"cv-badge--info",
		"cv-badge--success",
		"cv-badge--warning",
		"cv-button",
		"cv-button--danger",
		"cv-button--ghost",
		"cv-button--lg",
		"cv-button--secondary",
		"cv-button--sm",
		"cv-card",
		"cv-card--elevated",
		"cv-divider",
		"cv-divider--vertical",
		"cv-input",
		"cv-kbd",
		"cv-link",
		"cv-skeleton",
		"cv-spinner",
	]);
});

test("every variable in use is declared", () => {
	const declared = names(css, /(--[\w-]+):/g);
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

test("every animated component respects reduced motion", () => {
	for (const block of components.split(/\n(?=\.cv-[\w]+ \{)/)) {
		if (/^\t(?:animation|transition):/m.test(block))
			expect(block).toContain("prefers-reduced-motion: reduce");
	}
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
