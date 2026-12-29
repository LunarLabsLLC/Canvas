import { rm } from "node:fs/promises";
import { extname, join } from "node:path";
import { version } from "../../packages/css/package.json";
import { cacheControl, contentTypes, uploadCommands } from "./commands";
import { problemsIn, readLayout } from "./layout";

const files = await readLayout();
const problems = problemsIn(files);
if (problems.length > 0) {
	console.error(problems.join("\n"));
	process.exit(1);
}

const stage = join(import.meta.dir, "../../cdn");
await rm(stage, { recursive: true, force: true });
for (const [path, content] of files)
	await Bun.write(join(stage, version, path), content);

for (const [extension, type] of Object.entries(contentTypes)) {
	const matching = [...files].filter(([path]) => extname(path) === extension);
	const size = matching.reduce(
		(sum, [, content]) => sum + Buffer.byteLength(content),
		0,
	);
	console.log(
		`${String(matching.length).padStart(5)} files ${String(Math.ceil(size / 1000)).padStart(6)} kB  ${type}`,
	);
}
console.log(`Cache-Control: ${cacheControl}`);
console.log(`\nWritten to cdn/${version}. Nothing was uploaded. To upload:\n`);
console.log(uploadCommands(version));
