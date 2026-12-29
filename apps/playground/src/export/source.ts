import { type ExportFormat, exportTheme } from "@lunarlabs/canvas-themes";
import { effects } from "../../../website/src/lib/motion";
import type { Values } from "../config/fields";
import type { Config } from "../config/share";

export function componentSource(template: string, values: Values) {
	return template
		.replace(/function Demo\(\{values\}: .*\)/, "function Demo()")
		.replace(
			/\s([\w-]+)=\{values\["([\w.-]+)"\]\}/g,
			(attribute, prop, key) => {
				const value = values[key];
				if (value === undefined) return "";
				if (typeof value === "string" && !/[&"<>]/.test(value))
					return ` ${prop}="${value}"`;
				return attribute;
			},
		)
		.replace(/values\["([\w.-]+)"\]/g, (_, key) => JSON.stringify(values[key]));
}

export function motionSource(
	template: string,
	styles: string,
	{ name, values }: Config,
) {
	const page = effects.find((item) => item.effect === name);
	if (!page) throw new Error("Unknown motion effect");
	const { quality, reduced, value, paused, count, fps, resolutionScale } =
		values;
	const example = page.background
		? `<Background name="${page.background}" speed={${value}} paused={${paused}} resolutionScale={${resolutionScale}}${fps ? ` fps={${fps}}` : ""}${count ? ` count={${count}}` : ""} />`
		: `<Demo value={${JSON.stringify(value)}} />`;
	const body = template
		.replace('import type { Effect } from "../../lib/motion";\n', "")
		.replace('NonNullable<Effect["background"]>', "keyof typeof renderers")
		.replace("export default function", "function");
	return `import { MotionConfig as PreviewMotion } from "@lunarlabs/canvas-motion/react";
${body}
export default function Example() {
	return (
		<PreviewMotion quality="${quality}" reducedMotion="${reduced ? "always" : "system"}">
			<div className="motion-demo"${page.background ? ' data-background=""' : ""}>
				<div className="motion-scene">${example}</div>
			</div>
			<style>{${JSON.stringify(styles)}}</style>
		</PreviewMotion>
	);
}
`;
}

export function themed(
	source: string,
	config: Config,
	format: "html" | "react",
) {
	const custom = Object.keys(config.theme).length > 1;
	const css = custom ? exportTheme(config.theme, "css").content : "";
	const scheme = config.dark ? "dark" : "light";
	if (format === "html")
		return `${css ? `<style>${css}</style>\n` : ""}<div data-theme="${scheme}">${source}</div>`;
	if (!custom && !config.dark) return source;
	return `${source.replace("export default function ", "function ")}
export default function ThemedExample() {
	return <div data-theme="${scheme}">${custom ? `<style>{${JSON.stringify(css)}}</style>` : ""}<${config.tool === "Motion" ? "Example" : "Demo"} /></div>;
}
`;
}

export type Format = "react" | "html" | "svg" | ExportFormat;
