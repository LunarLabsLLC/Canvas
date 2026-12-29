import { existsSync } from "node:fs";
import { join } from "node:path";
import origins from "../../../../origins.json";
import { entryPath } from "../files/stylesheet";
import { applyPlan } from "../install/apply";
import { planInstall, reportPlan } from "../install/plan";
import { type Config, configFile } from "../project/config";
import { detectConfig, frameworkNames } from "../project/detect";
import { writeJson } from "../project/json";
import { projectPath } from "../project/path";
import { bold, confirm, interactive, print } from "../terminal";
import type { Command } from "./options";

function describe(config: Config) {
	const { framework, typescript, tailwind, packageManager, aliases } = config;
	const rows: [name: string, value: string][] = [
		["Framework", frameworkNames[framework]],
		["Directory", config.directories.components],
	];
	if (framework !== "html")
		rows.push(
			["Language", typescript ? "TypeScript" : "JavaScript"],
			["Tailwind CSS", tailwind ? `version ${tailwind}` : "not used"],
			["Packages", packageManager],
			["Imports", aliases ? aliases.components : "relative"],
		);
	for (const [name, value] of rows) print(`${name.padEnd(14)}${value}`);
}

const nextSteps = (config: Config) => {
	if (config.stylesheet) return "";
	const entry = entryPath(config);
	return config.framework === "html"
		? `Add this to the head of each page:\n  <link rel="stylesheet" href="${entry}">`
		: `No global stylesheet was found. Import ${entry} in your root layout or entry file.`;
};

export const init: Command = {
	usage: "init",
	summary: "Set up canvas.json and the base styles",
	options: ["yes", "dry-run", "registry"],
	async run(root, _names, options) {
		if (existsSync(projectPath(root, configFile)))
			throw new Error(
				`${configFile} already exists. Run canvas doctor to check it.`,
			);
		const config: Config = {
			$schema: `${origins.schema}/canvas.json`,
			...detectConfig(root),
			...(options.registry && { registry: options.registry }),
		};
		const project = { root, config };
		const plan = await planInstall(project, ["css/base"], { restore: true });
		describe(config);
		print();
		print(`${bold("Save these settings in")}\n  ${configFile}`);
		reportPlan(project, plan);
		if (options["dry-run"]) return print("Dry run. Nothing was written.");
		if (!options.yes) {
			if (!interactive())
				throw new Error("Pass --yes to write these files without a prompt.");
			if (!(await confirm("Write these files?")))
				return print("Nothing was written.");
		}
		await applyPlan(project, plan);
		writeJson(join(root, configFile), config);
		print("Canvas is ready. Add an item with canvas add button.");
		const steps = nextSteps(config);
		if (steps) print(steps);
	},
};
