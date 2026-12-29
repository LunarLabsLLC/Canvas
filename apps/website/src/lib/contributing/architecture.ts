export interface Rule {
	runtime: string[];
	build: string[];
}

export const rules: Record<string, Rule> = {
	tokens: { runtime: [], build: [] },
	icons: { runtime: [], build: [] },
	themes: { runtime: ["tokens"], build: [] },
	css: { runtime: [], build: ["tokens", "themes"] },
	motion: { runtime: [], build: ["tokens"] },
	ui: { runtime: ["tokens"], build: ["css"] },
	blocks: {
		runtime: ["ui", "css"],
		build: ["icons", "motion", "tokens", "themes"],
	},
	registry: {
		runtime: [],
		build: ["tokens", "themes", "css", "icons", "ui", "motion", "blocks"],
	},
	playground: {
		runtime: ["css", "icons", "motion", "themes", "tokens", "ui"],
		build: ["website"],
	},
	cli: { runtime: [], build: ["registry", "css"] },
	mcp: {
		runtime: [],
		build: ["registry", "icons", "themes", "cli", "website"],
	},
};

export const shipsModules = ["tokens", "icons", "themes", "ui"];

export const short = (name: string) =>
	name === "@lunarlabs/canvas"
		? "cli"
		: name.replace(/^@lunarlabs\/canvas-/, "");
