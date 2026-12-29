import { expect, test } from "bun:test";
import { YAML } from "bun";
import config from "../../../playwright.config";

interface Job {
	projects: string;
	shard: string;
}

interface Workflow {
	jobs: {
		browser: {
			strategy: {
				matrix: { projects: string[]; shard: string[]; include: Job[] };
			};
		};
	};
}

const workflow = YAML.parse(
	await Bun.file(
		new URL("../../../../../.github/workflows/ci.yml", import.meta.url),
	).text(),
) as Workflow;

test("CI runs every shard of every browser project once", () => {
	const { projects, shard, include } = workflow.jobs.browser.strategy.matrix;
	const shards = Map.groupBy(
		[
			...projects.flatMap((names) =>
				shard.map((part) => ({ projects: names, shard: part })),
			),
			...include,
		],
		(job) => job.projects,
	);
	for (const [names, jobs] of shards)
		expect(jobs.map((job) => job.shard).sort(), names).toEqual(
			jobs.map((_, index) => `${index + 1}/${jobs.length}`).sort(),
		);
	expect(shards.get("icons")).toHaveLength(1);
	expect(
		[...shards.keys()].flatMap((names) => names.split(" ")).sort(),
	).toEqual(config.projects?.map(({ name }) => name ?? "").sort() ?? []);
});
