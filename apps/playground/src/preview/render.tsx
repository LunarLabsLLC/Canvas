import type { IconName, IconVariant } from "@lunarlabs/canvas-icons";
import { exportTheme } from "@lunarlabs/canvas-themes";
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { Scene } from "../../../website/src/components/motion/Demo";
import { Settings } from "../../../website/src/components/themes/preview/Sample";
import { svg } from "../../../website/src/lib/icons/drawing";
import { effects } from "../../../website/src/lib/motion";
import type { Values } from "../config/fields";
import { type Config, decode } from "../config/share";

const examples = import.meta.glob<ComponentType<{ values: Values }>>(
	"../../../website/src/generated/studio/*.tsx",
	{ eager: true, import: "default" },
);

function Preview({ config }: { config: Config }) {
	const { name, tool, values } = config;
	if (tool === "Themes")
		return (
			<div className="sample">
				<Settings />
			</div>
		);
	if (tool === "Icons") {
		const source = svg(name as IconName, values.style as IconVariant, {
			colour: String(values.colour),
			size: Number(values.size),
			stroke: Number(values.stroke),
		});
		return (
			<img
				alt={name}
				src={`data:image/svg+xml,${encodeURIComponent(source)}`}
			/>
		);
	}
	if (tool === "Motion") {
		const effect = effects.find((entry) => entry.effect === name);
		return (
			effect && (
				<div className="motion-demo" data-background={effect.background}>
					<Scene
						page={effect}
						quality={values.quality as "low" | "medium" | "high"}
						value={values.value as string | number}
						reduced={!!values.reduced}
						paused={!!values.paused}
						scale={Number(values.resolutionScale ?? 1)}
						fps={Number(values.fps)}
						count={Number(values.count)}
					/>
				</div>
			)
		);
	}
	const Example = examples[`../../../website/src/generated/studio/${name}.tsx`];
	return Example && <Example values={values} />;
}

const host = document.querySelector("main");
const style = document.getElementById("theme");
if (host && style && window.parent !== window) {
	const root = createRoot(host);
	let revision = 0;
	window.addEventListener("message", (event) => {
		if (
			event.source !== window.parent ||
			event.origin !== location.origin ||
			typeof event.data !== "string"
		)
			return;
		try {
			const config = decode(event.data);
			document.documentElement.dataset.theme = config.dark ? "dark" : "light";
			style.textContent = exportTheme(config.theme, "css").content;
			host.dataset.tool = config.tool;
			root.render(<Preview key={++revision} config={config} />);
		} catch {
			window.parent.postMessage("studio:error", location.origin);
		}
	});
	document.addEventListener("click", (event) => {
		if (event.target instanceof Element && event.target.closest("a"))
			event.preventDefault();
	});
	window.parent.postMessage("studio:ready", location.origin);
}
