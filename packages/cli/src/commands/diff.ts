import { planFiles } from "../files/plan";
import { readLock } from "../project/lock";
import { projectSource } from "../registry/source";
import { patch, print } from "../terminal";
import { type Command, openProject } from "./options";

export const diff: Command = {
	usage: "diff <item>",
	summary: "Compare an installed item with the registry",
	options: ["registry"],
	async run(root, names, options) {
		const [name] = names;
		if (!name || names.length > 1)
			throw new Error("Name one item, as in canvas diff button.");
		const project = openProject(root, options);
		const lock = readLock(root);
		if (!(name in lock.items))
			throw new Error(`${name} is not installed. Run canvas add ${name}.`);
		const item = await projectSource(project).item(name);
		const changes = planFiles(project, lock, [item]).filter(
			({ state }) => state !== "same",
		);
		for (const change of changes) print(patch(change));
		if (changes.length === 0) print(`${name} matches the registry.`);
	},
};
