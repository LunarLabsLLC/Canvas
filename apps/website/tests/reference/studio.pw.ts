import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "@playwright/test";
import { catalog } from "../../../playground/src/config/catalog";
import "../../../playground/src/config/motion";
import { select } from "../../../playground/src/config/share";
import { componentSource } from "../../../playground/src/export/source/component";
import { motionSource } from "../../../playground/src/export/source/motion";
import { themed } from "../../../playground/src/export/source/theme";
import { react } from "../../src/lib/icons/drawing";
import { effects } from "../../src/lib/motion";

test("exported Studio examples typecheck against the built packages", async () => {
	const info = test.info();
	const cwd = info.outputDir;
	const write = (name: string, source: string) =>
		writeFile(info.outputPath(name), source);
	await write(
		"tsconfig.json",
		JSON.stringify({
			compilerOptions: {
				strict: true,
				noUncheckedIndexedAccess: true,
				noEmit: true,
				skipLibCheck: true,
				target: "ES2022",
				module: "ESNext",
				moduleResolution: "Bundler",
				jsx: "react-jsx",
				types: ["react", "react-dom"],
			},
		}),
	);
	for (const { name } of catalog.Components) {
		const config = select("Components", name);
		const template = await readFile(`src/generated/studio/${name}.tsx`, "utf8");
		const source = componentSource(template, config.values);
		await write(`${name}.tsx`, themed(source, config, "react"));
	}
	const css = await readFile("src/styles/motion.css", "utf8");
	for (const { effect, background } of effects) {
		const config = select("Motion", effect);
		config.dark = true;
		const template = await readFile(
			`src/components/motion/${background ? "Background" : `demos/${effect}`}.tsx`,
			"utf8",
		);
		await write(
			`motion-${effect}.tsx`,
			themed(motionSource(template, css, config), config, "react"),
		);
	}
	const icon = react("heart", "linear", {
		size: 24,
		stroke: 1.5,
		colour: "#112233",
	});
	await write(
		"icon.tsx",
		`${icon.import}\nexport default function Icon(){return ${icon.jsx}}`,
	);
	execFileSync(resolve("../../node_modules/.bin/tsc"), ["-p", "."], {
		cwd,
		stdio: "inherit",
	});
});
