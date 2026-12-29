import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { $, Glob } from "bun";

interface Manifest {
	name: string;
	version: string;
	private?: boolean;
	dependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
}

const root = join(import.meta.dir, "../..");
const output = join(root, "dist");
const [version = ""] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+(-(alpha|beta|rc)\.\d+)?$/.test(version))
	throw new Error(
		"Usage: bun scripts/release/pack.ts <version>, such as 1.4.0 or 1.5.0-beta.2",
	);

const packages: { folder: string; manifest: Manifest }[] = [];
for (const path of new Glob("packages/*/package.json").scanSync(root)) {
	const manifest: Manifest = await Bun.file(join(root, path)).json();
	if (manifest.private) continue;
	packages.push({ folder: join(root, path, ".."), manifest });
	await Bun.write(
		join(root, path),
		`${JSON.stringify({ ...manifest, version }, null, "\t")}\n`,
	);
}

await $`bun run --filter ${"./packages/*"} build`.cwd(root);
await rm(output, { recursive: true, force: true });
await mkdir(output);

for (const { folder, manifest } of packages) {
	await $`bun pm pack --quiet --destination ${output}`.cwd(folder).quiet();
	const tarball = `${manifest.name.slice(1).replace("/", "-")}-${version}.tgz`;
	const packed: Manifest =
		await $`tar -xOf ${join(output, tarball)} package/package.json`.json();
	const canvas = Object.entries({
		...packed.dependencies,
		...packed.peerDependencies,
	}).filter(([name]) => packages.some((other) => other.manifest.name === name));
	const wrong = [[packed.name, packed.version], ...canvas].filter(
		([, found]) => found !== version,
	);
	if (wrong.length > 0)
		throw new Error(`${tarball} has the wrong version for ${wrong.join(" ")}`);
	console.log(tarball);
}
