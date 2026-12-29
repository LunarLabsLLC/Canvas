import brand from "../../../../brand/typography.json" with { type: "json" };

const { family, size, lineHeight, weight, letterSpacing } = brand.font;

const families = (stack: string) =>
	stack.split(",").map((name) => name.trim().replaceAll('"', ""));

export type FontName = "heading" | "body" | "mono";

export const font: Record<FontName, string[]> = {
	heading: families(family.heading),
	body: families(family.body),
	mono: families(family.mono),
};

export const fontWeight = weight;

export type TextSize = keyof typeof size;
export type FontWeightName = keyof typeof fontWeight;

export interface TextStyle {
	font: FontName;
	weight: FontWeightName;
	size: number;
	lineHeight: number;
	letterSpacing: number;
}

const ROOT_FONT_SIZE = 16;

const style = (
	name: TextSize,
	role: keyof typeof letterSpacing,
	font: FontName,
	weight: FontWeightName,
): TextStyle => {
	const pixels = Number.parseFloat(size[name]) * ROOT_FONT_SIZE;
	return {
		font,
		weight,
		size: pixels,
		lineHeight: Number.parseFloat(lineHeight[name]) * ROOT_FONT_SIZE,
		letterSpacing: Number.parseFloat(letterSpacing[role]) * pixels,
	};
};

export const text: Record<TextSize, TextStyle> = {
	xs: style("xs", "label", "body", "regular"),
	sm: style("sm", "body", "body", "regular"),
	base: style("base", "body", "body", "regular"),
	lg: style("lg", "body", "body", "regular"),
	xl: style("xl", "heading", "heading", "bold"),
	"2xl": style("2xl", "heading", "heading", "bold"),
	"3xl": style("3xl", "heading", "heading", "extrabold"),
	"4xl": style("4xl", "display", "heading", "extrabold"),
	"5xl": style("5xl", "display", "heading", "extrabold"),
	"6xl": style("6xl", "display", "heading", "extrabold"),
};
