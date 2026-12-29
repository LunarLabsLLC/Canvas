import { effects } from "../../../../website/src/lib/motion";
import type { Config } from "../../config/share";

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
