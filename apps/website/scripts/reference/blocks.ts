import type { RegistryItem } from "../../../../packages/registry/src/item";
import { closure } from "./build";

const root = "packages/blocks/src/";

export function buildBlocks(registry: RegistryItem[]) {
	const byName = new Map(registry.map((item) => [item.name, item]));
	return registry
		.filter((item) => item.name.startsWith("block/"))
		.map((item) => {
			const slug = item.name.slice("block/".length);
			const [category, section] = item.categories;
			const required = closure(item, byName);
			const shared = required
				.filter((dep) => dep.meta.type === "lib")
				.flatMap((dep) => dep.files.map((file) => file.path))
				.filter((path) => /^packages\/blocks\/src\/[^/]+\/[^/]+$/.test(path))
				.map((path) => path.slice(root.length));
			const dependencies = required
				.filter((dep) => dep.meta.type === "ui")
				.map((dep) => dep.name)
				.sort();
			return {
				slug,
				category,
				section,
				title: item.title,
				description: item.description,
				accessibility: item.meta.accessibility,
				shared,
				dependencies,
				html: byName.has(`html/${slug}`),
				href: `/blocks/${slug}/`,
			};
		});
}

export type Block = ReturnType<typeof buildBlocks>[number];
