import { expect, test } from "bun:test";
import { readWorkspace, violations } from "../../scripts/architecture";
import { rules } from "../../src/lib/contributing/architecture";

const workspace = await readWorkspace();

test("every package keeps to the dependency rules", () => {
	expect(Object.keys(workspace.manifests).sort()).toEqual(
		Object.keys(rules).sort(),
	);
	expect(violations(workspace)).toEqual([]);
});

test("no rule lets two packages depend on each other", () => {
	const reach = (name: string, seen: string[] = []): string[] => {
		expect(seen, seen.join(" > ")).not.toContain(name);
		const { runtime = [], build = [] } = rules[name] ?? {};
		return [...runtime, ...build].flatMap((next) =>
			reach(next, [...seen, name]),
		);
	};
	for (const name of Object.keys(rules)) reach(name);
});

test("a violating import or manifest entry is reported", () => {
	const { manifests } = workspace;
	expect(
		violations({
			manifests: {
				...manifests,
				tokens: {
					name: "@lunarlabs/canvas-tokens",
					dependencies: { "@lunarlabs/canvas-ui": "workspace:*" },
				},
			},
			sources: {
				"packages/icons/src/a.ts":
					'import { space } from "@lunarlabs/canvas-tokens";',
				"packages/ui/src/b.ts": 'import css from "../../css/src/base.css";',
				"packages/themes/tests/c.ts": 'await import("../../../apps/x");',
			},
		}),
	).toHaveLength(4);
});
