import { afterAll, expect, test } from "bun:test";
import { mkdtemp, readdir, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { clients } from "../../../apps/website/src/lib/ai";
import manifest from "../package.json";
import { build } from "../scripts/build";
import { data, textsOf } from "./support";

const folder = await realpath(await mkdtemp(join(tmpdir(), "canvas-mcp-")));
afterAll(() => rm(folder, { recursive: true }));
const dist = join(folder, "dist");
await build(dist, data);
const entry = join(dist, "canvas-mcp.js");
const files = async () => (await readdir(folder, { recursive: true })).sort();

test.each(["legacy", "auto"] as const)(
	"the built server answers a %s client under Node with read access to its own files only",
	async (mode) => {
		const before = await files();
		const client = new Client(
			{ name: "test", version: "1.0.0" },
			{ versionNegotiation: { mode } },
		);
		await client.connect(
			new StdioClientTransport({
				command: "node",
				args: ["--permission", `--allow-fs-read=${dist}/*`, entry],
				cwd: folder,
			}),
		);
		expect(client.getServerVersion()).toMatchObject({
			name: "canvas",
			version: manifest.version,
		});
		const { tools } = await client.listTools();
		expect(tools).toHaveLength(5);
		for (const [name, input, expected] of [
			["search", { query: "dialog" }, "dialog (ui)"],
			["get_item", { name: "button" }, "# Button for React"],
			[
				"get_install_command",
				{ names: ["button"] },
				"@lunarlabs/canvas add button",
			],
			["get_icon", { name: "check" }, "<svg"],
			["generate_theme", { accent: "#1f4fd8" }, "--cv-color-primary-600"],
		] as const) {
			const result = await client.callTool({ name, arguments: input });
			expect(textsOf(result).join("\n"), name).toContain(expected);
		}
		await client.close();
		expect(await files()).toEqual(before);
	},
);

test.each(clients)(
	"the $name setup in the docs starts the server",
	async ({ code, lang }) => {
		const [command = "", ...args] =
			lang === "json"
				? (code.match(/(?<=")(npx|-y|@lunarlabs\/[\w-]+)(?=")/g) ?? [])
				: code.slice(code.indexOf("npx ")).split(" ");
		expect([command, ...args]).toEqual(["npx", "-y", manifest.name]);
		expect(Object.keys(manifest.bin)).toEqual(["canvas-mcp"]);
		const client = new Client({ name: "test", version: "1.0.0" });
		await client.connect(
			new StdioClientTransport({
				command: "node",
				args: [entry],
				cwd: folder,
			}),
		);
		expect((await client.listTools()).tools).toHaveLength(5);
		await client.close();
	},
);

test("the bundle has no network, process or package imports", async () => {
	const source = await Bun.file(entry).text();
	const imports = new Bun.Transpiler({ loader: "js" })
		.scanImports(source.replace(/^#!.*/, ""))
		.filter(({ kind }) => kind !== "require-call")
		.map(({ path }) => path);
	expect(imports.sort()).toEqual(["node:fs/promises", "node:process"]);
	expect(manifest).not.toHaveProperty("dependencies");
});
