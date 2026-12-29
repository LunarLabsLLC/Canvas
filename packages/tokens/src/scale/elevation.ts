import { formatOklch, parseOklch } from "../color/math.js";
import { palette } from "../color/palette.js";

export interface ShadowLayer {
	x: number;
	y: number;
	blur: number;
	spread: number;
	color: string;
}

const ink = parseOklch(palette.neutral[950].oklch);

const layer = (y: number, blur: number, alpha: number): ShadowLayer => ({
	x: 0,
	y,
	blur,
	spread: 0,
	color: formatOklch({ ...ink, alpha }),
});

export const shadow = {
	xs: [layer(1, 2, 0.08)],
	sm: [layer(1, 2, 0.06), layer(2, 4, 0.06)],
	md: [layer(2, 4, 0.06), layer(8, 16, 0.1)],
	lg: [layer(4, 8, 0.06), layer(16, 32, 0.14)],
	xl: [layer(8, 16, 0.08), layer(32, 64, 0.2)],
};

export type ShadowName = keyof typeof shadow;
