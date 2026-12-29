import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { color } from "../palette.json" with { type: "json" };

const { primary, neutral } = color,
	dark = neutral[950].hex,
	muted = neutral[600].hex,
	teal = primary[600].hex,
	mint = primary[300].hex,
	paper = neutral[50].hex;

function box(x, y, width, height, fill, radius = 0) {
	return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" rx="${radius}"/>`;
}

function label(
	x,
	y,
	content,
	size = 18,
	ink = dark,
	weight = 500,
	family = "Inter",
	spacing = 0,
) {
	return `<text x="${x}" y="${y}" fill="${ink}" font-family="${family}" font-weight="${weight}" font-size="${size}" letter-spacing="${spacing}">${content}</text>`;
}

const mono = (x, y, content, ink = muted, size = 16) =>
	label(x, y, content, size, ink, 400, "IBM Plex Mono");

function asset(path, x, y, width, height = width, ink = dark) {
	let source = readFileSync(`brand/${path}`),
		format = "png";
	if (path.endsWith(".svg")) {
		source = Buffer.from(
			source.toString().replace("<svg ", `<svg color="${ink}" `),
		);
		format = "svg+xml";
	}
	return `<image x="${x}" y="${y}" width="${width}" height="${height}" xlink:href="data:image/${format};base64,${source.toString("base64")}"/>`;
}

function render(name, width, height, body) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}">${body}</svg>`;
	execFileSync("rsvg-convert", ["-o", `brand/previews/${name}.png`], {
		input: svg,
	});
}

let specimen =
	box(0, 0, 1408, 1440, "#fff") +
	label(76, 76, "LunarLabs", 24, dark, 800, "Manrope", -1) +
	asset("logo/light.svg", 72, 156, 672, 140) +
	label(
		76,
		360,
		"Everything you need to build something beautiful.",
		24,
		muted,
		500,
		"Inter",
		-0.5,
	) +
	'<clipPath id="bleed"><rect width="1408" height="476"/></clipPath><g clip-path="url(#bleed)">' +
	asset("mark/light.svg", 852, -300, 948) +
	"</g>";
specimen += box(0, 476, 1408, 392, dark);
specimen +=
	'<clipPath id="mask"><rect x="76" y="548" width="248" height="248" rx="56"/></clipPath><g clip-path="url(#mask)">' +
	asset("icons/app-icon.svg", 76, 548, 248) +
	"</g>";
specimen += asset("logo/dark.svg", 460, 556, 480, 100);
for (const [x, size] of [
	[460, 88],
	[604, 64],
	[724, 48],
	[828, 32],
	[916, 16],
])
	specimen += asset(
		size < 24 ? "icons/favicon.svg" : "mark/dark.svg",
		x,
		744 - size / 2,
		size,
	);
specimen +=
	asset("mark/white.svg", 1128, 556, 96) +
	asset("mark/currentColor.svg", 1252, 564, 80, 80, mint);
specimen += asset("wordmark/white.svg", 1128, 724, 204, 42);
specimen +=
	label(76, 972, "Lagoon", 48, dark, 800, "Manrope", -1.8) +
	mono(284, 970, teal, teal, 20);
for (const [i, role] of ["success", "warning", "error", "info"].entries()) {
	const x = 728 + i * 164;
	specimen +=
		box(x, 951, 16, 16, color[role][600].hex, 3) +
		label(x + 28, 967, role[0].toUpperCase() + role.slice(1), 20, dark, 600);
}
Object.entries(primary).forEach(([step, { hex }], i) => {
	const x = 76 + i * 114;
	specimen +=
		box(x, 1016, 115, 80, hex) +
		box(x, 1096, 115, 40, neutral[step].hex) +
		mono(x, 1172, step);
});
specimen += box(76, 1220, 1256, 1, neutral[200].hex);
specimen +=
	label(76, 1327, "Manrope", 64, dark, 800, "Manrope", -2.6) +
	mono(76, 1372, "Headings   /   800");
specimen +=
	label(564, 1327, "Inter", 64, dark, 500, "Inter", -2) +
	mono(564, 1372, "Body   /   500");
specimen +=
	mono(912, 1324, "IBM Plex Mono", dark, 48) +
	mono(912, 1372, "Code   /   400");
render("canvas", 1408, 1440, specimen);

let matrix = "";
for (let i = 0; i < 2; i++) {
	const x = i * 760,
		bg = i ? dark : "#fff",
		ink = i ? paper : dark,
		accent = i ? mint : teal,
		description = i ? neutral[300].hex : muted;
	matrix +=
		box(x, 0, 760, 1184, bg) +
		label(
			x + 52,
			84,
			i ? "Dark grounds" : "Light grounds",
			40,
			ink,
			800,
			"Manrope",
			-1.6,
		) +
		mono(x + 600, 82, i ? dark : "#FFFFFF", description, 20);
	for (const [j, variant] of [
		"light",
		"dark",
		"black",
		"white",
		"currentColor",
	].entries()) {
		const y = 120 + j * 156;
		const reversed =
			(i === 0 && ["dark", "white"].includes(variant)) ||
			(i === 1 && ["black", "light"].includes(variant));
		matrix += mono(x + 52, y + 32, `${variant}.svg`, description);
		if (reversed) {
			const ground = neutral[i ? 500 : 400].hex;
			matrix += mono(x + 620, y + 32, ground, description);
			matrix += box(x, y + 48, 760, 100, ground);
		}
		matrix +=
			asset(`logo/${variant}.svg`, x + 52, y + 68, 288, 60, accent) +
			asset(`mark/${variant}.svg`, x + 408, y + 68, 60, 60, accent) +
			asset(`wordmark/${variant}.svg`, x + 524, y + 80, 184, 36, accent);
	}
	matrix +=
		mono(x + 52, 956, "favicon.svg", description) +
		mono(x + 256, 956, "PNG · 32, 180, 512", description) +
		mono(x + 552, 956, "app-icon.svg", description);
	matrix +=
		asset("icons/favicon.svg", x + 52, 1056, 16) +
		asset("icons/favicon.svg", x + 108, 1048, 32) +
		asset("icons/favicon-32.png", x + 256, 1048, 32) +
		asset("icons/favicon-180.png", x + 320, 1028, 72) +
		asset("icons/favicon-512.png", x + 424, 1016, 96) +
		asset("icons/app-icon.svg", x + 552, 984, 156);
}
render("variants", 1520, 1184, matrix);
