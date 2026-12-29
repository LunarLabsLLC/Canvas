import { createThemes, type ThemeFamily } from "../create/create.js";
import { parseThemeSettings, type ThemeSettings } from "../create/settings.js";
import { customCss } from "./css.js";
import { designTokensJson, tokensStudioJson } from "./json.js";
import { tailwindCss, tailwindPresetModule } from "./tailwind.js";
import { typescriptModule } from "./typescript.js";

export type ExportFormat =
	| "css"
	| "design-tokens"
	| "tokens-studio"
	| "tailwind"
	| "tailwind-preset"
	| "typescript";

interface Format {
	suffix: string;
	print: (themes: ThemeFamily, settings: ThemeSettings) => string;
}

const formats: Record<ExportFormat, Format> = {
	css: { suffix: ".css", print: customCss },
	"design-tokens": { suffix: ".tokens.json", print: designTokensJson },
	"tokens-studio": { suffix: ".tokens-studio.json", print: tokensStudioJson },
	tailwind: { suffix: ".tailwind.css", print: tailwindCss },
	"tailwind-preset": {
		suffix: ".tailwind-preset.js",
		print: tailwindPresetModule,
	},
	typescript: {
		suffix: ".ts",
		print: (themes, { name }) => typescriptModule(name, themes),
	},
};

export const exportFormats = Object.keys(formats) as ExportFormat[];

export interface ExportedTheme {
	filename: string;
	content: string;
}

export function exportTheme(
	input: ThemeSettings,
	format: ExportFormat,
): ExportedTheme {
	if (!Object.hasOwn(formats, format))
		throw new Error(`Unknown export format "${format}"`);
	const settings = parseThemeSettings(input);
	const { suffix, print } = formats[format];
	return {
		filename: `${settings.name}${suffix}`,
		content: print(createThemes(settings), settings),
	};
}
