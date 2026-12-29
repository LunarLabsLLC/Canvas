import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { Glob, YAML } from "bun";

type Step = { uses?: string; run?: string; env?: Record<string, string> };
type Job = {
	permissions?: Record<string, string>;
	steps: Step[];
};

const root = join(import.meta.dir, "../..");
const workflows = await Promise.all(
	[...new Glob(".github/workflows/*.yml").scanSync({ cwd: root, dot: true })]
		.sort()
		.map(async (path) => {
			const text = await Bun.file(join(root, path)).text();
			const { permissions, jobs } = YAML.parse(text) as {
				permissions?: Record<string, string>;
				jobs: Record<string, Job>;
			};
			return { path, text, permissions, jobs };
		}),
);

test("finds the workflows", () => {
	expect(workflows.map(({ path }) => path)).toEqual([
		".github/workflows/ci.yml",
		".github/workflows/release.yml",
	]);
});

describe.each(workflows)("$path", ({ text, permissions, jobs }) => {
	const steps = Object.values(jobs).flatMap((job) => job.steps);
	const scripts = steps.flatMap(({ run }) => run ?? []);

	test("pins every action to a commit and names its version", () => {
		const uses = text.split("\n").filter((line) => /\buses:/.test(line));
		expect(uses).toHaveLength(steps.filter((step) => step.uses).length);
		for (const line of uses)
			expect(line).toMatch(/uses: [\w./-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/);
	});

	test("passes values to scripts through the environment", () => {
		for (const script of scripts)
			expect(script).not.toMatch(/\$\{\{(?!\s*matrix\.)/);
	});

	test("grants write access only to single jobs", () => {
		expect(Object.values(permissions ?? {})).not.toContain("write");
		expect(permissions).toBeDefined();
		expect(text).not.toMatch(/pull_request_target|workflow_run|write-all/);
	});

	test("installs from the lockfile and never runs install scripts", () => {
		const installs = scripts.join("\n").match(/bun install.*/g) ?? [];
		expect(installs.length).toBeGreaterThan(0);
		for (const install of installs) {
			expect(install).toContain("--frozen-lockfile");
			expect(install).toContain("--ignore-scripts");
		}
	});

	test("keeps repository code out of jobs that can get an identity token", () => {
		for (const { permissions, steps } of Object.values(jobs))
			if (permissions?.["id-token"])
				expect(
					steps.map(({ uses, run }) => `${uses} ${run}`).join(),
				).not.toMatch(/actions\/checkout|bun install|npx/);
	});
});

test("a job that can write runs only locked tools", () => {
	const writers = workflows
		.flatMap(({ jobs }) => Object.values(jobs))
		.filter(({ permissions }) => permissions?.contents === "write");
	expect(writers).toHaveLength(2);
	for (const { steps } of writers)
		expect(steps.map(({ run }) => run).join("\n")).not.toMatch(
			/npx|bunx|npm (i|install|exec)\b/,
		);
});
