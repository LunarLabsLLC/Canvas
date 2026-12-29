import { install } from "../install/install";
import { type Command, openProject } from "./options";

export const add: Command = {
	usage: "add <items...>",
	summary: "Install items with everything they depend on",
	options: ["force", "dry-run", "registry"],
	async run(root, names, options) {
		if (names.length === 0)
			throw new Error("Name at least one item, as in canvas add button.");
		await install(openProject(root, options), names, options, true);
	},
};
