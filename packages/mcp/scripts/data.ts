import { buildBlocks } from "../../../apps/website/scripts/reference/blocks";
import {
	buildReference,
	closure,
} from "../../../apps/website/scripts/reference/build";
import { buildDocuments } from "../../../apps/website/scripts/reference/documents";
import { examples } from "../../../apps/website/src/lib/examples";
import { effects } from "../../../apps/website/src/lib/motion";
import { generateItems } from "../../registry/src/generate";
import type { RegistryItem } from "../../registry/src/item";
import { cssSource } from "../../registry/src/sources/css";
import {
	type Data,
	type Icon,
	type IconStyle,
	type Item,
	iconStyles,
	itemTypes,
} from "../src/data";

const packages = new URL("../../", import.meta.url);

async function readIcons(registry: RegistryItem[]): Promise<Icon[]> {
	const drawings = new Map<string, Partial<Record<IconStyle, string>>>();
	for (const style of iconStyles)
		for (const { path, content } of registry.find(
			({ name }) => name === `icons/${style}`,
		)?.files ?? []) {
			const name = path.slice(path.lastIndexOf("/") + 1, -".svg".length);
			drawings.set(name, { ...drawings.get(name), [style]: content });
		}
	return Promise.all(
		[...drawings].map(async ([name, svg]) => {
			const { category, tags, aliases } = await Bun.file(
				new URL(`icons/src/meta/${name}.json`, packages),
			).json();
			return { name, category, tags, aliases, svg: svg as Icon["svg"] };
		}),
	);
}

export async function buildData(): Promise<Data> {
	const registry = await generateItems();
	const [reference, { owners }, icons] = await Promise.all([
		buildReference(undefined, registry),
		cssSource(packages.pathname),
		readIcons(registry),
	]);
	const pages = await buildDocuments(reference, buildBlocks(registry));
	const byName = new Map(registry.map((item) => [item.name, item]));
	const sheetOf = (selector = "") => `css/${owners.get(`.${selector}`)}`;

	const pagesOf = ({ name, meta }: RegistryItem) => {
		const [, slug = ""] = name.split("/");
		if (meta.type === "ui") return [`/docs/react/${name}/`];
		if (meta.type === "block") return [`/blocks/${slug}/`];
		if (meta.type === "motion")
			return effects.flatMap(({ effect, href }) =>
				effect === slug ? [href] : [],
			);
		return examples.flatMap(({ classes, href }) =>
			sheetOf(classes[0]) === name ? [href] : [],
		);
	};

	const keywordsOf = (item: RegistryItem) => [
		...item.categories,
		...(reference
			.find(({ name }) => name === item.name)
			?.parts.map((part) => part.name) ?? []),
		...examples
			.filter(({ classes }) => sheetOf(classes[0]) === item.name)
			.flatMap(({ title, classes }) => [title, ...classes]),
	];

	const items = registry.flatMap((item): Item[] => {
		const type = itemTypes.find((known) => known === item.meta.type);
		if (!type) return [];
		const [, ...required] = closure(item, byName);
		return [
			{
				name: item.name,
				type,
				title: item.title,
				description: item.description,
				keywords: keywordsOf(item),
				frameworks: item.meta.frameworks,
				requires: required
					.filter(({ meta }) => meta.type !== "lib" && meta.type !== "hook")
					.map(({ name }) => name)
					.sort(),
				packages: [
					...new Set(
						[item, ...required].flatMap(({ dependencies, meta }) => [
							...dependencies,
							...Object.entries(meta.peerDependencies).map(
								([name, range]) => `${name}@${range}`,
							),
						]),
					),
				].sort(),
				accessibility: item.meta.accessibility,
				pages: pagesOf(item),
			},
		];
	});
	return { items, icons, pages };
}
