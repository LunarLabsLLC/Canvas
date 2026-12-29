import { formatOklch, parseOklch, toHex } from "../color/math.js";
import { type Palette, palette, type Ramp } from "../color/palette.js";
import { type SemanticColors, semantic } from "../color/semantic.js";
import { shadow } from "../scale/elevation.js";
import { breakpoint, density, radius, space, zIndex } from "../scale/layout.js";
import { duration, ease, spring } from "../scale/motion.js";
import { font, fontWeight, text } from "../scale/typography.js";

export interface ColorValue {
	colorSpace: "oklch";
	components: [lightness: number, chroma: number, hue: number];
	alpha?: number;
	hex: string;
}

export interface Dimension {
	value: number;
	unit: "px" | "rem";
}

export interface ShadowValue {
	color: ColorValue;
	offsetX: Dimension;
	offsetY: Dimension;
	blur: Dimension;
	spread: Dimension;
}

export interface TypographyValue {
	fontFamily: string;
	fontSize: Dimension;
	fontWeight: string;
	letterSpacing: Dimension;
	lineHeight: number;
}

export type Token =
	| { $type: "color"; $value: ColorValue | string }
	| { $type: "dimension"; $value: Dimension }
	| { $type: "duration"; $value: { value: number; unit: "ms" } }
	| { $type: "cubicBezier"; $value: readonly number[] }
	| { $type: "fontFamily"; $value: string[] }
	| { $type: "fontWeight" | "number"; $value: number }
	| { $type: "shadow"; $value: ShadowValue[] }
	| { $type: "typography"; $value: TypographyValue };

export interface TokenGroup {
	[name: string]: TokenGroup | Token;
}

const ROOT_FONT_SIZE = 16;

const round = (value: number) => Number(value.toFixed(4));

const mapValues = <Name extends string | number, Input, Output>(
	record: Readonly<Partial<Record<Name, Input>>>,
	convert: (value: Input) => Output,
) =>
	Object.fromEntries(
		Object.entries<Input>(record as Record<string, Input>).map(
			([name, value]) => [name, convert(value)],
		),
	) as Record<Name, Output>;

const px = (value: number): Dimension => ({ value, unit: "px" });
const rem = (value: number): Dimension => ({
	value: round(value / ROOT_FONT_SIZE),
	unit: "rem",
});

const remToken = (value: number): Token => ({
	$type: "dimension",
	$value: rem(value),
});
const pxToken = (value: number): Token => ({
	$type: "dimension",
	$value: px(value),
});
const numberToken = (value: number): Token => ({
	$type: "number",
	$value: value,
});

function colorValue(input: string, hex?: string): ColorValue {
	const color = parseOklch(input);
	return {
		colorSpace: "oklch",
		components: [round(color.l), round(color.c), round(color.h)],
		...(color.alpha < 1 && { alpha: color.alpha }),
		hex: (hex ?? toHex({ ...color, alpha: 1 })).toLowerCase(),
	};
}

const rampTokens = (ramp: Ramp) =>
	mapValues(
		ramp,
		({ oklch, hex }): Token => ({
			$type: "color",
			$value: colorValue(oklch, hex),
		}),
	);

export const paletteTokens = (ramps: Partial<Palette>): TokenGroup =>
	mapValues(ramps, rampTokens);

export const semanticTokens = (colors: SemanticColors): TokenGroup =>
	mapValues(
		colors,
		(value): Token => ({
			$type: "color",
			$value: value.startsWith("{") ? value : colorValue(value),
		}),
	);

export const primitiveTokens = {
	color: paletteTokens(palette),
	font: mapValues(
		font,
		(families): Token => ({
			$type: "fontFamily",
			$value: families,
		}),
	),
	"font-weight": mapValues(
		fontWeight,
		(weight): Token => ({
			$type: "fontWeight",
			$value: weight,
		}),
	),
	text: mapValues(
		text,
		(style): Token => ({
			$type: "typography",
			$value: {
				fontFamily: `{font.${style.font}}`,
				fontSize: rem(style.size),
				fontWeight: `{font-weight.${style.weight}}`,
				letterSpacing: rem(style.letterSpacing),
				lineHeight: round(style.lineHeight / style.size),
			},
		}),
	),
	space: mapValues(space, remToken),
	radius: mapValues(radius, pxToken),
	shadow: mapValues(
		shadow,
		(layers): Token => ({
			$type: "shadow",
			$value: layers.map(({ x, y, blur, spread, color }) => ({
				color: colorValue(color),
				offsetX: px(x),
				offsetY: px(y),
				blur: px(blur),
				spread: px(spread),
			})),
		}),
	),
	duration: mapValues(
		duration,
		(value): Token => ({
			$type: "duration",
			$value: { value, unit: "ms" },
		}),
	),
	ease: mapValues(
		ease,
		(value): Token => ({
			$type: "cubicBezier",
			$value: value,
		}),
	),
	spring: mapValues(spring, (parameters) => mapValues(parameters, numberToken)),
	"z-index": mapValues(zIndex, numberToken),
	breakpoint: mapValues(breakpoint, remToken),
	density: mapValues(density, (level) => mapValues(level, remToken)),
} satisfies TokenGroup;

export const designTokens: TokenGroup = {
	...primitiveTokens,
	color: { ...primitiveTokens.color, ...semanticTokens(semantic) },
};

export const isToken = (node: TokenGroup | Token): node is Token =>
	"$value" in node;

export function* walk(
	group: TokenGroup,
	path: string[] = [],
): Generator<[path: string[], token: Token]> {
	for (const [name, node] of Object.entries(group)) {
		if (isToken(node)) yield [[...path, name], node];
		else yield* walk(node, [...path, name]);
	}
}

export const colorToCss = ({ components: [l, c, h], alpha = 1 }: ColorValue) =>
	formatOklch({ l, c, h, alpha });
