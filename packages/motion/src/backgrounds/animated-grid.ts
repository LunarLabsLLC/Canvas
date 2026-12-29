import { type BackgroundOptions, paint } from "../internal/background.js";

export function animatedGrid(
	element: HTMLElement,
	options: BackgroundOptions = {},
) {
	return paint(
		element,
		options,
		(ctx, { width, height, time, colors: [light, mid, deep] }) => {
			const step = 40;
			const left = Math.floor(width / 2) % step;
			const top = Math.floor(height / 2) % step;
			const focus = width * (0.5 + 0.4 * Math.sin(time * 0.65));
			ctx.globalAlpha = 0.19;
			ctx.fillStyle = light;
			for (let x = left; x < width; x += step) ctx.fillRect(x, 0, 1, height);
			ctx.fillStyle = mid;
			for (let y = top; y < height; y += step) ctx.fillRect(0, y, width, 1);
			for (let x = left; x < width; x += step) {
				const y =
					top +
					step *
						Math.floor(
							(height / step) * (0.5 + 0.32 * Math.sin(x / 96 - time)),
						);
				ctx.globalAlpha =
					0.1 + 0.08 * Math.cos(((x - focus) / width) * Math.PI);
				ctx.fillStyle = mid;
				ctx.fillRect(x, y, step, step);
				ctx.fillStyle = deep;
				ctx.globalAlpha = 0.65;
				ctx.fillRect(x - 1, y - 1, 3, 3);
			}
		},
	);
}
