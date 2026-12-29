import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { names, sizes, styles } from "./catalog";

mkdirSync("docs", { recursive: true });
const columns = 3;
const rows = Math.ceil(names.length / columns);
const width = 464 * columns;
const height = (rows + 1) * 56;
const offsets = [20, 56, 96, 152];
for (const style of styles) {
	let body = "";
	for (let col = 0; col < columns; col++) {
		const x = col * 464;
		body += `<text x="${x + 8}" y="32" font-size="16" font-weight="bold">${style}</text>`;
		for (const dark of [false, true]) {
			const start = x + (dark ? 280 : 96);
			const color = dark ? "#f5f8ff" : "#202939";
			body += `<rect x="${start}" width="184" height="${height}" fill="${dark ? "#202939" : "#ffffff"}"/>`;
			sizes.forEach((size, i) => {
				body += `<text x="${start + Number(offsets[i])}" y="32" text-anchor="middle" fill="${color}">${size}</text>`;
			});
			names.slice(col * rows, (col + 1) * rows).forEach((name, row) => {
				const y = 84 + row * 56;
				if (!dark) body += `<text x="${x + 8}" y="${y + 4}">${name}</text>`;
				const svg = readFileSync(`src/svg/${style}/${name}.svg`, "utf8");
				sizes.forEach((size, i) => {
					body += svg.replace(
						"<svg ",
						`<svg x="${start + Number(offsets[i]) - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" color="${color}" `,
					);
				});
			});
		}
	}
	const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" font-family="DejaVu Sans" font-size="11" fill="#263047"><rect width="100%" height="100%" fill="#eef2f8"/>${body}</svg>`;
	writeFileSync(`docs/${style}.png`, new Resvg(sheet).render().asPng());
}
