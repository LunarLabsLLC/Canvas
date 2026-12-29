import { type BackgroundOptions, paint } from "../internal/background.js";

export function meshGradient(
	element: HTMLElement,
	options: BackgroundOptions = {},
) {
	return paint(
		element,
		options,
		(ctx, { width, height, time, colors }) => {
			ctx.scale(width, height);
			ctx.globalAlpha = 0.43;
			for (const [i, color] of colors.entries()) {
				const phase = i * 2.1 + time * 0.46;
				const x = 0.5 + 0.44 * Math.cos(phase);
				const y = 0.5 + 0.44 * Math.sin(phase * 1.6);
				const wash = ctx.createRadialGradient(x, y, 0, x, y, 0.76);
				wash.addColorStop(0, color);
				wash.addColorStop(1, `color-mix(in srgb, ${color} 1%, transparent)`);
				ctx.fillStyle = wash;
				ctx.fillRect(0, 0, 1, 1);
			}
		},
		160_000,
	);
}
