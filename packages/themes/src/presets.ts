import type { ThemeSettings } from "./create/settings.js";

export const presets: readonly ThemeSettings[] = [
	{ name: "canvas" },
	{
		name: "cobalt",
		accent: "#1f4fd8",
		neutral: { hue: 262, strength: 0.75 },
		radiusScale: 0.5,
	},
	{
		name: "ember",
		accent: "#c8431b",
		neutral: { hue: 52, strength: 0.75 },
		radiusScale: 1.5,
	},
	{
		name: "moss",
		accent: "#4a7a2c",
		neutral: { hue: 128, strength: 1 },
	},
	{
		name: "mono",
		accent: "#2b2d31",
		neutral: { hue: 270, strength: 0.2 },
		radiusScale: 0,
	},
];
