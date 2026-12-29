import { loadProject, type Project } from "../project/config";

export interface Options {
	yes?: boolean;
	force?: boolean;
	"dry-run"?: boolean;
	registry?: string;
	type?: string;
	category?: string;
}

export interface Command {
	usage: string;
	summary: string;
	options: (keyof Options)[];
	run(root: string, names: string[], options: Options): Promise<void> | void;
}

export function openProject(root: string, { registry }: Options): Project {
	const { config } = loadProject(root);
	return { root, config: registry ? { ...config, registry } : config };
}
