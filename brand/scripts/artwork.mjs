import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { color } from "../palette.json" with { type: "json" };

const turn =
	'<path d="M2 66V42C2 17 17 2 42 2H69L98 31H50C29 31 21 47 2 66Z"/><path d="M2 77C19 60 30 46 35 43.5V68H66C81 68 91 63 98 56V58C98 83 83 98 58 98H23Z"/>';
const small =
	'<path d="M0 10V7C0 2.6 2.6 0 7 0H11L16 5H8C5 5 4 6 0 10Z"/><path d="M0 13C3.5 9.5 5 8 6 7.5V11H11C13 11 15 10 16 9C16 13.5 13.5 16 9 16H3Z"/>';
const a =
	"c0-17 10-28 24-28q11 0 16 8v-7h17v54h-10l-7-7q-5 8-16 8c-14 0-24-11-24-28Zm17 0c0 8 5 13 12 13s12-5 12-13-5-13-12-13-12 5-12 13Z";
const letters = [
	"M69 27H50C48 20 44 15 36 15C25 15 18 23 18 36S25 57 36 57C44 57 48 52 50 45H69C67 62 54 73 36 73C14 73 0 58 0 36S14-1 36-1C54-1 67 10 69 27Z",
	`M75 45${a}`,
	"M139 18h17v8c3-6 9-9 17-9 12 0 19 8 19 21v34h-17V42c0-6-3-10-9-10s-10 5-10 11v29h-17Z",
	"M194 18h18l11 35 11-35h18l-19 54h-20Z",
	`M251 45${a}`,
	"M314 34c0-10 9-17 24-17s24 6 25 18h-16c-1-4-4-6-9-6s-7 2-7 4c0 3 3 4 8 5l8 1.5c12 2.5 17 7.5 17 15.5 0 11-10 18-26 18-15 0-24-6-25-18h16c1 4 5 6 10 6s8-1 8-4-3-4-8-5l-8-1.5C319 48 314 43 314 34Z",
].join("");

function save(file, viewBox, body) {
	writeFileSync(
		new URL(`../${file}.svg`, import.meta.url),
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><title>Canvas</title>${body}</svg>\n`,
	);
}

function gradient(id, stops, size = 100, axis = [35, 2, 65, 96]) {
	const offsets = [0, 0.32, 0.63, 1];
	const [x1, y1, x2, y2] = axis.map((unit) => (unit * size) / 100);
	return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map((ink, i) => `<stop offset="${offsets[i]}" stop-color="${ink}"/>`).join("")}</linearGradient>`;
}

function symbol(id, stops, paths, size) {
	return `<defs>${gradient(id, stops, size)}</defs><g fill="url(#${id})">${paths}</g>`;
}

const variants = {
	light: [color.neutral[950].hex, ["#43DCB8", "#06B69D", "#00887D", "#01505B"]],
	dark: ["#fff", ["#A2F5DC", "#56E6C3", "#22CEAF", "#08ACAC"]],
	black: ["#000"],
	white: ["#fff"],
	currentColor: ["currentColor"],
};
for (const [name, [ink, stops]] of Object.entries(variants)) {
	const wordmark = `<path fill="${ink}" fill-rule="evenodd" d="${letters}"/>`;
	const mark = (kind) =>
		stops
			? symbol(`canvas-${kind}-${name}`, stops, turn)
			: `<g fill="${ink}">${turn}</g>`;
	save(`mark/${name}`, "0 0 100 100", mark("mark"));
	save(`wordmark/${name}`, "0 -1 364 74", wordmark);
	save(
		`logo/${name}`,
		"0 0 484 100",
		`${mark("logo")}<g transform="translate(120 13)">${wordmark}</g>`,
	);
}

save(
	"icons/favicon",
	"0 0 16 16",
	symbol(
		"canvas-favicon",
		["#16B99C", "#0BAC95", "#029C89", "#008E7E"],
		small,
		16,
	),
);

const tile = gradient(
	"canvas-tile",
	["#4DE7C6", "#00B7A0", "#027F79", "#003F53"],
	100,
	[31, -10, 69, 110],
);
const white = gradient("canvas-paper", ["#fff", "#fff", "#F5FFFE", "#CBFAF1"]);
const shadows = [1.75, 0.6]
	.map(
		(blur, i) =>
			`<filter id="canvas-shadow-${i}" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="${blur}"/></filter>`,
	)
	.join("");
save(
	"icons/app-icon",
	"0 0 100 100",
	`<defs>${tile}${white}${shadows}<g id="canvas-turn" transform="translate(18.5 16.5) scale(.66)">${turn}</g></defs><path fill="url(#canvas-tile)" d="M0 0H100V100H0Z"/><g fill="#003A44"><use href="#canvas-turn" y="2" filter="url(#canvas-shadow-0)" opacity=".3"/><use href="#canvas-turn" y=".6" filter="url(#canvas-shadow-1)" opacity=".28"/></g><use href="#canvas-turn" fill="url(#canvas-paper)"/>`,
);

for (const size of [32, 180, 512]) {
	const source = size === 32 ? "favicon" : "app-icon";
	execFileSync(
		"rsvg-convert",
		["-w", String(size), "-o", `favicon-${size}.png`, `${source}.svg`],
		{ cwd: new URL("../icons/", import.meta.url) },
	);
}
