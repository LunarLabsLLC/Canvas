import css from "../../../../website/src/styles/motion.css?raw";
import type { Config } from "../../config/share";
import { motionSource } from "../source/motion";

const demos = import.meta.glob<string>(
	"../../../../website/src/components/motion/demos/*.tsx",
	{ query: "?raw", import: "default" },
);

export async function motion(config: Config) {
	const demo =
		demos[`../../../../website/src/components/motion/demos/${config.name}.tsx`];
	const template = demo
		? await demo()
		: (
				await import(
					"../../../../website/src/components/motion/Background.tsx?raw"
				)
			).default;
	return motionSource(template, css, config);
}
