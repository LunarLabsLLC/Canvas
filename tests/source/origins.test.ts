import { expect, test } from "bun:test";
import { extname, join } from "node:path";
import { $ } from "bun";
import origins from "../../origins.json";

const root = join(import.meta.dir, "../..");
const local = "http://localhost";
const references = new Set([
	"biomejs.dev",
	"bun.sh",
	"docs.renovatebot.com",
	"example.com",
	"github.com",
	"json-schema.org",
	"lefthook.dev",
	"localhost",
	"semver.org",
	"shiki.style",
	"token.actions.githubusercontent.com",
	"ui.shadcn.com",
	"www.conventionalcommits.org",
	"www.npmjs.com",
	"www.w3.org",
]);
const binary = new Set([".png", ".webp", ".woff2", ".ico"]);

function originsIn(source: string) {
	return [...source.matchAll(/https?:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)*)/gi)]
		.map(([, host = ""]) => host.toLowerCase())
		.filter((host) => !references.has(host) && !host.endsWith(".test"));
}

test("public addresses are named in origins.json only", async () => {
	const files = (await $`git ls-files -co --exclude-standard`.cwd(root).text())
		.trim()
		.split("\n")
		.filter(
			(path) =>
				!["origins.json", "bun.lock"].includes(path) &&
				!binary.has(extname(path)),
		);
	expect(files.length).toBeGreaterThan(500);
	const found: string[] = [];
	for (const path of files) {
		const file = Bun.file(join(root, path));
		if (!(await file.exists())) continue;
		for (const host of originsIn(await file.text()))
			found.push(`${path} names ${host}`);
	}
	expect(found).toEqual([]);
});

test("a hard-coded origin is reported", () => {
	const scheme = "https:";
	expect(
		originsIn(
			`a ${scheme}//cdn.canvas.dev/x b ${scheme}//github.com/x c ${scheme}//UNPKG.com`,
		),
	).toEqual(["cdn.canvas.dev", "unpkg.com"]);
});

test("the site, registry and schema go public together, over HTTPS", () => {
	expect(Object.keys(origins).sort()).toEqual([
		"cdn",
		"registry",
		"schema",
		"site",
	]);
	for (const address of Object.values(origins)) {
		expect(address).not.toEndWith("/");
		expect(new URL(address).search + new URL(address).hash).toBe("");
	}
	const addresses = [origins.site, origins.registry, origins.schema];
	const isLocal = addresses.filter((address) => address.startsWith(local));
	if (isLocal.length !== addresses.length) {
		expect(isLocal).toEqual([]);
		for (const address of addresses) expect(address).toStartWith("https://");
	}
});
