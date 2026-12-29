import manifest from "@lunarlabs/canvas-icons/manifest.json" with {
	type: "json",
};
import { palette } from "@lunarlabs/canvas-tokens";
import { search } from "../../../website/src/lib/icons/search";
import { themeLabel } from "../../../website/src/lib/themes/roles";
import { catalog, searches } from "./catalog";
import type { Field } from "./fields";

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

catalog.Icons = manifest.map(({ name, category }) => ({
	name,
	title: themeLabel(name),
	category,
	fields: iconFields,
}));
searches.Icons = (query) => search(query, "");
