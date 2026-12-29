import { parseOklch, toHex } from "../color/math.js";
import { semantic } from "../color/semantic.js";
import {
	type ColorValue,
	colorToCss,
	type Dimension,
	primitiveTokens,
	semanticTokens,
	type Token,
	type TokenGroup,
	walk,
} from "./tree.js";

const ROOT_FONT_SIZE = 16;

const dimensionTypes: Record<string, string> = {
	space: "spacing",
	radius: "borderRadius",
	breakpoint: "sizing",
	density: "sizing",
};

const pixels = ({ value, unit }: Dimension) =>
	unit === "rem" ? value * ROOT_FONT_SIZE : value;

const hex = (color: ColorValue) =>
	color.alpha === undefined ? color.hex : toHex(parseOklch(colorToCss(color)));

function studioToken(category: string, token: Token) {
	switch (token.$type) {
		case "color":
			return {
				type: "color",
				value:
					typeof token.$value === "string" ? token.$value : hex(token.$value),
			};
		case "dimension":
			return {
				type: dimensionTypes[category] ?? "dimension",
				value: `${pixels(token.$value)}px`,
			};
		case "duration":
			return { type: "other", value: `${token.$value.value}ms` };
		case "cubicBezier":
			return { type: "other", value: token.$value.join(", ") };
		case "fontFamily":
			return { type: "fontFamilies", value: token.$value[0] };
		case "fontWeight":
			return { type: "fontWeights", value: String(token.$value) };
		case "number":
			return { type: "number", value: String(token.$value) };
		case "shadow":
			return {
				type: "boxShadow",
				value: token.$value.map((layer) => ({
					x: String(pixels(layer.offsetX)),
					y: String(pixels(layer.offsetY)),
					blur: String(pixels(layer.blur)),
					spread: String(pixels(layer.spread)),
					color: hex(layer.color),
					type: "dropShadow",
				})),
			};
		case "typography": {
			const style = token.$value;
			const percent = (value: number) => `${Number((value * 100).toFixed(2))}%`;
			return {
				type: "typography",
				value: {
					fontFamily: style.fontFamily,
					fontWeight: style.fontWeight,
					fontSize: `${pixels(style.fontSize)}px`,
					lineHeight: percent(style.lineHeight),
					letterSpacing: percent(
						style.letterSpacing.value / style.fontSize.value,
					),
				},
			};
		}
	}
}

type StudioSet = { [name: string]: StudioSet | ReturnType<typeof studioToken> };

function studioSet(tokens: TokenGroup): StudioSet {
	const root: StudioSet = {};
	for (const [path, token] of walk(tokens)) {
		let parent = root;
		for (const name of path.slice(0, -1)) {
			parent[name] ??= {};
			parent = parent[name] as StudioSet;
		}
		parent[path.at(-1) ?? ""] = studioToken(path[0] ?? "", token);
	}
	return root;
}

export const tokensStudio = () => ({
	primitives: studioSet(primitiveTokens),
	light: studioSet({ color: semanticTokens(semantic) }),
	$themes: [
		{
			id: "light",
			name: "Light",
			selectedTokenSets: { primitives: "source", light: "enabled" },
		},
	],
	$metadata: { tokenSetOrder: ["primitives", "light"] },
});
