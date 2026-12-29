import { fileURLToPath } from "node:url";
import origins from "../../../origins.json";
import motionManifest from "../../motion/package.json";
import uiManifest from "../../ui/package.json";
import manifest from "../package.json";
import type { RegistryIndex, RegistryItem } from "./item";
import { motionMetadata } from "./metadata/motion";
import { uiMetadata } from "./metadata/ui";
import { blockItems } from "./sources/blocks";
import { cssSource } from "./sources/css";
import { iconItems } from "./sources/icons";
import { uiItems } from "./sources/ui";
import { validateItems } from "./validate";

const packages = fileURLToPath(new URL("../..", import.meta.url));

export async function generateItems(): Promise<RegistryItem[]> {
	const css = await cssSource(packages);
	const items = [
		...css.items,
		...(await blockItems(packages, css.owners)),
		...(await iconItems(packages)),
		...(await uiItems(
			`${packages}/motion/src`,
			motionManifest,
			motionMetadata,
			css.owners,
			"motion",
		)),
		...(await uiItems(
			`${packages}/ui/src`,
			uiManifest,
			uiMetadata,
			css.owners,
		)),
	]
		.map((item) => ({
			...item,
			meta: { ...item.meta, version: manifest.version },
		}))
		.sort((a, b) => (a.name < b.name ? -1 : 1));
	validateItems(items);
	return items;
}

export const indexOf = (items: RegistryItem[]): RegistryIndex => ({
	name: "canvas",
	homepage: origins.site,
	items: items.map((item) => ({
		...item,
		files: item.files.map(({ content: _content, ...file }) => file),
	})),
});

export async function writeRegistry(output: string) {
	const items = await generateItems();
	const index = indexOf(items);
	const write = (name: string, value: unknown) =>
		Bun.write(
			`${output}/${name}.json`,
			`${JSON.stringify(value, null, "\t")}\n`,
		);
	await Promise.all([
		write("index", index),
		write("registry", index),
		...items.map((item) => write(item.name, item)),
	]);
	return items;
}
