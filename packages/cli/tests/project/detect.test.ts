import { expect, test } from "bun:test";
import { detectConfig } from "../../src/project/detect";
import { astro, html, next, vite } from "../support/fixtures";
import { project } from "../support/project";

test("Next.js with the app router, Tailwind 4, TypeScript and pnpm", () => {
	expect(detectConfig(project(next))).toEqual({
		version: 1,
		framework: "next",
		typescript: true,
		tailwind: 4,
		packageManager: "pnpm",
		stylesheet: "app/globals.css",
		directories: { components: "components", lib: "lib" },
		aliases: { components: "@/components", lib: "@/lib" },
	});
});

test("Next.js in a src folder", () => {
	const { "app/globals.css": css = "", ...rest } = next;
	const root = project({
		...rest,
		"src/app/globals.css": css,
		"tsconfig.json":
			'{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
	});
	expect(detectConfig(root)).toMatchObject({
		stylesheet: "src/app/globals.css",
		directories: { components: "src/components", lib: "src/lib" },
		aliases: { components: "@/components", lib: "@/lib" },
	});
});

test("Astro with comments and trailing commas in tsconfig.json", () => {
	expect(detectConfig(project(astro))).toEqual({
		version: 1,
		framework: "astro",
		typescript: true,
		tailwind: null,
		packageManager: "bun",
		stylesheet: "src/styles/global.css",
		directories: { components: "src/components", lib: "src/lib" },
		aliases: { components: "~/components", lib: "~/lib" },
	});
});

test("Vite with React in JavaScript, Tailwind 3 and no alias", () => {
	expect(detectConfig(project(vite))).toEqual({
		version: 1,
		framework: "vite-react",
		typescript: false,
		tailwind: 3,
		packageManager: "yarn",
		stylesheet: "src/index.css",
		directories: { components: "src/components", lib: "src/lib" },
		aliases: null,
	});
});

test("plain HTML without package.json", () => {
	expect(detectConfig(project(html))).toEqual({
		version: 1,
		framework: "html",
		typescript: false,
		tailwind: null,
		packageManager: "npm",
		stylesheet: null,
		directories: { components: ".", lib: "." },
		aliases: null,
	});
});

test("finds the lockfile of a workspace root", () => {
	const root = project({
		"package-lock.json": "",
		...Object.fromEntries(
			Object.entries({ ...vite, "yarn.lock": undefined })
				.filter((entry): entry is [string, string] => entry[1] !== undefined)
				.map(([path, text]) => [`apps/web/${path}`, text]),
		),
	});
	expect(detectConfig(`${root}/apps/web`).packageManager).toBe("npm");
});

test("the installed Tailwind version wins over the range", () => {
	const manifest = (range: string) =>
		JSON.stringify({
			dependencies: { astro: "5", tailwindcss: range },
		});
	const installed = project({
		"package.json": manifest("latest"),
		"node_modules/tailwindcss/package.json": '{ "version": "4.3.5" }',
	});
	expect(detectConfig(installed).tailwind).toBe(4);
	expect(() =>
		detectConfig(project({ "package.json": manifest("latest") })),
	).toThrow('Cannot read a Tailwind CSS version from "latest"');
	expect(() =>
		detectConfig(project({ "package.json": manifest("^2.0.0") })),
	).toThrow("Tailwind CSS 2 is not supported");
});

test("other setups stop with the supported list", () => {
	const vue = JSON.stringify({ dependencies: { nuxt: "4", vue: "3" } });
	expect(() => detectConfig(project({ "package.json": vue }))).toThrow(
		"Canvas works with Next.js, Astro, Vite with React, plain HTML",
	);
	expect(() => detectConfig(project({}))).toThrow("No supported setup");
});
