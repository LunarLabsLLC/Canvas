import type { Effect } from "../motion";
import { backgrounds } from "./backgrounds";

export const mountCode = ({ background, effect }: Effect) =>
	`import { ${background} } from "@lunarlabs/canvas-motion";

export function mount(surface: HTMLElement) {
	const stop = ${background}(surface, {
		quality: "high",
		speed: 1,${effect === "particle-field" ? "\n\t\tcount: 240," : ""}
		reducedMotion: "system",
	});
	return stop;
}`;

export const mountNote =
	"Pass an element with a visible size to `mount`. Keep the returned function as `stop`. Call `stop.setPaused(true)` to freeze the current frame, `stop.setPaused(false)` to resume and `stop()` to remove the background.";

export const playbackNote =
	"Playback pauses outside the viewport or in a hidden tab. Save Data holds a still frame. Low-memory devices, devices with two or fewer logical processors and unplugged batteries at 20% or less use low quality.";

export const copyNote = ({ effect }: Effect) =>
	`The CLI copies the source to \`canvas/motion\` in your project’s library directory. ${effect === "presence" ? "Presence requires React 19." : "The core effect runs without React."}`;

export const importNote = ({ background, effect }: Effect) =>
	background
		? `For a CLI install, import from \`canvas/motion/backgrounds/${effect}\` in your library directory.`
		: "The example imports the workspace packages. For the React bindings in a CLI project, add `motion/presence` and import from `canvas/motion/react`. The `motion-` classes style this preview.";

export const costNote =
	"Mean main-thread time per drawn frame at 1440 × 900 and 1× pixel density. Lower values leave more time for the rest of the page.";

export function costRows(effect: string) {
	const { chromium, firefox } = backgrounds[effect as keyof typeof backgrounds];
	return ["Low", "Medium", "High"].map((quality, index) => [
		quality,
		`${chromium[index]?.toFixed(3)} ms`,
		`${firefox[index]?.toFixed(3)} ms`,
	]);
}

export const measureNote = (effect: string) =>
	`Measured on an Instabox Debian 13 VM with four AMD EPYC vCPUs and 8 GiB RAM, using Chromium 161 and Firefox 162. Performance marks timed 60 draw callbacks after 10 warm-up frames. The measurements exclude compositing and display time. ${effect === "shader" ? "Chromium used SwiftShader and Firefox used llvmpipe. Neither exposed GPU timer queries." : "Canvas 2D exposes no separate GPU timing here."}`;
