import { posix } from "node:path";
import { fileURLToPath } from "node:url";
import { Glob } from "bun";
import { replaceImports } from "../../../packages/registry/src/imports";
import {
	rules,
	shipsModules,
	short,
} from "../src/lib/contributing/architecture";

export interface Manifest {
	name: string;
	dependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
}

export interface Workspace {
	manifests: Record<string, Manifest>;
	sources: Record<string, string>;
}

const root = fileURLToPath(new URL("../../../", import.meta.url));
const canvas = /^@lunarlabs\/canvas(-[a-z]+)?(?=\/|$)/;

export async function readWorkspace(): Promise<Workspace> {
	const manifests: Workspace["manifests"] = {};
	const sources: Workspace["sources"] = {};
	for (const directory of ["packages/*", "apps/playground"]) {
		for (const path of new Glob(`${directory}/package.json`).scanSync(root))
			manifests[path.split("/")[1] ?? ""] = await Bun.file(root + path).json();
		for (const path of new Glob(`${directory}/**/*.{ts,tsx}`).scanSync(root))
			if (!/\/(node_modules|dist)\//.test(path))
				sources[path] = await Bun.file(root + path).text();
	}
	return { manifests, sources };
}

function imports(source: string) {
	const found: string[] = [];
	replaceImports(source, (specifier) => {
		found.push(specifier);
		return specifier;
	});
	return found;
}

function targetOf(path: string, specifier: string) {
	const named = canvas.exec(specifier)?.[0];
	if (named) return short(named);
	if (!specifier.startsWith(".")) return;
	const [area, name] = posix.join(posix.dirname(path), specifier).split("/");
	if (area === "apps") return path.startsWith("apps/") ? name : "apps";
	return area === "packages" ? name : undefined;
}

export function violations({ manifests, sources }: Workspace): string[] {
	const problems: string[] = [];
	for (const [name, manifest] of Object.entries(manifests)) {
		const rule = rules[name];
		const directory = name === "playground" ? "apps" : "packages";
		if (!rule) {
			problems.push(`${directory}/${name} has no dependency rule`);
			continue;
		}
		const listed = (...fields: (Record<string, string> | undefined)[]) =>
			fields
				.flatMap((field) => Object.keys(field ?? {}))
				.filter((dependency) => canvas.test(dependency))
				.map(short)
				.sort();
		const runtime = listed(manifest.dependencies, manifest.peerDependencies);
		if (runtime.join() !== [...rule.runtime].sort().join())
			problems.push(
				`${directory}/${name} depends on [${runtime}] at runtime, the rule says [${rule.runtime}]`,
			);
		for (const target of listed(manifest.devDependencies))
			if (!rule.build.includes(target))
				problems.push(`${directory}/${name} must not build against ${target}`);
	}
	for (const [path, source] of Object.entries(sources)) {
		const [, name = "", folder] = path.split("/");
		const rule = rules[name];
		if (!rule) continue;
		const allowed =
			folder === "src" && shipsModules.includes(name)
				? rule.runtime
				: [...rule.runtime, ...rule.build];
		for (const specifier of imports(source)) {
			const target = targetOf(path, specifier);
			if (target && target !== name && !allowed.includes(target))
				problems.push(`${path} must not import ${specifier}`);
		}
	}
	return problems;
}

if (import.meta.main) {
	const problems = violations(await readWorkspace());
	console.log(problems.join("\n") || "Dependency rules hold");
	process.exit(problems.length > 0 ? 1 : 0);
}
