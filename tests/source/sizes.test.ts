import { expect, test } from "bun:test";
import { join } from "node:path";
import { Glob } from "bun";
import { problems, propose } from "../../scripts/size/budget";
import budgets from "../../scripts/size/budgets.json" with { type: "json" };

const root = join(import.meta.dir, "../..");
const button = { package: "ui", entry: "button", gzip: 1000 };

test("every package entry has a size budget", async () => {
	const entries = await Promise.all(
		[...new Glob("packages/*/package.json").scanSync(root)].map(
			async (path) => {
				const { name, exports, bin } = await Bun.file(join(root, path)).json();
				const keys = Object.keys(exports)
					.filter((key) => key !== "./package.json")
					.map((key) => name + key.slice(1));
				return [name, ["npm package", ...Object.keys(bin ?? {}), ...keys]];
			},
		),
	);
	expect(
		Object.fromEntries(
			Object.entries(budgets).map(([name, limits]) => [
				name,
				Object.keys(limits).sort(),
			]),
		),
	).toEqual(
		Object.fromEntries(entries.map(([name, keys]) => [name, keys.sort()])),
	);
});

test("growth past a budget, a missing budget and a stale one fail", () => {
	const limits = propose([button]);
	expect(problems([button], limits)).toEqual([]);
	expect(problems([{ ...button, gzip: 1400 }], limits)).toEqual([
		"ui: button is 1.37 KiB, over its budget of 1.25 KiB",
	]);
	expect(problems([button, { ...button, entry: "input" }], limits)).toEqual([
		"ui: input has no size budget",
	]);
	expect(problems([], limits)).toEqual([
		"ui: button has a budget but no longer exists",
	]);
});
