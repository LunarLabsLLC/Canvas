import { Glob } from "bun";
import manifest from "../../../blocks/package.json";
import { replaceImports } from "../imports";
import {
	anyFramework,
	namespace,
	type RegistryFile,
	type RegistryItem,
	reactFrameworks,
} from "../item";
import type { Metadata } from "../metadata/metadata";
import { cssItemsFor } from "./css";

export async function blockItems(
	packages: string,
	owners: Map<string, string>,
) {
	const root = `${packages}/blocks/src`;
	const read = (path: string) => Bun.file(`${root}/${path}`);
	const file = async (path: string, target: string): Promise<RegistryFile> => ({
		path: `packages/blocks/src/${path}`,
		target: `@components/canvas/${target}`,
		type: path.endsWith(".tsx") ? "registry:block" : "registry:file",
		content: await read(path).text(),
	});
	const items: RegistryItem[] = [];
	function styles(
		name: string,
		title: string,
		sheet: RegistryFile,
		dependency: string,
	) {
		items.push({
			name,
			type: "registry:lib",
			title,
			description: `Styles for ${title}.`,
			categories: ["internals"],
			dependencies: [],
			registryDependencies: [namespace + dependency],
			files: [sheet],
			meta: {
				type: "lib",
				version: "",
				frameworks: anyFramework,
				accessibility: [],
				css: { items: [dependency], tokens: [] },
				peerDependencies: {},
			},
		});
	}
	styles(
		"lib/blocks",
		"Canvas Blocks",
		await file("base.css", "styles/blocks.css"),
		"css/base",
	);
	for (const path of [...new Glob("*/*/block.json").scanSync(root)].sort()) {
		const [category = "", slug = ""] = path.split("/");
		const {
			title,
			description,
			accessibility,
			section,
			html,
		}: Metadata & { section: string; html: boolean } = await read(path).json();
		const folder = `${category}/${slug}`;
		const sheet = `lib/blocks-${slug}`;
		styles(
			sheet,
			title,
			await file(`${folder}/style.css`, `styles/blocks/${slug}.css`),
			"lib/blocks",
		);
		const source = await file(`${folder}/index.tsx`, `blocks/${slug}.tsx`);
		const components = new Set<string>();
		source.content = replaceImports(source.content, (specifier) => {
			if (specifier === "react") return specifier;
			const component = specifier.match(
				/^@lunarlabs\/canvas-ui\/([\w-]+)$/,
			)?.[1];
			if (!component)
				throw new Error(`${path} imports unsupported ${specifier}`);
			components.add(component);
			return `@/components/canvas/${component}`;
		});
		const entry = (
			name: string,
			source: RegistryFile,
			dependencies: string[],
			react: boolean,
		): RegistryItem => ({
			name,
			type: "registry:block",
			title,
			description,
			categories: [category, section],
			dependencies: [],
			registryDependencies: [sheet, ...dependencies].map(
				(item) => namespace + item,
			),
			files: [source],
			meta: {
				type: "block",
				version: "",
				accessibility,
				frameworks: react ? reactFrameworks : anyFramework,
				css: { items: react ? [sheet] : [sheet, ...dependencies], tokens: [] },
				peerDependencies: react ? manifest.peerDependencies : {},
			},
		});
		items.push(entry(`block/${slug}`, source, [...components].sort(), true));
		if (html) {
			const markup = await file(`${folder}/index.html`, `blocks/${slug}.html`);
			items.push(
				entry(
					`html/${slug}`,
					markup,
					cssItemsFor(
						markup.content.match(/class="[^"]*"/g)?.join(" ") ?? "",
						owners,
						path,
					),
					false,
				),
			);
		}
	}
	return items;
}
