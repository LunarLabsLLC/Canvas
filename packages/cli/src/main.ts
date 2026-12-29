#!/usr/bin/env node
import { parseArgs } from "node:util";
import manifest from "../package.json";
import { add } from "./commands/add";
import { diff } from "./commands/diff";
import { doctor } from "./commands/doctor";
import { init } from "./commands/init";
import { list, search } from "./commands/list";
import type { Command, Options } from "./commands/options";
import { update } from "./commands/update";
import { bold, print, visible } from "./terminal";

const commands: Record<string, Command> = {
	init,
	add,
	list,
	search,
	diff,
	update,
	doctor,
};

const flags: Record<
	keyof Options,
	{ type: "boolean" | "string"; short?: string; help: string }
> = {
	yes: { type: "boolean", short: "y", help: "Write without asking" },
	force: { type: "boolean", help: "Replace files you changed" },
	"dry-run": { type: "boolean", help: "Show the plan and write nothing" },
	registry: { type: "string", help: "Local path, file: URL or https: URL" },
	type: { type: "string", help: "Only this type, such as ui or css" },
	category: { type: "string", help: "Only this category, such as forms" },
};

const flagHelp = (names: (keyof Options)[]) => {
	for (const name of names)
		print(`  ${`--${name}`.padEnd(14)}${flags[name].help}`);
};

function help() {
	print(
		`${bold("canvas")} adds Canvas components to your project as source.\n`,
	);
	for (const { usage, summary } of Object.values(commands))
		print(`  ${usage.padEnd(22)}${summary}`);
	print("\nOptions of a command: canvas <command> --help");
}

async function main([name, ...rest]: string[]) {
	if (name === undefined || name === "--help" || name === "-h") return help();
	if (name === "--version" || name === "-v") return print(manifest.version);
	const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
	if (!command)
		throw new Error(`Unknown command ${name}. Run canvas --help for a list.`);
	const { values, positionals } = parseArgs({
		args: rest,
		allowPositionals: true,
		options: {
			help: { type: "boolean", short: "h" },
			...Object.fromEntries(
				command.options.map((option) => {
					const { type, short } = flags[option];
					return [option, short ? { type, short } : { type }];
				}),
			),
		},
	});
	if (values.help) {
		print(`canvas ${command.usage}\n${command.summary}\n`);
		return flagHelp(command.options);
	}
	await command.run(process.cwd(), positionals, values as Options);
}

try {
	await main(process.argv.slice(2));
} catch (error) {
	console.error(visible((error as Error).message));
	process.exitCode = 1;
}
