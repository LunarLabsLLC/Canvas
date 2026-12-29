import type { BackgroundOptions } from "@lunarlabs/canvas-motion";
import type { Prop } from "../react/types";

const options = {
	quality: [
		"low · medium · high",
		"high",
		"Inherits MotionConfig. Low, medium and high cap playback at 20, 30 and 60 fps.",
	],
	speed: [
		"number",
		"1",
		"Multiplier for elapsed time. Set to zero for a still image.",
	],
	colors: [
		"[string, string, string]",
		"primary ramp",
		"Three CSS colours, from light to deep. The default uses theme steps 300, 500 and 800 with Lagoon fallbacks.",
	],
	paused: [
		"boolean",
		"false",
		"Start at rest and resume with setPaused(false).",
	],
	fps: [
		"number",
		"quality cap",
		"Lower the frame rate without changing the speed.",
	],
	resolutionScale: [
		"number",
		"1",
		"Scale each canvas dimension from 0.1 to 1 within the effect’s pixel budget.",
	],
	maxDpr: [
		"number",
		"2",
		"Limit the device pixel ratio. The upper limit is 2.",
	],
	reducedMotion: [
		"system · always · never",
		"system",
		"Follow the device preference, always freeze the scene or explicitly allow motion.",
	],
} satisfies Record<
	keyof BackgroundOptions,
	[type: string, initial: string, description: string]
>;

export function backgroundProps(effect: string): Prop[] {
	const props = Object.entries(options).map(
		([name, [type, initial, description]]) => ({
			name,
			type,
			default: initial,
			description,
			required: false,
		}),
	);
	if (effect === "particle-field")
		props.push({
			name: "count",
			type: "number",
			default: "quality preset",
			description:
				"Low uses 64 dots, medium 128 and high 240. Supply up to 2,000.",
			required: false,
		});
	if (effect === "noise") {
		const fps = props.find((prop) => prop.name === "fps");
		if (fps) fps.default = "12";
	}
	return props;
}
