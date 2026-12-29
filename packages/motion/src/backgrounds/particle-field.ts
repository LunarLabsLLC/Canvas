import { type BackgroundOptions, paint } from "../internal/background.js";

export function particleField(
	element: HTMLElement,
	options: BackgroundOptions & { count?: number } = {},
) {
	return paint(
		element,
		options,
		(ctx, { width, height, time, quality, colors }) => {
			const count = Math.min(
				2000,
				options.count ??
					(quality === "low" ? 64 : quality === "medium" ? 128 : 240),
			);
			for (const [layer, color] of colors.entries()) {
				ctx.fillStyle = color;
				ctx.globalAlpha = 0.74 - 0.16 * layer;
				ctx.beginPath();
				for (let i = layer; i < count; i += 3) {
					const phase = i * 2.4;
					const x =
						((i * 0.618034 + time * (0.006 + layer * 0.002)) % 1) *
							(width + 12) -
						6;
					const y =
						height *
						(0.5 +
							0.17 * Math.sin((x / width) * 6 - time * 0.36) +
							0.36 * Math.sin(phase + time * 0.19) * Math.cos(i));
					const radius = 0.6 + 2.1 * Math.cos(phase) ** 4;
					ctx.moveTo(x + radius, y);
					ctx.arc(x, y, radius, 0, 2 * Math.PI);
				}
				ctx.fill();
			}
		},
	);
}
