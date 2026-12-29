import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { $, Glob } from "bun";
import ui from "../packages/ui/package.json";

interface Manifest {
	name: string;
	version: string;
	private?: boolean;
	bin?: Record<string, string>;
	exports?: Record<string, string | { default: string }>;
}

const root = join(import.meta.dir, "..");
const work = await mkdtemp(join(tmpdir(), "canvas-packages-"));
afterAll(() => rm(work, { recursive: true }));

const packages: { folder: string; manifest: Manifest }[] = [];
for (const path of new Glob("packages/*/package.json").scanSync(root)) {
	const manifest: Manifest = await Bun.file(join(root, path)).json();
	if (!manifest.private)
		packages.push({ folder: join(root, path, ".."), manifest });
}

const tarballs: Record<string, string> = {};
beforeAll(async () => {
	for (const { folder, manifest } of packages) {
		const file = await $`bun pm pack --quiet --destination ${work}`
			.cwd(folder)
			.text();
		tarballs[manifest.name] =
			`file:${join(work, file.trim().split("/").pop() ?? "")}`;
	}
}, 60_000);

interface Entry {
	specifier: string;
	type: string;
}

function entriesIn(consumer: string): Entry[] {
	return packages.flatMap(({ manifest: { name, exports = {} } }) =>
		Object.entries(exports).flatMap(([subpath, entry]) => {
			const target = typeof entry === "string" ? entry : entry.default;
			const specifier = name + subpath.slice(1);
			const type = extname(target);
			if (!target.includes("*")) return [{ specifier, type }];
			const [before = "", after = ""] = target.slice(2).split("*");
			const files = [
				...new Glob(`${before}**/*${after}`).scanSync(
					join(consumer, "node_modules", name),
				),
			];
			expect(files, `${specifier} matches no packed file`).not.toBeEmpty();
			return files.map((file) => ({
				specifier: specifier.replace(
					"*",
					file.slice(before.length, -after.length),
				),
				type,
			}));
		}),
	);
}

const importAll = `import { readFileSync } from "node:fs";
for (const { specifier, type } of JSON.parse(readFileSync("entries.json", "utf8"))) {
	readFileSync(new URL(import.meta.resolve(specifier)));
	if (type === ".js") await import(specifier);
	if (type === ".json") await import(specifier, { with: { type: "json" } });
}
`;

const importTypes = (entries: Entry[]) =>
	entries
		.map(({ specifier, type }, index) => {
			if (type === ".js") return `export * as m${index} from "${specifier}";`;
			if (type === ".json")
				return `export { default as m${index} } from "${specifier}" with { type: "json" };`;
			return "";
		})
		.join("\n");

describe.each([
	{
		runtime: "node",
		install: ["npm", "install", "--ignore-scripts", "--no-audit", "--no-fund"],
		resolution: { module: "NodeNext", moduleResolution: "NodeNext" },
	},
	{
		runtime: "bun",
		install: ["bun", "install", "--ignore-scripts"],
		resolution: { module: "ESNext", moduleResolution: "Bundler" },
	},
])("packed packages in a clean $runtime project", (consumer) => {
	const { runtime, install, resolution } = consumer;
	const folder = join(work, runtime);
	const write = (name: string, content: unknown) =>
		Bun.write(
			join(folder, name),
			typeof content === "string" ? content : JSON.stringify(content),
		);
	let entries: Entry[] = [];

	beforeAll(async () => {
		const { react, "react-dom": dom } = ui.devDependencies;
		await write("package.json", {
			name: "consumer",
			private: true,
			type: "module",
			dependencies: { ...tarballs, react, "react-dom": dom },
			devDependencies: {
				"@types/react": ui.devDependencies["@types/react"],
				"@types/react-dom": ui.devDependencies["@types/react-dom"],
			},
			overrides: tarballs,
		});
		await $`${install}`.cwd(folder).quiet();
		entries = entriesIn(folder);
	}, 120_000);

	test("every export resolves and loads", async () => {
		await write("entries.json", entries);
		await write("import.mjs", importAll);
		await $`${runtime} import.mjs`.cwd(folder);
	}, 60_000);

	test("every export has types", async () => {
		await write("types.ts", importTypes(entries));
		await write("tsconfig.json", {
			compilerOptions: {
				...resolution,
				target: "ES2024",
				lib: ["ES2024", "DOM", "DOM.Iterable"],
				strict: true,
				noEmit: true,
				resolveJsonModule: true,
				types: [],
			},
			files: ["types.ts"],
		});
		await $`node_modules/.bin/tsc -p ${folder}`.cwd(root);
	}, 60_000);

	test("every command runs", async () => {
		for (const { manifest } of packages)
			for (const command of Object.keys(manifest.bin ?? {}))
				expect(
					await $`${runtime} node_modules/.bin/${command} --version`
						.cwd(folder)
						.text(),
				).toBe(`${manifest.version}\n`);
	});
});
