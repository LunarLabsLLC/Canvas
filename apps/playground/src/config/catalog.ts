import { presets } from "@lunarlabs/canvas-themes";
import components from "../../../website/src/generated/studio.json" with {
	type: "json",
};
import { themeLabel } from "../../../website/src/lib/themes/roles";
import type { Recipe } from "./fields";

export const tools = ["Components", "Themes", "Motion", "Icons"] as const;
export type Tool = (typeof tools)[number];

export const catalog: Record<Tool, Recipe[]> = {
	Components: components,
	Themes: presets.map(({ name }) => ({
		name,
		title: themeLabel(name),
		category: "Presets",
		fields: [],
	})),
	Motion: [],
	Icons: [],
};
export const searches: Partial<Record<Tool, (query: string) => string[]>> = {};

export function recipe(tool: Tool, name: string) {
	const item = catalog[tool].find((entry) => entry.name === name);
	if (!item) throw new Error("Unknown Studio item");
	return item;
}
