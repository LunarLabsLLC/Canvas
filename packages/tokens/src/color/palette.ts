import brand from "../../../../brand/palette.json" with { type: "json" };

export const steps = [
	50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;

export type Step = (typeof steps)[number];

export interface Swatch {
	oklch: string;
	hex: string;
}

export type Ramp = Record<Step, Swatch>;

export type RampName =
	"primary" | "neutral" | "success" | "warning" | "error" | "info";

export type Palette = Record<RampName, Ramp>;

export const palette: Palette = brand.color;
