import { readdirSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { optimize, type XastElement } from "svgo";

export const styles = [
	"linear",
	"solid",
	"duotone",
	"rounded",
	"sharp",
] as const;
export const sizes = [16, 20, 24, 48];
export const names = readdirSync(`${import.meta.dir}/../src/meta`)
	.filter((file) => file.endsWith(".json"))
	.map((file) => file.slice(0, -5))
	.sort();

export function componentName(name: string) {
	return name.replace(/(^|-)([a-z])/g, (_, __, letter) => letter.toUpperCase());
}

export function pixels(source: string, size: number) {
	return new Resvg(source, {
		font: { loadSystemFonts: false },
		fitTo: { mode: "width", value: size },
	}).render().pixels;
}

function reactAttributes({ attributes }: XastElement) {
	return Object.fromEntries(
		Object.entries(attributes)
			.filter(([key]) => key !== "aria-hidden")
			.map(([key, value]) => [
				key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()),
				value,
			]),
	);
}

export function prepare(source: string, file: string) {
	const layers: Record<string, string>[] = [];
	const { data } = optimize(source, {
		plugins: [
			"removeComments",
			"removeMetadata",
			"sortAttrs",
			{
				name: "collectPaths",
				fn: () => ({
					element: {
						enter(node, parent) {
							const tag = parent.type === "root" ? "svg" : "path";
							if (
								node.name !== tag ||
								(tag === "path" && (node.children.length || !node.attributes.d))
							) {
								throw new Error(`Expected a flat SVG of paths in ${file}`);
							}
							layers.push(reactAttributes(node));
						},
					},
				}),
			},
		],
	});
	for (const size of sizes) {
		if (!pixels(source, size).equals(pixels(data, size)))
			throw new Error(`${file} changed at ${size}px`);
	}
	return { data, layers };
}
