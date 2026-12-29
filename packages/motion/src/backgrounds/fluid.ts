import { type BackgroundOptions, paint } from "../internal/background.js";

export function fluid(element: HTMLElement, options: BackgroundOptions = {}) {
	return paint(
		element,
		options,
		(ctx, { width, height, time, colors }) => {
			ctx.globalAlpha = 0.44;
			const drift = Math.sin(time * 0.6);
			const swell = Math.cos(time * 0.46);
			for (const [layer, color] of colors.entries()) {
				ctx.fillStyle = color;
				ctx.beginPath();
				for (let i = 0; i < 8; i++) {
					const t = (i + layer * 8) / 23;
					const y = height * t;
					const x1 = width * (0.24 + t * 0.26);
					const y1 = y + height * (0.9 - t + drift * 0.36);
					const x2 = width * (0.54 + t * 0.28);
					const y2 = y - height * (t + 0.14 + swell * 0.32);
					const thickness = 2 + 4 * Math.sin(t * Math.PI) ** 2;
					ctx.moveTo(0, y);
					ctx.bezierCurveTo(x1, y1, x2, y2, width, y);
					ctx.bezierCurveTo(x2, y2 + thickness, x1, y1 + thickness, 0, y + 1.5);
					ctx.closePath();
				}
				ctx.fill();
			}
		},
		160_000,
	);
}
