import { existsSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import type { RegistryIndex, RegistryItem } from "../../../registry/src/item";
import { type Change, planFiles, type State } from "../files/plan";
import { entryPath, linkEntry } from "../files/stylesheet";
import type { Project } from "../project/config";
import { type Lock, lockFile, readLock } from "../project/lock";
import { projectPath } from "../project/path";
import { projectSource, resolveItems } from "../registry/source";
import { bold, dim, patch, print } from "../terminal";
import {
	checkFrameworks,
	checkPeers,
	differentPackages,
	missingPackages,
} from "./requirements";

export interface Plan {
	items: RegistryItem[];
	changes: Change[];
	packages: string[];
	stylesheet: { path: string; css: string } | undefined;
	index: RegistryIndex;
	lock: Lock;
}

export function planStylesheet({ root, config }: Project): Plan["stylesheet"] {
	const path = config.stylesheet;
	if (path === null) return undefined;
	const file = projectPath(root, path);
	if (!existsSync(file))
		throw new Error(`canvas.json: stylesheet ${path} does not exist`);
	const current = readFileSync(file, "utf8");
	const css = linkEntry(current, path, config);
	return css === current ? undefined : { path, css };
}

export async function planInstall(
	project: Project,
	names: string[],
	{ force = false, restore = false } = {},
): Promise<Plan> {
	const { root } = project;
	for (const path of [entryPath(project.config), lockFile])
		projectPath(root, path);
	const source = projectSource(project);
	const items = await resolveItems(source, names);
	checkFrameworks(project, items);
	checkPeers(project, items);

	const lock = readLock(root);
	const changes = planFiles(project, lock, items).map((change): Change => {
		if (change.state === "deleted" && (force || restore))
			return { ...change, state: "create" };
		if (force && (change.state === "edited" || change.state === "conflict"))
			return { ...change, state: "update" };
		return change;
	});
	return {
		items,
		changes,
		packages: missingPackages(root, [
			...new Set(items.flatMap(({ dependencies }) => dependencies)),
		]),
		stylesheet: planStylesheet(project),
		index: await source.index(),
		lock,
	};
}

const labels: [state: State, label: string][] = [
	["create", "Create"],
	["update", "Update"],
	["remove", "Remove, no longer in the registry"],
	["conflict", "Changed by you and in the registry"],
	["edited", "Keep your changes"],
	["deleted", "Leave deleted, --force restores them"],
	["orphan", "Keep your changes, no longer in the registry"],
];

const section = (title: string, lines: string[]) => {
	if (lines.length === 0) return;
	print(bold(title));
	for (const line of lines) print(`  ${line}`);
};

export function reportPlan({ root }: Project, plan: Plan) {
	const { changes, packages, stylesheet, items } = plan;
	for (const [state, label] of labels) {
		const folders = Map.groupBy(
			changes.filter((change) => change.state === state),
			({ path }) => dirname(path),
		);
		section(
			label,
			[...folders].flatMap(([folder, files]) =>
				files.length > 12
					? [`${folder}/ ${dim(`${files.length} files`)}`]
					: files.map(({ path }) => path),
			),
		);
	}
	section("Import the Canvas styles in", stylesheet ? [stylesheet.path] : []);
	section("Install", packages);
	section(
		"Check these versions",
		differentPackages(root, [
			...new Set(items.flatMap(({ dependencies }) => dependencies)),
		]).map(
			({ name, version, present }) =>
				`${name} is at ${present}, the components were built with ${version}`,
		),
	);
	const unchanged = changes.filter(({ state }) => state === "same").length;
	if (unchanged > 0)
		print(
			dim(
				`${unchanged} ${unchanged === 1 ? "file is" : "files are"} up to date`,
			),
		);
}

export const showConflicts = ({ changes }: Plan) => {
	for (const change of changes)
		if (change.state === "conflict") print(patch(change));
};
