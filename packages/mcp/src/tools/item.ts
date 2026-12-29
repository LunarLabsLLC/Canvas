import type { Data, Item } from "../data";
import { unknown } from "../find";

export function itemOf(data: Data, name: string): Item {
	const item = data.items.find((entry) => entry.name === name);
	if (!item) throw unknown({ ...data, icons: [] }, name);
	return item;
}

const facts = (item: Item) =>
	[
		`Item: ${item.name} (${item.type})`,
		`Install: canvas add ${item.name}`,
		`Frameworks: ${item.frameworks.join(", ")}`,
		`Registry items it installs too: ${item.requires.join(", ") || "none"}`,
		`npm packages: ${item.packages.join(", ") || "none"}`,
	]
		.map((line) => `- ${line}`)
		.join("\n");

const summary = (item: Item) =>
	[
		`# ${item.title}`,
		item.description,
		"## Accessibility",
		...item.accessibility,
	].join("\n\n");

export function describeItem(data: Data, name: string) {
	const item = itemOf(data, name);
	const pages = item.pages.map((href) => data.pages[href] ?? "");
	return [facts(item), ...(pages.length > 0 ? pages : [summary(item)])].join(
		"\n\n",
	);
}
