import { install } from "../install/install";
import { readLock } from "../project/lock";
import { projectSource } from "../registry/source";
import { print } from "../terminal";
import { type Command, openProject } from "./options";

export const update: Command = {
	usage: "update [items...]",
	summary: "Update installed items and keep your changes",
	options: ["force", "dry-run", "registry"],
	async run(root, names, options) {
		const project = openProject(root, options);
		const installed = Object.keys(readLock(root).items);
		for (const name of names)
			if (!installed.includes(name))
				throw new Error(`${name} is not installed. Run canvas add ${name}.`);
		const { items } = await projectSource(project).index();
		const known = new Set(items.map(({ name }) => name));
		const wanted = names.length > 0 ? names : installed;
		for (const name of wanted)
			if (!known.has(name))
				print(
					`${name} is no longer in the registry. Its files stay as they are.`,
				);
		await install(
			project,
			wanted.filter((name) => known.has(name)),
			options,
			false,
		);
	},
};
