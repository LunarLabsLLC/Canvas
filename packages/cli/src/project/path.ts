import { lstatSync, readlinkSync } from "node:fs";
import {
	basename,
	dirname,
	isAbsolute,
	join,
	relative,
	resolve,
	sep,
} from "node:path";

function follow(path: string): string {
	const folder = dirname(path);
	if (folder === path) return path;
	const file = join(follow(folder), basename(path));
	return lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink()
		? follow(resolve(dirname(file), readlinkSync(file)))
		: file;
}

export function inProject(root: string, path: string) {
	const step = relative(follow(resolve(root)), follow(resolve(root, path)));
	return step !== ".." && !step.startsWith(`..${sep}`) && !isAbsolute(step);
}

export function projectPath(root: string, path: string) {
	if (!inProject(root, path))
		throw new Error(
			`${path} is outside the project, or a link on its way leads there`,
		);
	return join(root, path);
}
