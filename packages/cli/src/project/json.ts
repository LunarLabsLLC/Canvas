import { existsSync, readFileSync, writeFileSync } from "node:fs";

const comments = /("(?:\\.|[^"\\])*")|\/\/.*|\/\*[\s\S]*?\*\//g;
const trailingCommas = /("(?:\\.|[^"\\])*")|,(\s*[}\]])/g;

export function readJson<Value>(path: string): Value | undefined {
	if (!existsSync(path)) return undefined;
	const text = readFileSync(path, "utf8")
		.replace(comments, "$1")
		.replace(trailingCommas, "$1$2");
	try {
		return JSON.parse(text);
	} catch (error) {
		throw new Error(`${path} is not valid JSON: ${(error as Error).message}`);
	}
}

export const writeJson = (path: string, value: unknown) =>
	writeFileSync(path, `${JSON.stringify(value, null, "\t")}\n`);
