import { names, styles } from "../../../icons/scripts/catalog";
import { anyFramework, type RegistryItem } from "../item";
import { iconMetadata } from "../metadata/assets";
import { matchMetadata } from "../metadata/metadata";

export function iconItems(root: string): Promise<RegistryItem[]> {
	const describe = matchMetadata("Icon set", styles, iconMetadata);
	return Promise.all(
		styles.map(async (style) => ({
			name: `icons/${style}`,
			type: "registry:item" as const,
			title: describe(style).title,
			description: describe(style).description,
			categories: ["icons"],
			dependencies: [],
			registryDependencies: [],
			files: await Promise.all(
				names.map(async (name) => ({
					path: `packages/icons/src/svg/${style}/${name}.svg`,
					type: "registry:file" as const,
					target: `@components/canvas/icons/${style}/${name}.svg`,
					content: await Bun.file(
						`${root}/icons/src/svg/${style}/${name}.svg`,
					).text(),
				})),
			),
			meta: {
				type: "icon" as const,
				version: "",
				frameworks: anyFramework,
				accessibility: describe(style).accessibility,
				css: { items: [], tokens: [] },
				peerDependencies: {},
			},
		})),
	);
}
