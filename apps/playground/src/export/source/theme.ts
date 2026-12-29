import { exportTheme } from "@lunarlabs/canvas-themes";
import type { Config } from "../../config/share";

export { exportTheme };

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
