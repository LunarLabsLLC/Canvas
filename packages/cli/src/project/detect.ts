import { existsSync, readdirSync } from "node:fs";
import { join, posix } from "node:path";
import type { Framework } from "../../../registry/src/item";
import type { Config } from "./config";
import { readJson } from "./json";
import {
	detectPackageManager,
	packageRange,
	packageVersion,
	readManifest,
} from "./packages";

interface CompilerConfig {
	compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> };
}

export const frameworkNames: Record<Framework, string> = {
	next: "Next.js",
	astro: "Astro",
	"vite-react": "Vite with React",
	html: "plain HTML",
};

const stylesheets: Record<Framework, string[]> = {
	next: [
		"src/app/globals.css",
		"app/globals.css",
		"src/styles/globals.css",
		"styles/globals.css",
	],
	astro: ["src/styles/global.css"],
	"vite-react": ["src/index.css", "src/main.css", "src/style.css"],
	html: [],
};

function detectFramework(root: string): Framework {
	const has = (name: string) => packageRange(root, name) !== undefined;
	if (has("next")) return "next";
	if (has("astro")) return "astro";
	if (has("vite") && has("react")) return "vite-react";
	const pages = readdirSync(root).some((file) => file.endsWith(".html"));
	if (pages && !has("react")) return "html";
	throw new Error(
		`No supported setup in ${root}. Canvas works with ${Object.values(frameworkNames).join(", ")}. Run canvas init next to package.json, or next to index.html for plain HTML.`,
	);
}

function detectTailwind(root: string): Config["tailwind"] {
	const version = packageVersion(root, "tailwindcss");
	if (version === undefined) return null;
	const major = Number.parseInt(version, 10);
	if (major === 3 || major === 4) return major;
	throw new Error(
		Number.isNaN(major)
			? `Cannot read a Tailwind CSS version from "${version}". Install the project's packages first.`
			: `Tailwind CSS ${major} is not supported. Canvas works with versions 3 and 4.`,
	);
}

export function detectAlias(root: string, directory: string) {
	for (const file of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
		const { baseUrl = ".", paths = {} } =
			readJson<CompilerConfig>(join(root, file))?.compilerOptions ?? {};
		for (const [pattern, [target = ""] = []] of Object.entries(paths)) {
			if (!pattern.endsWith("/*") || !target.endsWith("/*")) continue;
			const inside = posix.relative(
				posix.join(baseUrl, target.slice(0, -2)),
				directory,
			);
			if (!inside.startsWith(".."))
				return posix.join(pattern.slice(0, -2), inside);
		}
	}
	return undefined;
}

export function detectConfig(root: string): Config {
	const framework = detectFramework(root);
	const source =
		framework === "html"
			? "."
			: framework !== "next" || existsSync(join(root, "src"))
				? "src"
				: ".";
	const directories =
		framework === "html"
			? { components: ".", lib: "." }
			: {
					components: posix.join(source, "components"),
					lib: posix.join(source, "lib"),
				};
	const components = detectAlias(root, directories.components);
	const lib = detectAlias(root, directories.lib);
	return {
		version: 1,
		framework,
		typescript:
			existsSync(join(root, "tsconfig.json")) ||
			packageRange(root, "typescript") !== undefined,
		tailwind: readManifest(root) ? detectTailwind(root) : null,
		packageManager: detectPackageManager(root),
		stylesheet:
			stylesheets[framework].find((path) => existsSync(join(root, path))) ??
			null,
		directories,
		aliases: components && lib ? { components, lib } : null,
	};
}
