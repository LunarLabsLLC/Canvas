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
};
export const effects = Object.entries(controls).map(([effect, control]) => ({
	effect,
	control,
	...motionMetadata[`motion/${effect}` as keyof typeof motionMetadata],
	href: effect === "config" ? "/motion/" : `/motion/${effect}/`,
}));
export type Effect = (typeof effects)[number];
