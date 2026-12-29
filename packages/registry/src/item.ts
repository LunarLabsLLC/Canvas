export type ItemType =
	"ui" | "css" | "icon" | "motion" | "theme" | "block" | "hook" | "lib";

export type Framework = "next" | "astro" | "vite-react" | "html";

export interface RegistryFile {
	path: string;
	type:
		| "registry:ui"
		| "registry:lib"
		| "registry:hook"
		| "registry:block"
		| "registry:file";
	target: string;
	content: string;
}

export interface RegistryItem {
	name: string;
	type:
		| "registry:ui"
		| "registry:lib"
		| "registry:hook"
		| "registry:block"
		| "registry:item";
	title: string;
	description: string;
	docs?: string;
	categories: string[];
	dependencies: string[];
	registryDependencies: string[];
	files: RegistryFile[];
	meta: {
		type: ItemType;
		version: string;
		frameworks: Framework[];
		accessibility: string[];
		css: { items: string[]; tokens: string[] };
		peerDependencies: Record<string, string>;
	};
}

export interface RegistryIndex {
	name: string;
	homepage: string;
	items: (Omit<RegistryItem, "files"> & {
		files: Omit<RegistryFile, "content">[];
	})[];
}

export const namespace = "@canvas/";
export const anyFramework: Framework[] = [
	"next",
	"astro",
	"vite-react",
	"html",
];
export const reactFrameworks: Framework[] = ["next", "astro", "vite-react"];
