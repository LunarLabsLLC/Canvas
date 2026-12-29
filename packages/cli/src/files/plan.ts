import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { RegistryItem } from "../../../registry/src/item";
import type { Project } from "../project/config";
import { hash, type Lock, unixLines } from "../project/lock";
import { inProject } from "../project/path";
import { renderFile } from "./render";

export type State =
	| "create"
	| "update"
	| "same"
	| "edited"
	| "conflict"
	| "deleted"
	| "remove"
	| "orphan";

export interface Change {
	item: string;
	path: string;
	state: State;
	current: string;
	incoming: string;
	installed: string | undefined;
}

function compare(
	current: string | undefined,
	incoming: string,
	installed: string | undefined,
): State {
	if (current === undefined) return installed ? "deleted" : "create";
	if (unixLines(current) === incoming) return "same";
	if (hash(current) === installed) return "update";
	return hash(incoming) === installed ? "edited" : "conflict";
}

export function planFiles(
	project: Project,
	lock: Lock,
	items: RegistryItem[],
): Change[] {
	const read = (path: string) => {
		const file = join(project.root, path);
		return existsSync(file) ? readFileSync(file, "utf8") : undefined;
	};
	const tracked = new Map(
		Object.values(lock.items).flatMap(({ files }) => Object.entries(files)),
	);
	const written = new Set<string>();
	const changes = items.flatMap((item) =>
		item.files.map((file): Change => {
			const { path, content: incoming } = renderFile(project, file);
			const current = read(path);
			const installed = tracked.get(path);
			written.add(path);
			return {
				item: item.name,
				path,
				state: compare(current, incoming, installed),
				current: current ?? "",
				incoming,
				installed,
			};
		}),
	);
	const leftovers = items.flatMap(({ name }) =>
		Object.entries(lock.items[name]?.files ?? {}).flatMap(
			([path, installed]): Change[] => {
				if (written.has(path) || !inProject(project.root, path)) return [];
				const current = read(path);
				if (current === undefined) return [];
				const state = hash(current) === installed ? "remove" : "orphan";
				return [{ item: name, path, state, current, incoming: "", installed }];
			},
		),
	);
	return [...changes, ...leftovers];
}
