import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Glob } from "bun";
import origins from "../../../../origins.json";
import { astro, html, next, vite } from "../support/fixtures";
import {
	canvas,
	canvasInTerminal,
	canvasRegistry,
	type Files,
	item,
	project,
	read,
	registry,
} from "../support/project";

const start = async (files: Files) => {
	const root = project(files);
	const result = await canvas(
		root,
		"init",
		"--yes",
		"--registry",
		canvasRegistry,
	);
	expect(result.error).toBe("");
	expect(result.code).toBe(0);
	return root;
};

const paths = (root: string, pattern: string) =>
	[...new Glob(pattern).scanSync(root)].sort();

async function expectResolvedImports(root: string, alias?: [string, string]) {
	for (const path of paths(
		root,
		"{src/,}{components,lib}/**/*.{ts,tsx,js,jsx}",
	)) {
		const source = await read(root, path);
		const loader = path.split(".").pop() as "tsx";
		expect(() =>
			new Bun.Transpiler({ loader }).transformSync(source),
		).not.toThrow();
		for (const [, specifier = ""] of source.matchAll(/from "([^"]+)"/g)) {
			const base = alias?.[0] && specifier.startsWith(alias[0]) ? alias : null;
			if (!base && !specifier.startsWith(".")) continue;
			const target = base
				? join(root, base[1], specifier.slice(base[0].length))
				: join(root, path, "..", specifier);
			expect(
				["ts", "tsx", "js", "jsx"].some((end) =>
					existsSync(`${target}.${end}`),
				),
				`${path} imports ${specifier}`,
			).toBe(true);
		}
	}
}

const everyComponent = async () =>
	(await Bun.file(`${canvasRegistry}/index.json`).json()).items
		.filter(({ meta }: { meta: { type: string } }) => meta.type === "ui")
		.map(({ name }: { name: string }) => name);

test("Next.js: button and dialog with aliases and pnpm", async () => {
	const root = await start(next);
	const { out, code } = await canvas(root, "add", "button", "dialog");
	expect(code).toBe(0);
	expect(out).toContain("components/canvas/button.tsx");
	expect(paths(root, "components/canvas/*")).toEqual([
		"components/canvas/button.tsx",
		"components/canvas/canvas.css",
		"components/canvas/dialog.tsx",
	]);
	expect(await read(root, "components/canvas/canvas.css")).toContain(
		'@import "./styles/dialog.css";',
	);
	expect(await read(root, "components/canvas/button.tsx")).toContain(
		'from "@/lib/canvas/props"',
	);
	expect(await read(root, "app/globals.css")).toStartWith(
		"@layer theme, base, canvas, components, utilities;",
	);
	await expectResolvedImports(root, ["@/", "."]);
	expect((await canvas(root, "doctor")).code).toBeLessThan(2);
});

test("Astro: every component with its own alias", async () => {
	const root = await start(astro);
	const { code } = await canvas(root, "add", ...(await everyComponent()));
	expect(code).toBe(0);
	await expectResolvedImports(root, ["~/", "src"]);
});

test("Vite: every component as JavaScript with relative imports", async () => {
	const root = await start(vite);
	const { code } = await canvas(root, "add", ...(await everyComponent()));
	expect(code).toBe(0);
	expect(paths(root, "src/**/*.{ts,tsx}")).toEqual([]);
	for (const path of paths(root, "src/components/canvas/*.jsx"))
		expect(await read(root, path)).not.toMatch(/\binterface\b|: ReactNode/);
	await expectResolvedImports(root);
});

test("HTML: styles, a theme and icons, but no React", async () => {
	const root = await start(html);
	expect(
		(await canvas(root, "add", "css/button", "theme/oled", "icons/sharp")).code,
	).toBe(0);
	expect(await read(root, "canvas/canvas.css")).toBe(
		'@import "./styles/base.css";\n@import "./styles/button.css";\n@import "./styles/skeleton.css";\n@import "./styles/spinner.css";\n@import "./styles/themes/oled.css";\n',
	);
	expect(paths(root, "canvas/icons/sharp/*.svg").length).toBeGreaterThan(100);
	const { error, code } = await canvas(root, "add", "button");
	expect(code).toBe(1);
	expect(error).toContain(
		"button needs Next.js, Astro, Vite with React. This project uses plain HTML.",
	);
});

test("init prints the plan, asks first and never runs twice", async () => {
	const root = project(html);
	const args = ["init", "--registry", canvasRegistry];
	expect((await canvas(root, ...args)).error).toContain("Pass --yes");
	expect((await canvas(root, ...args, "--dry-run")).out).toContain("Dry run");
	const refused = await canvasInTerminal(root, ["n"], ...args);
	expect(refused.screen).toContain("Nothing was written.");
	expect(paths(root, "**/*")).toEqual(["index.html"]);

	const accepted = await canvasInTerminal(root, [""], ...args);
	expect(accepted.code).toBe(0);
	expect(accepted.screen).toContain(
		'<link rel="stylesheet" href="canvas/canvas.css">',
	);
	expect(JSON.parse(await read(root, "canvas.json")).$schema).toBe(
		`${origins.schema}/canvas.json`,
	);
	expect((await canvas(root, ...args, "--yes")).error).toContain(
		"canvas.json already exists",
	);
});

test("installs npm packages with the detected manager and exact versions", async () => {
	const tool = item("tool", { "@lib/tool.ts": "export {};\n" }, [], {
		dependencies: ["@scope/tool@1.2.3", "react@19.2.0"],
	});
	for (const [files, command] of [
		[next, "pnpm add -E @scope/tool@1.2.3"],
		[astro, "bun add -E @scope/tool@1.2.3"],
		[vite, "yarn add -E @scope/tool@1.2.3"],
		[{ ...vite, "yarn.lock": "" }, "yarn add -E @scope/tool@1.2.3"],
	] as const) {
		const root = await start(files);
		registry(`${root}/registry`, tool);
		const { installed, out } = await canvas(
			root,
			"add",
			"tool",
			"--registry",
			"registry",
		);
		expect(installed).toBe(command);
		expect(out).toContain("@scope/tool@1.2.3");
	}
});

test("stops when React is missing or too old", async () => {
	const without = (dependencies: Record<string, string>) => ({
		...astro,
		"package.json": JSON.stringify({ dependencies }),
	});
	const none = await start(without({ astro: "5" }));
	expect((await canvas(none, "add", "badge")).error).toContain(
		"Run npx astro add react first.",
	);
	const old = await start(without({ astro: "5", react: "^18.3.1" }));
	expect((await canvas(old, "add", "badge")).error).toContain(
		"needs react >=19. This project has 18.3.1.",
	);
});

test("a file that was there first is never replaced silently", async () => {
	const root = await start({
		...next,
		"components/canvas/button.tsx": "export const Button = 1;\n",
	});
	const refused = await canvas(root, "add", "button");
	expect(refused.code).toBe(1);
	expect(refused.out).toContain("-export const Button = 1;");
	expect(refused.error).toContain("Nothing was written");
	expect(await read(root, "components/canvas/button.tsx")).toBe(
		"export const Button = 1;\n",
	);
	expect(existsSync(`${root}/lib/canvas/props.ts`)).toBe(false);
	expect((await canvas(root, "add", "button", "--force")).code).toBe(0);
	expect(await read(root, "components/canvas/button.tsx")).toContain(
		"cv-button",
	);
});

for (const [prefix, fixture, folder, extension] of [
	["block", vite, "src/components/canvas", "jsx"],
	["html", html, "canvas", "html"],
] as const) {
	test(`install each ${prefix} entry with its styles and imports`, async () => {
		const root = await start(fixture);
		const { items } = await Bun.file(`${canvasRegistry}/index.json`).json();
		const names: string[] = items
			.map(({ name }: { name: string }) => name)
			.filter((name: string) => name.startsWith(`${prefix}/`));
		expect(names.length).toBeGreaterThan(0);
		const result = await canvas(root, "add", ...names);
		expect(result.error).toBe("");
		expect(result.code).toBe(0);
		const css = await read(root, `${folder}/canvas.css`);
		expect(css.match(/styles\/blocks\.css/g)).toHaveLength(1);
		for (const name of names) {
			const slug = name.split("/")[1];
			expect(
				await read(root, `${folder}/blocks/${slug}.${extension}`),
			).toContain(prefix === "block" ? "export default" : "cb-section");
			expect(css).toContain(`./styles/blocks/${slug}.css`);
		}
		if (prefix === "block") await expectResolvedImports(root);
		else expect(paths(root, "canvas/**/*.{jsx,tsx}")).toEqual([]);
	});
}
