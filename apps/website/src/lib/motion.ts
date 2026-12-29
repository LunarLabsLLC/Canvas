import { motionMetadata } from "../../../../packages/registry/src/metadata/motion";

const controls = {
	config: {
		label: "Distance",
		values: [24, 64, 96],
		usage:
			"Set quality or reducedMotion on MotionConfig for a subtree. Use configureMotion for global defaults. Per-effect options take precedence.",
	},
	spring: {
		label: "Preset",
		values: ["smooth", "snappy", "bouncy"],
		usage:
			"solveSpring returns positions and a duration in milliseconds. springKeyframes maps those positions to a property, range and unit.",
	},
	animate: {
		label: "Duration",
		values: [320, 480, 800],
		usage:
			"Pass a keyframe array or a property map. Set a duration in milliseconds or choose a spring to control the timing. Cancel the returned animation on cleanup.",
	},
	stagger: {
		label: "Interval",
		values: [40, 80, 120],
		usage:
			"Set interval in milliseconds. The returned animations follow the order of the supplied elements.",
	},
	presence: {
		label: "Duration",
		values: [200, 320, 480],
		usage:
			"Toggle show on Presence and keep its children in place. Pass enter and exit keyframes to change the transition.",
	},
	flip: {
		label: "Preset",
		values: ["smooth", "snappy", "bouncy"],
		usage:
			"Pass the moving elements and a synchronous layout change to flip. It measures each group before and after the change.",
	},
	"shared-element": {
		label: "Duration",
		values: [320, 480, 800],
		usage:
			"Keep the element mounted while the callback changes its surroundings. The promise resolves when the transition ends.",
	},
	"scroll-reveal": {
		label: "Distance",
		values: [16, 32, 64],
		usage:
			"The CSS view timeline tracks entry into the scroll container. Set distance in pixels to adjust the starting offset.",
	},
	drag: {
		label: "Momentum",
		values: [0, 0.5, 1],
		usage:
			"Set axis to x or y and limit to the maximum travel in pixels on either side. Momentum scales the release velocity.",
	},
	press: {
		label: "Scale",
		values: [0.9, 0.94, 0.98],
		usage:
			"Set scale to a fraction of the resting size. Pointer capture keeps the release paired with the press.",
	},
	hover: {
		label: "Distance",
		values: [4, 8, 16],
		usage:
			"Set distance in pixels. Call the returned cleanup function to remove pointer and focus listeners.",
	},
	"split-text": {
		label: "Split by",
		values: ["chars", "words", "lines"],
		usage:
			"Use parts to style each segment and restore to remove the split. Measure lines after fonts load and split again if the measure changes.",
	},
	"text-reveal": {
		label: "Interval",
		values: [80, 40, 120],
		usage:
			"Set by to chars, words or lines and interval to the delay in milliseconds. High quality adds a short blur.",
	},
	scramble: {
		label: "Duration",
		values: [960, 480, 1440],
		usage:
			"Set duration in milliseconds. The letters settle in reading order and stop when the phrase is complete.",
	},
	typing: {
		label: "Interval",
		values: [80, 40, 120],
		usage:
			"Set the interval in milliseconds between visible characters. Spaces stay in place.",
	},
	"rotating-words": {
		label: "Interval",
		values: [960, 640, 1200],
		usage:
			"Pass the alternatives in order. Interval controls how long each word stays on screen. Reserve space for the widest word.",
	},
	counter: {
		label: "Duration",
		values: [960, 480, 1440],
		usage:
			"Pass the target number, an optional starting value, locale and Intl.NumberFormat options. Reserve the final value in the initial markup.",
	},
	"gradient-text": {
		label: "Duration",
		values: [1440, 960, 1920],
		usage:
			"Pass a colors array to replace Lagoon. The sweep runs once and rests on a static gradient.",
	},
	"blur-reveal": {
		label: "Radius",
		values: [8, 4, 12],
		usage:
			"Set radius in pixels. The blur is capped at 16 pixels on high quality and 4 on medium.",
	},
	"character-transition": {
		label: "Duration",
		values: [480, 800, 1120],
		usage:
			"Pass the starting word as the second argument. Put the final word in the markup. Use matching lengths for a one-to-one change.",
	},
};
export const effects = Object.entries(controls).map(([effect, control]) => ({
	effect,
	control,
	...motionMetadata[`motion/${effect}` as keyof typeof motionMetadata],
	href: effect === "config" ? "/motion/" : `/motion/${effect}/`,
}));
export type Effect = (typeof effects)[number];
