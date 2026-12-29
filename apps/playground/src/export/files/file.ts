import type { IconName, IconVariant } from "@lunarlabs/canvas-icons";
import type { ExportFormat } from "@lunarlabs/canvas-themes";
import type { Config } from "../../config/share";
import { componentSource } from "../source/component";

export type Format = "react" | "html" | "svg" | ExportFormat;

const components = import.meta.glob<string>(
	"../../../../website/src/generated/studio/*.tsx",
	{ query: "?raw", import: "default" },
);

async function source(config: Config, format: Format) {
	const { tool, name, values } = config;
	if (tool === "Motion") return (await import("./motion")).motion(config);
	if (format === "html") return (await import("./html")).html(config);
	const template =
		components[`../../../../website/src/generated/studio/${name}.tsx`];
	if (!template) throw new Error("Unknown component");
	return componentSource(await template(), values);
}

export async function file(config: Config, format: Format) {
	const { tool, name, dark, theme, values } = config;
	if (tool === "Themes") {
		const { exportTheme } = await import("../source/theme");
		return exportTheme(theme, format as ExportFormat);
	}
	const filename = `${name}.tsx`;
	if (tool === "Icons") {
		const [{ react, svg }, { drawing, load }] = await Promise.all([
			import("../../../../website/src/lib/icons/drawing"),
			import("../../../../website/src/lib/icons/styles"),
		]);
		const icon = name as IconName;
		const style = values.style as IconVariant;
		const settings = {
			size: Number(values.size),
			stroke: Number(values.stroke),
			colour: String(values.colour),
		};
		if (format === "svg") {
			await load(style);
			return {
				filename: `${name}.svg`,
				content: svg(drawing(icon, style), settings),
			};
		}
		const code = react(icon, style, settings);
		return {
			filename,
			content: `${code.import}\n\nexport default function Example() {\n\treturn ${code.jsx};\n}\n`,
		};
	}
	const example = await source(config, format);
	if (format === "html") {
		const { themed } = await import("../source/theme");
		return {
			filename: `${name}.html`,
			content: themed(example, config, "html"),
		};
	}
	if (!dark && Object.keys(theme).length === 1)
		return { filename, content: example };
	const { themed } = await import("../source/theme");
	return { filename, content: themed(example, config, "react") };
}
