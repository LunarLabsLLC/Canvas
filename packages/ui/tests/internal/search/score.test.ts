import { expect, test } from "bun:test";
import { score } from "../../../src/internal/search/score";

const order = (query: string, ...labels: string[]) =>
	labels
		.map((label) => ({ label, points: score(query, label) }))
		.filter(({ points }) => points > 0)
		.sort((first, second) => second.points - first.points)
		.map(({ label }) => label);

test("ranks a full start over a word start, initials, a part and loose letters", () => {
	expect(
		order(
			"de",
			"Hide panel",
			"Download everything",
			"Rename or delete",
			"Deploy",
		),
	).toEqual([
		"Deploy",
		"Rename or delete",
		"Download everything",
		"Hide panel",
	]);
	expect(order("dply", "Deploy", "Domains")).toEqual(["Deploy"]);
});

test("needs every word and ignores order, case and accents", () => {
	expect(score("prod deploy", "Deploy to production")).toBeGreaterThan(0);
	expect(score("deploy staging", "Deploy to production")).toBe(0);
	expect(score("SAO", "São Paulo")).toBeGreaterThan(0);
	expect(score("web", "lagoon-web")).toBeGreaterThan(
		score("goo", "lagoon-web"),
	);
});

test("keywords match, but below the label", () => {
	const keyword = score("env", "Variables", ["env"]);
	expect(keyword).toBeGreaterThan(0);
	expect(score("env", "Environment")).toBeGreaterThan(keyword);
});

test("letters scattered over a long label do not match", () => {
	expect(score("dts", "Delete the project settings")).toBe(0);
});
