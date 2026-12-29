import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { entryPath, importsEntry } from "../files/stylesheet";
import {
	checkFrameworks,
	checkPeers,
	differentPackages,
	missingPackages,
} from "../install/requirements";
import { configFile, type Project } from "../project/config";
import { detectAlias, detectConfig } from "../project/detect";
import { readLock } from "../project/lock";
import { projectSource } from "../registry/source";
import { print } from "../terminal";
import { type Command, openProject } from "./options";

function checkConfig({ root, config }: Project): string[] {
	const detected = detectConfig(root);
	const drift = (["framework", "tailwind", "packageManager"] as const)
		.filter((key) => config[key] !== detected[key])
		.map(
			(key) =>
				`${configFile}: ${key} is ${config[key]}, but the project uses ${detected[key]}`,
		);
	const aliases = (["components", "lib"] as const).flatMap((key) => {
		const alias = config.aliases?.[key];
		const expected = detectAlias(root, config.directories[key]);
		return alias && alias !== expected
			? [
					`${configFile}: aliases.${key} is ${alias}, but ${config.directories[key]} resolves to ${expected ?? "no path alias in tsconfig.json"}`,
				]
			: [];
	});
	return [...drift, ...aliases];
}

function checkStyles({ root, config }: Project): string[] {
	const entry = entryPath(config);
	if (!existsSync(join(root, entry)))
		return [`${entry} is missing. Run canvas add css/base.`];
	const { stylesheet } = config;
	if (stylesheet === null) return [];
	if (!existsSync(join(root, stylesheet)))
		return [`${configFile}: stylesheet ${stylesheet} does not exist`];
	return importsEntry(readFileSync(join(root, stylesheet), "utf8"))
		? []
		: [`${stylesheet} does not import ${entry}`];
}

async function checkItems(project: Project): Promise<string[]> {
	const { root } = project;
	const { items } = readLock(root);
	const missing = Object.entries(items).flatMap(([name, { files }]) =>
		Object.keys(files)
			.filter((path) => !existsSync(join(root, path)))
			.map((path) => `${path} from ${name} is missing`),
	);
	const source = projectSource(project);
	const known = (await source.index()).items.filter(
		({ name }) => name in items,
	);
	const installed = await Promise.all(
		known.map(({ name }) => source.item(name)),
	);
	checkFrameworks(project, installed);
	checkPeers(project, installed);
	const packages = [
		...new Set(installed.flatMap(({ dependencies }) => dependencies)),
	];
	return [
		...missing,
		...missingPackages(root, packages).map(
			(dependency) => `${dependency} is not in package.json`,
		),
		...differentPackages(root, packages).map(
			({ name, version, present }) =>
				`${name} is at ${present}, the components were built with ${version}`,
		),
	];
}

export const doctor: Command = {
	usage: "doctor",
	summary: "Check canvas.json, styles, packages and installed files",
	options: ["registry"],
	async run(root, _names, options) {
		const project = openProject(root, options);
		const problems: string[] = [];
		for (const check of [checkConfig, checkStyles, checkItems])
			try {
				problems.push(...(await check(project)));
			} catch (error) {
				problems.push((error as Error).message);
			}
		if (problems.length > 0) throw new Error(problems.join("\n"));
		print("No problems found.");
	},
};
