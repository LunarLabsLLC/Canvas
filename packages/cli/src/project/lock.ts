import { createHash } from "node:crypto";
import { join } from "node:path";
import { readJson, writeJson } from "./json";

export interface Lock {
	version: 1;
	items: Record<string, { version: string; files: Record<string, string> }>;
}

export const lockFile = "canvas.lock.json";

export const readLock = (root: string): Lock =>
	readJson<Lock>(join(root, lockFile)) ?? { version: 1, items: {} };

export const writeLock = (root: string, { version, items }: Lock) =>
	writeJson(join(root, lockFile), {
		version,
		items: Object.fromEntries(
			Object.entries(items).sort(([a], [b]) => (a < b ? -1 : 1)),
		),
	});

export const unixLines = (text: string) => text.replaceAll("\r\n", "\n");

export const hash = (text: string) =>
	createHash("sha256").update(unixLines(text)).digest("hex");
