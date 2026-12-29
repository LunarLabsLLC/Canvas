export interface Oklch {
	l: number;
	c: number;
	h: number;
	alpha: number;
}

export type Rgb = readonly [red: number, green: number, blue: number];

const OKLCH_PATTERN =
	/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+|none)(?:deg)?\s*(?:\/\s*([\d.]+)(%?)\s*)?\)$/i;
const HEX_PATTERN = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;

const round = (value: number, digits: number) => Number(value.toFixed(digits));

const percentOr = (value: string, percent: string | undefined) =>
	percent ? Number(value) / 100 : Number(value);

export function parseOklch(input: string): Oklch {
	const match = OKLCH_PATTERN.exec(input.trim());
	if (!match)
		throw new Error(`Expected an oklch() colour, received "${input}"`);
	const [, l = "", lUnit, c = "", h = "", alpha = "1", alphaUnit] = match;
	const color = {
		l: percentOr(l, lUnit),
		c: Number(c),
		h: h.toLowerCase() === "none" ? 0 : Number(h) % 360,
		alpha: percentOr(alpha, alphaUnit),
	};
	if (Object.values(color).some(Number.isNaN))
		throw new Error(`Expected an oklch() colour, received "${input}"`);
	return color;
}

export function formatOklch({ l, c, h, alpha }: Oklch): string {
	const channels = `${round(l, 4)} ${round(c, 4)} ${round(h, 2)}`;
	return alpha < 1
		? `oklch(${channels} / ${round(alpha, 3)})`
		: `oklch(${channels})`;
}

function toLinear({ l, c, h }: Oklch): Rgb {
	const angle = (h * Math.PI) / 180;
	const a = c * Math.cos(angle);
	const b = c * Math.sin(angle);
	const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [
		4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
		-1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
		-0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short,
	];
}

const encode = (value: number) =>
	value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;

const decode = (value: number) =>
	value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;

const isDisplayable = (rgb: Rgb) =>
	rgb.every((channel) => channel >= -0.0005 && channel <= 1.0005);

export function fitSrgb(color: Oklch): Oklch {
	if (isDisplayable(toLinear(color))) return color;
	let inside = 0;
	let outside = color.c;
	for (let pass = 0; pass < 20; pass++) {
		const middle = (inside + outside) / 2;
		if (isDisplayable(toLinear({ ...color, c: middle }))) inside = middle;
		else outside = middle;
	}
	return { ...color, c: inside };
}

export function toRgb(color: Oklch): Rgb {
	const [red, green, blue] = toLinear(fitSrgb(color));
	const channel = (value: number) => encode(Math.min(1, Math.max(0, value)));
	return [channel(red), channel(green), channel(blue)];
}

export function toHex(color: Oklch): string {
	const channels =
		color.alpha < 1 ? [...toRgb(color), color.alpha] : toRgb(color);
	return `#${channels
		.map((value) =>
			Math.round(value * 255)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
}

export function parseHex(input: string): Oklch {
	if (!HEX_PATTERN.test(input))
		throw new Error(`Expected a #rgb or #rrggbb colour, received "${input}"`);
	const digits = input.slice(1);
	const size = digits.length / 3;
	const channel = (index: number) => {
		const part = digits.slice(index * size, (index + 1) * size);
		return decode(Number.parseInt(part.padStart(2, part), 16) / 255);
	};
	const red = channel(0);
	const green = channel(1);
	const blue = channel(2);
	const long = Math.cbrt(
		0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue,
	);
	const medium = Math.cbrt(
		0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue,
	);
	const short = Math.cbrt(
		0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue,
	);
	const a = 1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short;
	const b = 0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short;
	const c = Math.hypot(a, b);
	return {
		l: 0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short,
		c: c < 0.0005 ? 0 : c,
		h: c < 0.0005 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
		alpha: 1,
	};
}

export function composite(color: Oklch, ground: Rgb): Rgb {
	const [red, green, blue] = toRgb(color);
	const blend = (top: number, bottom: number) =>
		top * color.alpha + bottom * (1 - color.alpha);
	return [
		blend(red, ground[0]),
		blend(green, ground[1]),
		blend(blue, ground[2]),
	];
}

const luminance = ([red, green, blue]: Rgb) =>
	0.2126 * decode(red) + 0.7152 * decode(green) + 0.0722 * decode(blue);

export function contrastRatio(first: Rgb, second: Rgb): number {
	const a = luminance(first);
	const b = luminance(second);
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
