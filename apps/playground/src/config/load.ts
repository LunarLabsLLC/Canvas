import { type Tool, tools } from "./catalog";
import { decode } from "./share";

const workspaces: Partial<Record<Tool, () => Promise<unknown>>> = {
	Motion: () => import("./motion"),
	Icons: () => import("./icons"),
};

export async function load(tool: Tool) {
	await workspaces[tool]?.();
}

export async function open(encoded: string) {
	try {
		await Promise.all(tools.filter((tool) => encoded.includes(tool)).map(load));
	} catch {
		throw new Error("Could not load this Studio link");
	}
	return decode(encoded);
}
