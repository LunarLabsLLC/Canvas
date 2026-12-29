import type { IconName, IconVariant } from "@lunarlabs/canvas-icons";
import { type ExportFormat, exportTheme } from "@lunarlabs/canvas-themes";
import type { ComponentType } from "react";
import type { Values } from "../config/fields";
import type { Config } from "../config/share";
import { componentSource, type Format, motionSource, themed } from "./source";

const components = import.meta.glob<string>(
	"../../../website/src/generated/studio/*.tsx",
	{ query: "?raw", import: "default" },
);
const examples = import.meta.glob<ComponentType<{ values: Values }>>(
	"../../../website/src/generated/studio/*.tsx",
	{ import: "default" },
);
const motion = import.meta.glob<string>(
	"../../../website/src/components/motion/demos/*.tsx",
	{ query: "?raw", import: "default" },
);

export async function file(config: Config, format: Format) {
	const { tool, name, theme, values } = config;
	if (tool === "Themes") return exportTheme(theme, format as ExportFormat);
	const filename = `${name}.tsx`;
	if (tool === "Icons") {
		const [{ react, svg }, { drawing, load }] = await Promise.all([
			import("../../../website/src/lib/icons/drawing"),
			import("../../../website/src/lib/icons/styles"),
		]);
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
				content: svg(drawing(name as IconName, style), settings),
			};
		}
		const icon = react(name as IconName, style, settings);
		return {
			filename,
			content: `${icon.import}\n\nexport default function Example() {\n\treturn ${icon.jsx};\n}\n`,
		};
	}
	if (tool === "Motion") {
		const loader =
			motion[`../../../website/src/components/motion/demos/${filename}`];
		const template = loader
			? await loader()
			: (
					await import(
						"../../../website/src/components/motion/Background.tsx?raw"
					)
				).default;
		const css = (await import("../../../website/src/styles/motion.css?raw"))
			.default;
		return {
			filename,
			content: themed(motionSource(template, css, config), config, "react"),
		};
	}
	const path = `../../../website/src/generated/studio/${filename}`;
	const source = components[path];
	const example = examples[path];
	if (!source || !example) throw new Error("Unknown component");
	if (format === "html") {
		const [Example, { renderToStaticMarkup }] = await Promise.all([
			example(),
			import("react-dom/server.browser"),
		]);
		return {
			filename: `${name}.html`,
			content: themed(
				renderToStaticMarkup(<Example values={values} />),
				config,
				"html",
			),
		};
	}
	return {
		filename,
		content: themed(componentSource(await source(), values), config, "react"),
	};
}
