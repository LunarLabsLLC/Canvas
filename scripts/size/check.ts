import { join } from "node:path";
import { problems, propose } from "./budget";
import { measure } from "./measure";

const root = join(import.meta.dir, "../..");
const file = Bun.file(join(import.meta.dir, "budgets.json"));
const sizes = await measure(root);
if (process.argv.includes("--update"))
	await Bun.write(file, `${JSON.stringify(propose(sizes), null, "\t")}\n`);
const budgets = await file.json();

console.table(
	sizes.map(({ package: name, entry, gzip }) => ({
		package: name,
		entry,
		KiB: (gzip / 1024).toFixed(2),
		budget: budgets[name]?.[entry],
	})),
);
await Bun.write(
	join(root, "apps/website/src/generated/sizes.json"),
	JSON.stringify(
		sizes.map((size) => ({
			...size,
			budget: budgets[size.package]?.[size.entry],
		})),
	),
);
const found = problems(sizes, budgets);
if (found.length) {
	console.error(
		`${found.join("\n")}\nMake it smaller, or run bun run size --update and explain the growth in the pull request.`,
	);
	process.exit(1);
}
