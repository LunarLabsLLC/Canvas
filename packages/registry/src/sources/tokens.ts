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

export const tokensModule = {
	item: "lib/tokens",
	path: "packages/tokens/src/index.ts",
	target: "@lib/canvas/tokens.ts",
	content: `${Object.values(declarations).join("\n\n")}\n`,
};

export function checkTokenImports(path: string, source: string) {
	for (const [, names = ""] of source.matchAll(
		/import(?: type)? \{([^}]*)\} from "@lunarlabs\/canvas-tokens"/g,
	))
		for (const name of names.match(/[A-Za-z]\w*/g) ?? [])
			if (name !== "type" && !Object.hasOwn(declarations, name))
				throw new Error(`${path} imports ${name}, which lib/tokens lacks`);
}
