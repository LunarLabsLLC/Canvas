import type { ExportFormat } from "@lunarlabs/canvas-themes";
export const formats: Record<ExportFormat, { label: string; usage: string }> = {
	css: { label: "CSS", usage: "Load it after the Canvas stylesheet." },
	"design-tokens": {
		label: "Design tokens",
		usage:
			"Design Tokens Community Group format. Import this file in the theme editor to keep editing.",
	},
	"tokens-studio": {
		label: "Tokens Studio",
		usage: "Load it in the Tokens Studio plugin for Figma.",
	},
	tailwind: {
		label: "Tailwind 4",
		usage: "Import it after tailwindcss.",
	},
	"tailwind-preset": {
		label: "Tailwind 3",
		usage:
			"Add it to presets in the config. It writes the variables into @tailwind base.",
	},
	typescript: {
		label: "TypeScript",
		usage: "Every value resolved, with no CSS variables to look up.",
	},
};
