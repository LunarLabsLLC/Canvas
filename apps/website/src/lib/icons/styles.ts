import type { IconName, IconVariant } from "@lunarlabs/canvas-icons";

const sprites: Record<IconVariant, () => Promise<{ default: string }>> = {
	linear: () => import("@lunarlabs/canvas-icons/linear.svg?raw"),
	rounded: () => import("@lunarlabs/canvas-icons/rounded.svg?raw"),
	sharp: () => import("@lunarlabs/canvas-icons/sharp.svg?raw"),
	duotone: () => import("@lunarlabs/canvas-icons/duotone.svg?raw"),
	solid: () => import("@lunarlabs/canvas-icons/solid.svg?raw"),
};
const drawings = new Map<string, string>();

export async function load(style: IconVariant) {
	const { default: sprite } = await sprites[style]();
	for (const [, name, body] of sprite.matchAll(
		/<symbol id="([^"]+)"(.*?)<\/symbol>/gs,
	))
		drawings.set(`${style}/${name}`, `<svg${body}</svg>`);
}

export function drawing(name: IconName, style: IconVariant) {
	const source = drawings.get(`${style}/${name}`);
	if (!source) throw new Error(`The ${style} ${name} icon has not loaded`);
	return source;
}
