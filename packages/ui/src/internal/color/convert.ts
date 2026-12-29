import {
	formatOklch,
	parseHex,
	parseOklch,
	type Rgb,
	toRgb,
} from "@lunarlabs/canvas-tokens/color";

export type ColorFormat = "hex" | "rgb" | "oklch";

export interface Hsva {
	hue: number;
	saturation: number;
	brightness: number;
	alpha: number;
}

export const black: Hsva = { hue: 0, saturation: 0, brightness: 0, alpha: 1 };

const hexPattern = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
const rgbPattern =
	/^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/i;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const amount = (text: string, whole: number) =>
	clamp(Number.parseFloat(text) / (text.endsWith("%") ? 100 : whole));

function rgbOf({ hue, saturation, brightness }: Hsva): Rgb {
	const channel = (offset: number) => {
		const turn = (offset + hue / 60) % 6;
		const fade = Math.max(0, Math.min(turn, 4 - turn, 1));
		return brightness - brightness * saturation * fade;
	};
	return [channel(5), channel(3), channel(1)];
}

function hsvaOf([red, green, blue]: Rgb, alpha: number): Hsva {
	const brightness = Math.max(red, green, blue);
	const spread = brightness - Math.min(red, green, blue);
	const sixth = () => {
		if (brightness === red) return (green - blue) / spread;
		if (brightness === green) return 2 + (blue - red) / spread;
		return 4 + (red - green) / spread;
	};
	return {
		hue: spread ? (sixth() * 60 + 360) % 360 : 0,
		saturation: brightness ? spread / brightness : 0,
		brightness,
		alpha,
	};
}

function parseHexCode(text: string) {
	const digits = hexPattern.exec(text)?.[1];
	if (!digits) return;
	const pairs = digits.length < 5 ? digits.replace(/./g, "$&$&") : digits;
	const [red = 0, green = 0, blue = 0, alpha = 1] = (
		pairs.match(/../g) ?? []
	).map((pair) => Number.parseInt(pair, 16) / 255);
	return hsvaOf([red, green, blue], alpha);
}

function parseRgbCode(text: string) {
	const [, red, green, blue, alpha = "1"] = rgbPattern.exec(text) ?? [];
	if (!red || !green || !blue) return;
	const channels = [red, green, blue].map((part) => amount(part, 255));
	return channels.some(Number.isNaN)
		? undefined
		: hsvaOf(channels as unknown as Rgb, amount(alpha, 1));
}

function parseOklchCode(text: string) {
	try {
		const color = parseOklch(text);
		return hsvaOf(toRgb(color), clamp(color.alpha));
	} catch {
		return;
	}
}

export const parseColor = (text: string): Hsva | undefined =>
	parseHexCode(text) ?? parseRgbCode(text) ?? parseOklchCode(text);

export function formatColor(color: Hsva, format: ColorFormat) {
	const bytes = rgbOf(color).map((channel) => Math.round(channel * 255));
	const alpha = Math.round(color.alpha * 100) / 100;
	if (format === "rgb")
		return `rgb(${bytes.join(" ")}${alpha < 1 ? ` / ${alpha}` : ""})`;
	const hex = `#${bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
	if (format === "oklch") return formatOklch({ ...parseHex(hex), alpha });
	const last = Math.round(color.alpha * 255);
	return last < 255 ? `${hex}${last.toString(16).padStart(2, "0")}` : hex;
}
