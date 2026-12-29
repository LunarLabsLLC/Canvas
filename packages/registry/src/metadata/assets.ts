import type { Metadata } from "./metadata";

const iconAccess = [
	"Every file is marked aria-hidden. Name the control or text next to it.",
];
const themeAccess = ["Set data-theme on the root element or any section."];

export const iconMetadata: Record<string, Metadata> = {
	linear: {
		title: "Linear icons",
		description: "1.5-unit outlines with flat caps and round joins.",
		accessibility: iconAccess,
	},
	solid: {
		title: "Solid icons",
		description: "Filled silhouettes with details cut out of the face.",
		accessibility: iconAccess,
	},
	duotone: {
		title: "Duotone icons",
		description: "Full-strength glyphs over one tinted surface.",
		accessibility: iconAccess,
	},
	rounded: {
		title: "Rounded icons",
		description: "Soft outlines with round caps and wide corners.",
		accessibility: iconAccess,
	},
	sharp: {
		title: "Sharp icons",
		description: "Square caps, mitred corners and 45-degree facets.",
		accessibility: iconAccess,
	},
};

export const themeMetadata: Record<string, Metadata> = {
	light: {
		title: "Light theme",
		description: "The default light appearance.",
		accessibility: themeAccess,
	},
	dark: {
		title: "Dark theme",
		description: "Layered graphite grounds.",
		accessibility: themeAccess,
	},
	oled: {
		title: "OLED theme",
		description: "Deeper graphite grounds for OLED screens.",
		accessibility: themeAccess,
	},
	"oled-true-black": {
		title: "OLED true black theme",
		description: "The OLED theme on a black background.",
		accessibility: themeAccess,
	},
	"high-contrast-light": {
		title: "High contrast light theme",
		description: "The light theme with stronger text and borders.",
		accessibility: [
			...themeAccess,
			"Targets 7:1 for text, 4.5:1 for interface parts and 3:1 for borders.",
		],
	},
	"high-contrast-dark": {
		title: "High contrast dark theme",
		description: "The OLED theme with stronger text and borders.",
		accessibility: [
			...themeAccess,
			"Targets 7:1 for text, 4.5:1 for interface parts and 3:1 for borders.",
		],
	},
};
