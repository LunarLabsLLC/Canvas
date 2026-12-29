import {
	paletteTokens,
	primitiveTokens,
	semanticTokens,
	type Token,
	type TokenGroup,
	tokensStudio,
	walk,
} from "@lunarlabs/canvas-tokens";
import { createThemes, type ThemeFamily } from "../create/create.js";
import { parseThemeSettings, type ThemeSettings } from "../create/settings.js";
import { fontsFor, radiusFor } from "./css.js";

const EXTENSION = "io.github.lunarlabsllc.canvas";

const print = (value: unknown) => `${JSON.stringify(value, null, "\t")}\n`;

const tokens = <Value>(
	values: Record<string, Value>,
	token: (value: Value) => Token,
): TokenGroup =>
	Object.fromEntries(
		Object.entries(values).map(([name, value]) => [name, token(value)]),
	);

function primitives(themes: ThemeFamily): TokenGroup {
	const [shared] = themes;
	return {
		color: paletteTokens(shared.palette),
		font: tokens(fontsFor(shared), (families) => ({
			$type: "fontFamily",
			$value: [...families],
		})),
		radius: tokens(radiusFor(shared), (value) => ({
			$type: "dimension",
			$value: { value, unit: "px" },
		})),
		...(shared.density && {
			density: primitiveTokens.density[shared.density],
		}),
	};
}

const tokenTree = (themes: ThemeFamily): TokenGroup => ({
	...primitives(themes),
	theme: Object.fromEntries(
		themes.map(({ name, colors }) => [name, { color: semanticTokens(colors) }]),
	),
});

export const designTokensJson = (
	themes: ThemeFamily,
	settings: ThemeSettings,
) =>
	print({
		$extensions: { [EXTENSION]: { settings } },
		...tokenTree(themes),
	});

export const tokensStudioJson = (themes: ThemeFamily) =>
	print(
		tokensStudio(
			primitives(themes),
			Object.fromEntries(themes.map(({ name, colors }) => [name, colors])),
		),
	);

const child = (node: unknown, name: string): unknown =>
	typeof node === "object" && node !== null && Object.hasOwn(node, name)
		? (node as Record<string, unknown>)[name]
		: undefined;

const equal = (first: unknown, second: unknown): boolean => {
	if (typeof first !== "object" || first === null) return first === second;
	if (typeof second !== "object" || second === null) return false;
	const names = Object.keys(first);
	return (
		names.length === Object.keys(second).length &&
		names.every((name) => equal(child(first, name), child(second, name)))
	);
};

export interface ImportedTheme {
	settings: ThemeSettings;
	changedTokens: string[];
}

export function importTheme(source: string): ImportedTheme {
	let file: unknown;
	try {
		file = JSON.parse(source);
	} catch {
		throw new Error("The file is not valid JSON");
	}
	const stored = child(
		child(child(file, "$extensions"), EXTENSION),
		"settings",
	);
	if (stored === undefined)
		throw new Error("The file has no Canvas theme settings");
	const settings = parseThemeSettings(stored);
	const changedTokens = [...walk(tokenTree(createThemes(settings)))]
		.filter(
			([path, token]) =>
				!equal(token.$value, child(path.reduce(child, file), "$value")),
		)
		.map(([path]) => path.join("."));
	return { settings, changedTokens };
}
