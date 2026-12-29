import { fontWeight, space, text } from "@lunarlabs/canvas-tokens";

const union = (values: object) =>
	Object.keys(values)
		.map((value) => `\n\t| ${JSON.stringify(value)}`)
		.join("");

const declarations: Record<string, string> = {
	FontWeightName: `export type FontWeightName =${union(fontWeight)};`,
	TextSize: `export type TextSize =${union(text)};`,
	space: `export const space = {\n${Object.entries(space)
		.map(([name, value]) => `\t${name}: ${value},\n`)
		.join("")}} as const;`,
};

export const tokenModules = {
	"@lunarlabs/canvas-tokens": {
		item: "lib/tokens",
		title: "Token types",
		description: "Token names and values that Canvas component props accept.",
		path: "packages/tokens/src/index.ts",
		target: "@lib/canvas/tokens.ts",
		content: `${Object.values(declarations).join("\n\n")}\n`,
	},
	"@lunarlabs/canvas-tokens/color": {
		item: "lib/color",
		title: "Colour conversions",
		description: "Converts between hex, sRGB and OKLCH, and measures contrast.",
		path: "packages/tokens/src/color/math.ts",
		target: "@lib/canvas/color.ts",
		content: await Bun.file(
			new URL("../../../tokens/src/color/math.ts", import.meta.url),
		).text(),
	},
};

export function checkTokenImports(path: string, source: string) {
	for (const [, names = ""] of source.matchAll(
		/import(?: type)? \{([^}]*)\} from "@lunarlabs\/canvas-tokens"/g,
	))
		for (const name of names.match(/[A-Za-z]\w*/g) ?? [])
			if (name !== "type" && !Object.hasOwn(declarations, name))
				throw new Error(`${path} imports ${name}, which lib/tokens lacks`);
}
