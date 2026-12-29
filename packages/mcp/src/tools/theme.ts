import {
	checkContrast,
	createThemes,
	type ExportFormat,
	exportTheme,
	fixContrast,
	type Theme,
	type ThemeSettings,
} from "@lunarlabs/canvas-themes";
import { formats } from "../../../../apps/website/src/lib/themes/formats";

const row = (cells: string[]) => `| ${cells.join(" | ")} |`;

export function contrastReport(themes: readonly Theme[]) {
	const results = themes.map((theme) => {
		const pairs = checkContrast(theme);
		const lowest = (kind: string) => {
			const [first] = pairs
				.filter((pair) => pair.kind === kind)
				.sort((a, b) => a.ratio / a.required - b.ratio / b.required);
			return first ? `${first.ratio.toFixed(2)}, needs ${first.required}` : "";
		};
		return {
			theme,
			failing: pairs.filter(({ passes }) => !passes),
			cells: [
				theme.name,
				`${pairs.filter(({ passes }) => passes).length} of ${pairs.length}`,
				lowest("text"),
				lowest("interface"),
			],
		};
	});
	const failures = results.flatMap(({ theme, failing }) =>
		failing.length === 0
			? []
			: [
					`${theme.name} fails on:`,
					...failing.map(
						({ foreground, background, page, ratio, required }) =>
							`- ${foreground} on ${background} over ${page}: ${ratio.toFixed(2)}, needs ${required}`,
					),
					`Colours that pass: ${JSON.stringify(fixContrast(theme))}`,
				],
	);
	return [
		[
			row([
				"Theme",
				"Pairs that pass",
				"Lowest text ratio",
				"Lowest control ratio",
			]),
			row(["---", "---", "---", "---"]),
			...results.map(({ cells }) => row(cells)),
		].join("\n"),
		...(failures.length > 0 ? [failures.join("\n")] : []),
	].join("\n\n");
}

export function generateTheme(settings: ThemeSettings, format: ExportFormat) {
	const { filename, content } = exportTheme(settings, format);
	return [
		content,
		`Save this as ${filename}. ${formats[format].usage}`,
		`Contrast report:\n\n${contrastReport(createThemes(settings))}`,
	];
}
