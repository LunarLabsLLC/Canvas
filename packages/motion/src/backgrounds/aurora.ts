import { type BackgroundOptions, paint } from "../internal/background.js";

export function aurora(element: HTMLElement, options: BackgroundOptions = {}) {
	return paint(
		element,
		options,
		(ctx, { width, height, time, colors: [light, mid, deep] }) => {
			ctx.scale(width, height);
			for (let i = 0; i < 3; i++) {
				const phase = time * 0.52 + i * 1.7;
				const start = 0.58 + 0.18 * Math.sin(phase);
				const end = 0.25 + 0.25 * Math.cos(phase);
				const crest = 0.09 + 0.32 * Math.sin(phase + 2);
				const trough = 1.1 + 0.4 * Math.cos(phase);
				const glow = ctx.createLinearGradient(0, 0, 0.32, 1);
				glow.addColorStop(0, `color-mix(in srgb, ${light} 1%, transparent)`);
				glow.addColorStop(0.48, i === 0 ? mid : light);
				glow.addColorStop(0.72, i === 1 ? deep : mid);
				glow.addColorStop(1, light);
				ctx.globalAlpha = 0.22;
				ctx.fillStyle = glow;
				ctx.beginPath();
				ctx.moveTo(0, start);
				ctx.bezierCurveTo(0.38, trough, 0.62, crest, 1, end);
				ctx.lineTo(1, -0.5);
				ctx.lineTo(0, -0.5);
				ctx.fill();
			}
		},
		256_000,
	);
}
