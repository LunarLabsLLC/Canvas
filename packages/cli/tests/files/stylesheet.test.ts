import { expect, test } from "bun:test";
import { canvasCss } from "../../../css/scripts/assemble";
import type { RegistryIndex } from "../../../registry/src/item";
import { entryCss, linkEntry } from "../../src/files/stylesheet";
import { detectConfig } from "../../src/project/detect";
import type { Lock } from "../../src/project/lock";
import { astro, next, vite } from "../support/fixtures";
import { canvasRegistry, project, read } from "../support/project";

const index: RegistryIndex = await Bun.file(
	`${canvasRegistry}/index.json`,
).json();
const config = detectConfig(project(vite));

const lock: Lock = {
	version: 1,
	items: Object.fromEntries(
		index.items
			.filter(({ meta }) => ["css", "theme", "ui"].includes(meta.type))
			.map(({ name, files, meta }) => [
				name,
				{
					version: meta.version,
					files: Object.fromEntries(
						files.map(({ target }) => [
							target.replace("@components", "src/components"),
							"",
						]),
					),
				},
			]),
	),
};

test("imports every style in the order of the published stylesheet", async () => {
	const names = [
		...entryCss("", config, lock, index).matchAll(
			/^@import "\.\/styles\/([\w-]+)\.css";$/gm,
		),
	].map(([, name]) => name ?? "");
	const css = await canvasCss();
	const { items } = index;
	expect(names).toHaveLength(
		items.filter(({ meta }) => meta.type === "css").length,
	);
	const positions = names
		.filter((name) => name !== "base")
		.map((name) => {
			const base = { otp: "otp", radio: "radio" }[name] ?? name;
			const start = css.indexOf("@layer canvas.components {");
			const match = new RegExp(`^\\.cv-${base}[\\w-]*(?:,| \\{)`, "m").exec(
				css.slice(start),
			);
			return match?.index ?? -1;
		})
		.filter((position) => position >= 0);
	expect(positions.length).toBeGreaterThan(20);
	expect(positions).toEqual([...positions].sort((a, b) => a - b));
});

test("keeps rules a project adds to the entry", () => {
	const own =
		'@import "./styles/gone.css";\n\n.cv-button {\n\tcolor: red;\n}\n';
	const css = entryCss(own, config, { version: 1, items: {} }, index);
	expect(css).toBe("\n.cv-button {\n\tcolor: red;\n}\n");
});

test("places the canvas layer for each Tailwind version, once", async () => {
	const link = async (files: typeof next) => {
		const root = project(files);
		const detected = detectConfig(root);
		const path = detected.stylesheet ?? "";
		const css = linkEntry(await read(root, path), path, detected);
		expect(linkEntry(css, path, detected)).toBe(css);
		return css;
	};
	expect(await link(next)).toBe(
		'@layer theme, base, canvas, components, utilities;\n@import "../components/canvas/canvas.css";\n@import "tailwindcss";\n\nbody {\n\tmargin: 0;\n}\n',
	);
	expect(await link(vite)).toBe(
		'@layer tailwind-base, canvas;\n@import "./components/canvas/canvas.css";\n@layer tailwind-base {\n\t@tailwind base;\n}\n@tailwind components;\n@tailwind utilities;\n',
	);
	expect(await link(astro)).toBe(
		'@import "../components/canvas/canvas.css";\n:root {\n\tcolor: red;\n}\n',
	);
});
