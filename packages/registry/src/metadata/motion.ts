import type { Metadata } from "./metadata";
export const motionMetadata = {
	"motion/config": {
		title: "Motion settings",
		description:
			"Choose how much motion to show across a page or within one part of it.",
		accessibility: [
			"Keep the system preference unless the reader explicitly chooses a different setting.",
		],
	},
	"motion/spring": {
		title: "Spring",
		description:
			"Sample a Canvas spring and follow its path from rest to the target.",
		accessibility: [
			"Use a smooth spring for most movement. Leave out overshoot on large surfaces.",
		],
	},
	"motion/animate": {
		title: "Animate",
		description:
			"Run a sequence of keyframes with the browser’s animation engine.",
		accessibility: [
			"Reduced motion skips the delay and moves straight to the final state.",
		],
	},
	"motion/stagger": {
		title: "Stagger",
		description:
			"Reveal a group in order, with a short gap between neighbours.",
		accessibility: [
			"The full delay is capped at 480 ms. Lower quality groups neighbours together.",
		],
	},
	"motion/presence": {
		title: "Presence",
		description:
			"Keep content mounted during its exit, even when a React state change hides it.",
		accessibility: [
			"Exiting content becomes inert. Return focus to a visible control before hiding a focused child.",
		],
	},
	"motion/flip": {
		title: "Layout transitions",
		description:
			"Move items from their previous bounds to a new layout after a single change.",
		accessibility: [
			"Keep DOM order in sync with the reading order. The final layout is immediate with reduced motion.",
		],
	},
	"motion/shared-element": {
		title: "Shared element",
		description:
			"Carry the same element between two positions with a View Transition.",
		accessibility: [
			"The fallback fades in the destination. Reduced motion applies the change immediately.",
		],
	},
	"motion/scroll-reveal": {
		title: "Scroll reveal",
		description: "Scroll inside the preview to bring each line into view.",
		accessibility: [
			"The observer fallback reveals each item once. Without either browser feature the content stays visible.",
		],
	},
	"motion/drag": {
		title: "Drag",
		description:
			"Drag the handle along the track and release it to see momentum.",
		accessibility: [
			"The arrow keys move a focused handle. Touch scrolling stays available on the perpendicular axis.",
		],
	},
	"motion/press": {
		title: "Press",
		description:
			"Give a control a small, spring-loaded response while it’s held down.",
		accessibility: [
			"Space and Enter give the same feedback as a pointer press. Keep native button behaviour.",
		],
	},
	"motion/hover": {
		title: "Hover",
		description:
			"Lift a control as the pointer arrives or the keyboard moves focus to it.",
		accessibility: [
			"Touch gives feedback on contact. Keep every action available without hover.",
		],
	},
} satisfies Record<string, Metadata>;
