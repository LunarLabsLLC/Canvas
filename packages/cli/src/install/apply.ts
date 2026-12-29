import {
	existsSync,
	mkdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { type Change, readCurrent } from "../files/plan";
import { entryCss, entryPath } from "../files/stylesheet";
import type { Project } from "../project/config";
import { hash, writeLock } from "../project/lock";
import { projectPath } from "../project/path";
import { ask, interactive, patch, print } from "../terminal";
import { type Plan, planStylesheet, showConflicts } from "./plan";
import { installPackages } from "./requirements";

type Choice = "keep" | "replace" | "beside";

const answers: Record<string, Choice> = {
	k: "keep",
	keep: "keep",
	r: "replace",
	replace: "replace",
	w: "beside",
	write: "beside",
};

async function choose(change: Change): Promise<Choice> {
	print(patch(change));
	for (;;) {
		const answer = await ask(
			`${change.path}: [k]eep yours, [r]eplace it, or [w]rite the new version beside it? `,
		);
		if (Object.hasOwn(answers, answer)) return answers[answer] as Choice;
	}
}

async function settle(plan: Plan): Promise<Map<Change, Choice>> {
	const conflicts = plan.changes.filter(({ state }) => state === "conflict");
	if (conflicts.length > 0 && !interactive()) {
		showConflicts(plan);
		throw new Error(
			"Nothing was written, because some files have changes of your own. Run the command in a terminal to choose per file, or pass --force to replace them.",
		);
	}
	const choices = new Map<Change, Choice>();
	for (const change of conflicts) choices.set(change, await choose(change));
	return choices;
}

export async function applyPlan(project: Project, plan: Plan) {
	const { root, config } = project;
	const { items, changes, packages, index, lock } = plan;
	const choices = await settle(plan);
	if (packages.length > 0) installPackages(project, packages);
	for (const { path, current } of changes)
		if ((readCurrent(root, path) ?? "") !== current)
			throw new Error(
				`${path} changed while this command was running. No Canvas files were written. Run it again.`,
			);
	const stylesheet = planStylesheet(project);

	const write = (path: string, content: string) => {
		const file = projectPath(root, path);
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, content);
	};

	const applyChange = (change: Change) => {
		const { path, state, incoming, installed } = change;
		const next = hash(incoming);
		switch (choices.get(change) ?? state) {
			case "create":
			case "update":
			case "replace":
				write(path, incoming);
				return next;
			case "beside":
				write(`${path}.new`, incoming);
				return next;
			case "same":
			case "edited":
				return next;
			case "remove":
				rmSync(projectPath(root, path));
				return undefined;
			case "orphan":
				return undefined;
			default:
				return installed;
		}
	};

	for (const { name, meta } of items) {
		const files: Record<string, string> = {};
		for (const change of changes) {
			if (change.item !== name) continue;
			const recorded = applyChange(change);
			if (recorded) files[change.path] = recorded;
		}
		lock.items[name] = { version: meta.version, files };
	}

	const entry = join(root, entryPath(config));
	const existing = existsSync(entry) ? readFileSync(entry, "utf8") : "";
	const css = entryCss(existing, config, lock, index);
	if (css !== existing) write(entryPath(config), css);
	if (stylesheet) write(stylesheet.path, stylesheet.css);
	writeLock(root, lock);
}
