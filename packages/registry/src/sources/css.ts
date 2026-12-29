import { parse } from "node:path";
import { systemCss, themeCss, themes } from "@lunarlabs/canvas-themes";
import { primitivesCss } from "@lunarlabs/canvas-tokens";
import { Glob } from "bun";
import { anyFramework, namespace, type RegistryItem } from "../item";
import { themeMetadata } from "../metadata/assets";
import { cssMetadata } from "../metadata/css";
import { matchMetadata } from "../metadata/metadata";

export interface Sheet {
	name: string;
	category: string;
	path: string;
	css: string;
}

const order =
	"@layer canvas.reset, canvas.tokens, canvas.base, canvas.components;\n";

const layer = (name: string, css: string) =>
	`\n@layer canvas.${name} {\n${css.trimEnd().replace(/^(?=.)/gm, "\t")}\n}\n`;

const matches = (css: string, pattern: RegExp) => [
	...new Set([...css.matchAll(pattern)].map(([, name = ""]) => name)),
];

const defined = (css: string) => [
	...matches(css, /^\s*(--cv-[\w-]+):/gm),
	...matches(css, /^\s*@keyframes ([\w-]+)/gm),
	...matches(css, /^\s*(\.cv-[a-z]+(?:-[a-z]+)*)[\w-]*(?: \{|,)$/gm),
];

const used = (css: string) => [
	...matches(css, /var\((--cv-[\w-]+)/g),
	...matches(css, /animation: ([\w-]+)/g).filter((name) => name !== "none"),
	...matches(css, /(\.cv-[a-z]+(?:-[a-z]+)*)/g),
];

export function ownersOf(sheets: Sheet[]): Map<string, string> {
	const owners = new Map<string, string>();
	for (const { name, css } of sheets)
		for (const symbol of defined(css)) {
			const owner = owners.get(symbol);
			if (owner && owner !== name)
				throw new Error(`${symbol} is defined in both ${owner} and ${name}`);
			owners.set(symbol, name);
		}
	return owners;
}

const ownerOf = (owners: Map<string, string>, symbol: string, user: string) => {
	const defined =
		owners.has(symbol) || !symbol.startsWith(".")
			? symbol
			: [...owners.keys()].find((name) => name.startsWith(`${symbol}-`));
	const owner = defined && owners.get(defined);
	if (!owner) throw new Error(`${user} uses ${symbol}, which no style defines`);
	return owner;
};

const tokensIn = (css: string, owners: Map<string, string>) =>
	matches(css, /var\((--cv-[\w-]+)/g)
		.filter((token) => owners.get(token) === "base")
		.sort();

export const cssItemsFor = (
	source: string,
	owners: Map<string, string>,
	user: string,
) =>
	[
		...new Set(
			matches(source, /\b(cv-[a-z]+(?:-[a-z]+)*)/g).map((name) =>
				ownerOf(owners, `.${name}`, user),
			),
		),
	]
		.map((owner) => `css/${owner}`)
		.sort();

export async function readSheets(root: string): Promise<Sheet[]> {
	const paths = [...new Glob("*/*.css").scanSync(root)].sort();
	return Promise.all(
		paths.map(async (path) => ({
			name: parse(path).name,
			category: parse(path).dir,
			path,
			css: await Bun.file(`${root}/${path}`).text(),
		})),
	);
}

const item = (
	name: string,
	target: string,
	content: string,
	rest: Pick<RegistryItem, "title" | "description" | "categories"> & {
		path: string;
		type: "css" | "theme";
		accessibility: string[];
		dependencies: string[];
		tokens: string[];
	},
): RegistryItem => ({
	name,
	type: "registry:item",
	title: rest.title,
	description: rest.description,
	docs: `Import ${target.slice(1)} in your global stylesheet.`,
	categories: rest.categories,
	dependencies: [],
	registryDependencies: rest.dependencies.map((name) => `${namespace}${name}`),
	files: [{ path: rest.path, type: "registry:file", target, content }],
	meta: {
		type: rest.type,
		version: "",
		frameworks: anyFramework,
		accessibility: rest.accessibility,
		css: { items: [], tokens: rest.tokens },
		peerDependencies: {},
	},
});

export async function cssSource(root: string) {
	const sheets = await readSheets(`${root}/css/src/components`);
	const isGlobal = ({ css }: Sheet) => !css.includes(".cv-");
	const components = sheets.filter((sheet) => !isGlobal(sheet));
	const read = (path: string) => Bun.file(`${root}/css/src/${path}`).text();
	const tokens = `${primitivesCss()}\n${systemCss()}`;
	const base = [
		order,
		layer("reset", await read("reset.css")),
		layer("tokens", tokens),
		layer("base", await read("base.css")),
		...sheets.filter(isGlobal).map(({ css }) => layer("components", css)),
	].join("");
	const owners = ownersOf([
		{ name: "base", category: "foundations", path: "", css: tokens },
		...components,
	]);
	const describe = matchMetadata(
		"CSS component",
		["base", ...components.map(({ name }) => name)],
		cssMetadata,
	);
	const describeTheme = matchMetadata(
		"Theme",
		Object.keys(themes),
		themeMetadata,
	);

	const items = [
		item("css/base", "@components/canvas/styles/base.css", base, {
			...describe("base"),
			type: "css",
			path: "packages/css/src/base.css",
			categories: ["foundations"],
			dependencies: [],
			tokens: [],
		}),
		...components.map(({ name, category, path, css }) => {
			const dependencies = new Set(
				used(css).map((symbol) => ownerOf(owners, symbol, `css/${name}`)),
			);
			dependencies.add("base").delete(name);
			return item(
				`css/${name}`,
				`@components/canvas/styles/${name}.css`,
				order + layer("components", css),
				{
					...describe(name),
					type: "css",
					path: `packages/css/src/components/${path}`,
					categories: [category],
					dependencies: [...dependencies].sort().map((name) => `css/${name}`),
					tokens: tokensIn(css, owners),
				},
			);
		}),
		...Object.values(themes).map((theme) =>
			item(
				`theme/${theme.name}`,
				`@components/canvas/styles/themes/${theme.name}.css`,
				order + layer("tokens", themeCss(theme)),
				{
					...describeTheme(theme.name),
					type: "theme",
					path: "packages/themes/src/themes.ts",
					categories: ["themes"],
					dependencies: ["css/base"],
					tokens: [],
				},
			),
		),
	];
	return { items, owners };
}
