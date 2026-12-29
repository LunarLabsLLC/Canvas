import { existsSync } from "node:fs";
import { join } from "node:path";
import type { RegistryIndex } from "../../../registry/src/item";
import { configFile } from "../project/config";
import { readLock } from "../project/lock";
import { openSource, projectSource } from "../registry/source";
import { bold, dim, print } from "../terminal";
import { type Command, type Options, openProject } from "./options";

type Entry = RegistryIndex["items"][number];

const titles: Record<Entry["meta"]["type"], string> = {
	ui: "Components",
	block: "Blocks",
	hook: "Hooks",
	css: "CSS",
	icon: "Icons",
	motion: "Motion",
	theme: "Themes",
	lib: "Shared code",
};

const check = (kind: string, value: string | undefined, known: string[]) => {
	if (value !== undefined && !known.includes(value))
		throw new Error(`Unknown ${kind} "${value}". Use ${known.join(", ")}.`);
};

async function show(
	root: string,
	options: Options,
	matches: (entry: Entry) => boolean,
) {
	const source = existsSync(join(root, configFile))
		? projectSource(openProject(root, options))
		: openSource(root, options.registry);
	const { items } = await source.index();
	const { type, category } = options;
	check("type", type, Object.keys(titles));
	check("category", category, [
		...new Set(items.flatMap(({ categories }) => categories)),
	]);

	const installed = readLock(root).items;
	const found = items.filter(
		(entry) =>
			(type ? entry.meta.type === type : entry.meta.type !== "lib") &&
			(!category || entry.categories.includes(category)) &&
			matches(entry),
	);
	const width = Math.max(...found.map(({ name }) => name.length)) + 2;
	for (const [kind, title] of Object.entries(titles)) {
		const group = found.filter(({ meta }) => meta.type === kind);
		if (group.length === 0) continue;
		print(bold(title));
		for (const { name, description } of group)
			print(
				`  ${name.padEnd(width)}${description}${name in installed ? dim(" (installed)") : ""}`,
			);
	}
	if (found.length === 0) throw new Error("No matching items.");
}

export const list: Command = {
	usage: "list",
	summary: "Show the items in the registry",
	options: ["type", "category", "registry"],
	run: (root, _names, options) => show(root, options, () => true),
};

export const search: Command = {
	usage: "search <words...>",
	summary: "Find items by name, title or description",
	options: ["type", "category", "registry"],
	run(root, names, options) {
		const words = names.map((name) => name.toLowerCase());
		if (words.length === 0)
			throw new Error(
				"Name something to search for, as in canvas search menu.",
			);
		return show(root, options, ({ name, title, description, categories }) => {
			const text =
				`${name} ${title} ${description} ${categories.join(" ")}`.toLowerCase();
			return words.every((word) => text.includes(word));
		});
	},
};
