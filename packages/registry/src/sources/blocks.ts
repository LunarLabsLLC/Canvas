import { posix } from "node:path";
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
	const shared = new Map(
		[...new Glob("*/*.tsx").scanSync(root)]
			.sort()
			.map((path) => [path.slice(0, -4), posix.basename(path, ".tsx")]),
	);
	function resolveImports(source: RegistryFile) {
		const components = new Set<string>();
		source.content = replaceImports(source.content, (specifier) => {
			if (specifier === "react") return specifier;
			if (specifier === "@lunarlabs/canvas-motion") {
				components.add("motion/animate");
				return "@/lib/canvas/motion/primitives/animate";
			}
			const folder = posix.dirname(
				source.path.slice("packages/blocks/src/".length),
			);
			const helper = shared.get(posix.join(folder, specifier));
			if (helper) {
				components.add(`lib/${helper}`);
				return `@/components/canvas/blocks/${helper}`;
			}
			const component = specifier.match(
				/^@lunarlabs\/canvas-ui\/([\w-]+)$/,
			)?.[1];
			if (!component)
				throw new Error(`${source.path} imports unsupported ${specifier}`);
			components.add(component);
			return `@/components/canvas/${component}`;
		});

		return [...components].sort();
	}
	for (const [path, name] of shared) {
		const module = await file(`${path}.tsx`, `blocks/${name}.tsx`);
		const files = [module];
		if (await read(`${path}.css`).exists())
			files.push(await file(`${path}.css`, `styles/blocks/${name}.css`));
		items.push({
			name: `lib/${name}`,
			type: "registry:lib",
			title: name,
			description: `Shared ${name} for Canvas Blocks.`,
			categories: ["internals"],
			dependencies: [],
			registryDependencies: resolveImports(module).map(
				(item) => namespace + item,
			),
			files,
			meta: {
				type: "lib",
				version: "",
				frameworks: reactFrameworks,
				accessibility: [],
				css: { items: [], tokens: [] },
				peerDependencies: manifest.peerDependencies,
			},
		});
	}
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
		const components = resolveImports(source);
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
		items.push(entry(`block/${slug}`, source, components, true));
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
