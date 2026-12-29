import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import type { PackageManager } from "./config";
import { readJson } from "./json";

interface Manifest {
	packageManager?: string;
	dependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
}

const lockfiles: [file: string, manager: PackageManager][] = [
	["bun.lock", "bun"],
	["bun.lockb", "bun"],
	["pnpm-lock.yaml", "pnpm"],
	["yarn.lock", "yarn"],
	["package-lock.json", "npm"],
];

const managers = [...new Set(lockfiles.map(([, manager]) => manager))];

export const readManifest = (root: string) =>
	readJson<Manifest>(join(root, "package.json"));

export function packageRange(root: string, name: string) {
	const { dependencies, devDependencies } = readManifest(root) ?? {};
	return dependencies?.[name] ?? devDependencies?.[name];
}

export const packageVersion = (root: string, name: string) =>
	readJson<{ version: string }>(
		join(root, "node_modules", name, "package.json"),
	)?.version ?? packageRange(root, name)?.replace(/^[\^~>=]+/, "");

export function detectPackageManager(root: string): PackageManager {
	for (let folder = root; ; folder = dirname(folder)) {
		const match = lockfiles.find(([file]) => existsSync(join(folder, file)));
		if (match) return match[1];
		const named = readManifest(folder)?.packageManager?.split("@")[0];
		const manager = managers.find((name) => name === named);
		if (manager) return manager;
		if (existsSync(join(folder, ".git")) || dirname(folder) === folder)
			return "npm";
	}
}
