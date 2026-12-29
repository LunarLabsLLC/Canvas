import { color } from "../palette.json" with { type: "json" };

function luminance([red, green, blue]) {
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function measure({ oklch, hex }) {
	const [, lightness, chroma, hue] = /^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)$/
		.exec(oklch)
		.map(Number);
	const angle = (hue * Math.PI) / 180;
	const a = chroma * Math.cos(angle);
	const b = chroma * Math.sin(angle);
	const l = (lightness / 100 + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (lightness / 100 - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (lightness / 100 - 0.0894841775 * a - 1.291485548 * b) ** 3;
	const rgb = [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
	];
	const fallback = rgb.map((channel, index) => {
		const start = 1 + index * 2;
		const byte = Number.parseInt(hex.slice(start, start + 2), 16);
		const encoded =
			channel <= 0.0031308
				? 12.92 * channel
				: 1.055 * channel ** (1 / 2.4) - 0.055;
		if (channel < 0 || channel > 1 || Math.round(encoded * 255) !== byte) {
			throw new Error(`Check sRGB fallback for ${oklch} → ${hex}`);
		}
		const c = byte / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return [luminance(rgb), luminance(fallback)];
}

const values = new Map([["white", [1, 1]]]);
for (const [ramp, steps] of Object.entries(color)) {
	for (const [step, swatch] of Object.entries(steps)) {
		values.set(`${ramp} ${step}`, measure(swatch));
	}
}

const lines = [
	"# Canvas text contrast",
	"",
	"Each pair meets [WCAG 2.2 AA for normal text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) in both colour formats. Ratios are measured against opaque backgrounds before rounding. White is #FFFFFF.",
	"",
	"Run `bun brand/scripts/contrast.mjs > brand/contrast.md` from the repository root to regenerate this table.",
];

function section(title) {
	lines.push(
		"",
		`## ${title}`,
		"",
		"| Text        | Background  |   OKLCH |    sRGB |",
		"| ----------- | ----------- | ------: | ------: |",
	);
}

function pair(text, background) {
	const ratios = values.get(text).map((fg, index) => {
		const bg = values.get(background)[index];
		return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
	});
	if (Math.min(...ratios) < 4.5) {
		throw new Error(`${text} on ${background} fails AA (${ratios})`);
	}
	lines.push(
		`| ${text.padEnd(11)} | ${background.padEnd(11)} | ${ratios.map((ratio) => `${ratio.toFixed(2).padStart(5)}:1`).join(" | ")} |`,
	);
}

section("Reading surfaces");
for (const background of ["white", "neutral 50", "neutral 100"]) {
	for (const step of [950, 600, 500]) pair(`neutral ${step}`, background);
	pair("primary 600", background);
}
for (const background of ["neutral 950", "neutral 900", "neutral 800"]) {
	for (const step of [50, 300, 400]) pair(`neutral ${step}`, background);
	pair("primary 400", background);
}

section("Selected and status text");
for (const ramp of Object.keys(color)) {
	if (ramp === "neutral") continue;
	for (const background of [
		"white",
		"neutral 50",
		`${ramp} 50`,
		`${ramp} 100`,
	]) {
		pair(`${ramp} 700`, background);
	}
	for (const background of [
		"neutral 950",
		"neutral 900",
		`${ramp} 950`,
		`${ramp} 900`,
	]) {
		pair(`${ramp} 300`, background);
	}
}

section("Labels on solid fills");
for (const [ramp, steps] of Object.entries(color)) {
	const whiteFrom = ramp === "neutral" ? 500 : 600;
	for (const step of Object.keys(steps)) {
		pair(
			Number(step) >= whiteFrom ? "white" : "neutral 950",
			`${ramp} ${step}`,
		);
	}
}

console.log(lines.join("\n"));
