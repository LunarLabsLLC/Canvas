import { cssRule, tailwindPreset } from "@lunarlabs/canvas-tokens";
import type { ThemeFamily } from "../create/create.js";
import { customCss, customRules } from "./css.js";

const { colors, fontFamily, borderRadius } = tailwindPreset.theme.extend;

export const tailwindCss = (themes: ThemeFamily) =>
	`${customCss(themes)}\n${cssRule("@theme inline", [
		...Object.keys(colors).map(
			(name) => `--color-${name}: var(--cv-color-${name});`,
		),
		...Object.entries(borderRadius).map(
			([name, value]) => `--radius-${name}: ${value};`,
		),
		...Object.entries(fontFamily).map(
			([name, value]) => `--font-${name}: ${value};`,
		),
	])}`;

const properties = (declarations: string[]) =>
	Object.fromEntries(
		declarations.map((line) => {
			const colon = line.indexOf(": ");
			return [line.slice(0, colon), line.slice(colon + 2, -1)];
		}),
	);

export function tailwindPresetModule(themes: ThemeFamily): string {
	const base = customRules(themes).map(({ selector, media, declarations }) => {
		const rule = { [selector]: properties(declarations) };
		return media ? { [`@media ${media}`]: rule } : rule;
	});
	const literal = (value: unknown) =>
		JSON.stringify(value, null, "\t").replaceAll("\n", "\n\t");
	return `export default {
	theme: ${literal({ extend: { colors, fontFamily, borderRadius } })},
	plugins: [({ addBase }) => addBase(${literal(base)})],
};
`;
}
