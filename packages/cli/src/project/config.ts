import { join } from "node:path";
import Ajv, { type ErrorObject } from "ajv";
import type { Framework } from "../../../registry/src/item";
import schema from "../../schema/canvas.json";
import { readJson } from "./json";

export type PackageManager = "bun" | "pnpm" | "yarn" | "npm";

export interface Config {
	$schema?: string;
	version: 1;
	registry?: string;
	framework: Framework;
	typescript: boolean;
	tailwind: 3 | 4 | null;
	packageManager: PackageManager;
	stylesheet: string | null;
	directories: { components: string; lib: string };
	aliases: { components: string; lib: string } | null;
}

export interface Project {
	root: string;
	config: Config;
}

export const configFile = "canvas.json";

const valid = new Ajv({ allErrors: true, allowUnionTypes: true }).compile(
	schema,
);

const list = (values: unknown[]) =>
	values.map((value) => JSON.stringify(value)).join(", ");

function describe({ instancePath, keyword, params, message }: ErrorObject) {
	const key = instancePath.slice(1).replaceAll("/", ".");
	const child = (name: string) => [key, name].filter(Boolean).join(".");
	switch (keyword) {
		case "enum":
			return `${key} must be one of ${list(params.allowedValues)}`;
		case "const":
			return `${key} must be ${list([params.allowedValue])}`;
		case "required":
			return `${child(params.missingProperty)} is missing`;
		case "additionalProperties":
			return `${child(params.additionalProperty)} is not a known setting`;
		default:
			return `${key || "the file"} ${message}`;
	}
}

export function loadProject(root: string): Project {
	const config = readJson<Config>(join(root, configFile));
	if (config === undefined)
		throw new Error(`No ${configFile} in ${root}. Run canvas init first.`);
	if (!valid(config))
		throw new Error(
			(valid.errors ?? [])
				.map((error) => `${configFile}: ${describe(error)}`)
				.join("\n"),
		);
	return { root, config };
}
