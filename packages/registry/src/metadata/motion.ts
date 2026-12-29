import type { Metadata } from "./metadata";

const backgroundAccessibility = [
	"The decorative canvas stays out of the accessibility tree. Reduced motion keeps a still frame.",
];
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
	"motion/split-text": {
		title: "Split text",
		description:
			"Divide a phrase into graphemes, words or the lines it occupies on screen.",
		accessibility: [
			"The original text stays readable. Split spans are hidden from assistive technology.",
		],
	},
	"motion/text-reveal": {
		title: "Text reveal",
		description: "Bring a sentence into focus one word at a time.",
		accessibility: [
			"Screen readers receive the complete sentence immediately.",
		],
	},
	"motion/scramble": {
		title: "Scramble",
		description: "Resolve a field of changing letters into a fixed phrase.",
		accessibility: [
			"The intermediate letters are decorative. Only the finished phrase is accessible.",
		],
	},
	"motion/typing": {
		title: "Typing",
		description: "Reveal one grapheme at a time while reserving the full line.",
		accessibility: [
			"The complete text stays available while the visual letters appear.",
		],
	},
	"motion/rotating-words": {
		title: "Rotating words",
		description:
			"Cycle through a short sequence before settling on the original word.",
		accessibility: [
			"Use the final word for essential information. The alternatives are visual only.",
		],
	},
	"motion/counter": {
		title: "Counter",
		description: "Count up to a formatted value with tabular figures.",
		accessibility: [
			"Only the final number is exposed to assistive technology.",
		],
	},
	"motion/gradient-text": {
		title: "Gradient text",
		description: "Sweep the Lagoon colour ramp through a line of type.",
		accessibility: [
			"Keep each colour legible against the background. Forced colours keep the original text colour.",
		],
	},
	"motion/blur-reveal": {
		title: "Blur reveal",
		description: "Sharpen a phrase from a soft outline into crisp type.",
		accessibility: [
			"Use short phrases. Low quality removes the blur and reduced motion shows the text immediately.",
		],
	},
	"motion/character-transition": {
		title: "Character transitions",
		description:
			"Change a word one character at a time, with a short crossfade at each position.",
		accessibility: [
			"Only the destination is announced. The starting word adds visual context.",
		],
	},
	"motion/magnetic": {
		title: "Magnetic button",
		description:
			"Move the pointer across the button to draw it a short distance towards you.",
		accessibility: [
			"The button keeps its native click and keyboard behaviour. Touch and reduced motion skip the pull.",
		],
	},
	"motion/tilt-card": {
		title: "Tilt and spotlight",
		description:
			"Tilt a colour sample towards the pointer and follow the light across its surface.",
		accessibility: [
			"Keep card content and actions visible at rest. Touch and reduced motion leave the card still.",
		],
	},
	"motion/hover-effect": {
		title: "Hover underline",
		description:
			"Draw a line beneath a link as it gains focus or the pointer passes over it.",
		accessibility: [
			"The line also appears on keyboard focus and touch. Leave the original focus indicator in place.",
		],
	},
	"motion/expandable-nav": {
		title: "Expandable navigation",
		description:
			"Open a navigation panel to reveal its links from the top edge.",
		accessibility: [
			"Canvas handles focus, dismissal and the expanded state. Press Escape to return to the trigger.",
		],
	},
	"motion/tabs-indicator": {
		title: "Tabs indicator",
		description:
			"Keep the active underline aligned as you switch between tabs of different widths.",
		accessibility: [
			"Use the arrow keys to move between tabs. The selected state changes immediately.",
		],
	},
	"motion/accordion": {
		title: "Accordion",
		description: "Expand a native disclosure to the height of its contents.",
		accessibility: [
			"Use Space or Enter on the summary. Reduced motion switches between open and closed immediately.",
		],
	},
	"motion/page-transition": {
		title: "Page transitions",
		description:
			"Move between two views while keeping the surrounding page in place.",
		accessibility: [
			"Keep focus on a stable control or move it to the new page heading after navigation.",
		],
	},
	"motion/notifications": {
		title: "Notification stack",
		description:
			"Add a notification and watch earlier messages settle into the stack.",
		accessibility: [
			"The Canvas toaster keeps its live regions, dismiss controls and F6 shortcut.",
		],
	},
	"motion/cursor": {
		title: "Interactive cursor",
		description:
			"Move the pointer across a colour strip to try an optional follower.",
		accessibility: [
			"The system cursor and focus indicator stay visible. Touch and reduced motion hide the follower.",
		],
	},
	"motion/aurora": {
		title: "Aurora",
		description: "Layer slow curtains of light behind a heading.",
		accessibility: backgroundAccessibility,
	},
	"motion/mesh-gradient": {
		title: "Mesh gradient",
		description: "Blend three drifting pools of colour across a surface.",
		accessibility: backgroundAccessibility,
	},
	"motion/animated-grid": {
		title: "Animated grid",
		description:
			"Send a ripple of colour across the intersections of a fixed grid.",
		accessibility: backgroundAccessibility,
	},
	"motion/particle-field": {
		title: "Particle field",
		description: "Scatter a current of small dots across three moving layers.",
		accessibility: backgroundAccessibility,
	},
	"motion/noise": {
		title: "Grain texture",
		description: "Add fine moving grain to a wash of colour.",
		accessibility: backgroundAccessibility,
	},
	"motion/geometric-pattern": {
		title: "Geometric pattern",
		description:
			"Fold three triangular sails around each point of a staggered lattice.",
		accessibility: backgroundAccessibility,
	},
	"motion/fluid": {
		title: "Fluid lines",
		description: "Bend fine, parallel strands into a flowing ribbon.",
		accessibility: backgroundAccessibility,
	},
	"motion/shader": {
		title: "Tidal shader",
		description: "Refract bands of colour across a moving WebGL2 surface.",
		accessibility: backgroundAccessibility,
	},
} satisfies Record<string, Metadata>;
