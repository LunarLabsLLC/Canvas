import manifest from "@lunarlabs/canvas-icons/manifest.json" with {
	type: "json",
};
import { presets } from "@lunarlabs/canvas-themes";
import { palette } from "@lunarlabs/canvas-tokens";
import components from "../../../website/src/generated/studio.json" with {
	type: "json",
};
import { effects } from "../../../website/src/lib/motion";
import { themeLabel } from "../../../website/src/lib/themes/roles";
import type { Field, Recipe } from "./fields";

export const tools = ["Components", "Themes", "Motion", "Icons"] as const;
export type Tool = (typeof tools)[number];

const iconFields: Field[] = [
	{
		key: "style",
		label: "Style",
		initial: "linear",
		choices: manifest[0]?.styles,
	},
	{ key: "size", label: "Size", initial: 48, range: [16, 64, 1] },
	{ key: "stroke", label: "Stroke", initial: 1.5, range: [0.5, 3, 0.25] },
	{ key: "colour", label: "Colour", initial: palette.primary[600].hex },
];

export const catalog: Record<Tool, Recipe[]> = {
	Components: components,
	Themes: presets.map(({ name }) => ({
		name,
		title: themeLabel(name),
		category: "Presets",
		fields: [],
	})),
	Icons: manifest.map(({ name, category }) => ({
		name,
		title: themeLabel(name),
		category,
		fields: iconFields,
	})),
	Motion: effects.map(({ effect: name, title, control, background }, index) => {
		const fields: Field[] = [
			{
				key: "value",
				label: control.label,
				initial: control.values[name === "drag" || name === "press" ? 1 : 0],
				choices: [...control.values],
			},
			{
				key: "quality",
				label: "Quality",
				choices: ["high", "medium", "low"],
				initial: "high",
			},
			{ key: "reduced", label: "Reduce motion", initial: false },
		];
		if (background) {
			fields.push(
				{
					key: "fps",
					label: "FPS cap",
					initial: 0,
					choices: name === "noise" ? [0, 6, 12] : [0, 12, 20, 30, 60],
				},
				{
					key: "resolutionScale",
					label: "Resolution",
					initial: 1,
					choices: [1, 0.75, 0.5],
				},
				{ key: "paused", label: "Paused", initial: false },
			);
			if (name === "particle-field")
				fields.push({
					key: "count",
					label: "Particles",
					initial: 0,
					choices: [0, 64, 128, 240, 480],
				});
		}
		return {
			name,
			title,
			category: background
				? "Backgrounds"
				: index < 11
					? "Primitives"
					: index < 20
						? "Text"
						: "Interaction",
			fields,
		};
	}),
};
export function recipe(tool: Tool, name: string) {
	const item = catalog[tool].find((entry) => entry.name === name);
	if (!item) throw new Error("Unknown Studio item");
	return item;
}
