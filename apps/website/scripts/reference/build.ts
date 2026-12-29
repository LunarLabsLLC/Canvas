import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { generateItems } from "../../../../packages/registry/src/generate";
import type { RegistryItem } from "../../../../packages/registry/src/item";
import { effects } from "../../src/lib/motion";
import { docs as allDocs } from "../../src/lib/react/content";
import type { Docs } from "../../src/lib/react/content/entry";
import type { Component, Part } from "../../src/lib/react/types";
import { type ExtractedPart, extractParts } from "./props";

const ui = fileURLToPath(new URL("../../../../packages/ui", import.meta.url));
export const demoRoot = fileURLToPath(
	new URL("../../src/components/react/demos", import.meta.url),
);
const namespace = "@canvas/";

const common: Record<string, string> = {
	className: "Extra class names, added after the Canvas ones.",
	render:
		"Renders a different element or component in place of the default one and merges the props onto it.",
};

const sourceOf = (item: RegistryItem) => {
	const path = item.files[0]?.path.replace("packages/ui/src/", "");
	if (!path) throw new Error(`${item.name} has no source file`);
	return path;
};

export function closure(item: RegistryItem, items: Map<string, RegistryItem>) {
	const seen = new Map<string, RegistryItem>();
	const visit = (next: RegistryItem) => {
		if (seen.has(next.name)) return;
		seen.set(next.name, next);
		for (const name of next.registryDependencies) {
			const found = items.get(name.replace(namespace, ""));
			if (!found) throw new Error(`${next.name} needs missing ${name}`);
			visit(found);
		}
	};
	visit(item);
	return [...seen.values()];
}

export function describeParts(
	name: string,
	parts: ExtractedPart[],
	text: Docs["parts"],
	problems: string[],
): Part[] {
	for (const described of Object.keys(text))
		if (!parts.some((part) => part.name === described))
			problems.push(`${name}: "${described}" is not an exported component`);
	return parts.map((part) => {
		const own = text[part.name] ?? {};
		for (const key of Object.keys(own))
			if (!part.props.some((prop) => prop.name === key))
				problems.push(`${name}: ${part.name} has no prop "${key}"`);
		return {
			...part,
			props: part.props.map((prop) => {
				const entry = own[prop.name] ?? common[prop.name];
				const [description = "", initial] =
					typeof entry === "string" ? [entry] : (entry ?? []);
				if (!description)
					problems.push(
						`${name}: ${part.name} prop "${prop.name}" has no description`,
					);
				if (initial !== undefined && prop.default !== undefined)
					problems.push(
						`${name}: ${part.name} prop "${prop.name}" already has a default in the source`,
					);
				const value = prop.default ?? initial;
				return {
					...prop,
					...(value !== undefined && { default: value }),
					description,
				};
			}),
		};
	});
}

export async function buildReference(
	docs: Record<string, Docs> = allDocs,
	registry?: RegistryItem[],
): Promise<Component[]> {
	const all = registry ?? (await generateItems());
	const items = new Map(all.map((item) => [item.name, item]));
	const components = all.filter((item) => item.meta.type === "ui");
	const extracted = await extractParts(ui, components.map(sourceOf));
	const problems: string[] = [];
	for (const item of all.filter((item) => item.meta.type === "motion")) {
		const effect = item.name.slice("motion/".length);
		const page = effects.find((entry) => entry.effect === effect);
		if (!page) problems.push(`${item.name} has no docs data`);
		if (
			!existsSync(
				new URL(
					page?.background
						? "../../src/components/motion/Background.tsx"
						: `../../src/components/motion/demos/${effect}.tsx`,
					import.meta.url,
				),
			)
		)
			problems.push(`${item.name} has no demo`);
	}
	for (const { effect } of effects)
		if (!items.has(`motion/${effect}`))
			problems.push(`Missing motion effect ${effect}`);

	for (const name of Object.keys(docs))
		if (!components.some((item) => item.name === name))
			problems.push(`Docs for "${name}" match no registry component`);

	const reference = components.map((item): Component => {
		const { name, title, description } = item;
		const [category = ""] = item.categories;
		const entry = docs[name];
		if (!entry) problems.push(`${name} has no docs data`);
		const examples = [
			{ title: "Preview", file: `${category}/${name}` },
			...Object.entries(entry?.variants ?? {}).map(([key, title]) => ({
				title,
				file: `${category}/${name}.${key}`,
			})),
		];
		for (const { file } of examples)
			if (!existsSync(`${demoRoot}/${file}.tsx`))
				problems.push(`${name} is missing the demo ${file}.tsx`);
		const needed = closure(item, items);
		return {
			name,
			title,
			description,
			category,
			examples,
			dependencies: [
				...new Set(
					needed.flatMap(({ dependencies, meta }) => [
						...dependencies,
						...Object.entries(meta.peerDependencies).map(
							([peer, range]) => `${peer}@${range}`,
						),
					]),
				),
			].sort(),
			styles: needed
				.flatMap((next) => (next.name.startsWith("css/") ? [next.name] : []))
				.sort(),
			parts: entry
				? describeParts(
						name,
						extracted.get(sourceOf(item)) ?? [],
						entry.parts,
						problems,
					)
				: [],
			keyboard: entry?.keyboard ?? [],
			accessibility: item.meta.accessibility,
			...(entry?.pattern && { pattern: entry.pattern }),
			...(entry?.html && { html: entry.html }),
			...(entry?.usage && { usage: entry.usage }),
		};
	});

	if (problems.length > 0)
		throw new Error(`Component reference:\n${problems.join("\n")}`);
	return reference;
}
