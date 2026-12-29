import { expect, test } from "bun:test";
import { buildReference, describeParts } from "../../scripts/reference/build";
import { docs } from "../../src/lib/react/content";

test("props come from the types and keep their source defaults", async () => {
	const reference = await buildReference();
	const button = reference
		.find(({ name }) => name === "button")
		?.parts.find(({ name }) => name === "Button");
	expect(button?.props.find(({ name }) => name === "size")).toEqual({
		name: "size",
		type: '"lg" | "md" | "sm"',
		default: '"md"',
		required: false,
		description: "Height and text size.",
	});
	expect(button?.native).toContain("<button>");
	expect(reference.every(({ parts }) => parts.length > 0)).toBe(true);
}, 60_000);

test("a component without docs data fails the build", async () => {
	const { button: _, ...rest } = docs;
	const error = await buildReference(rest).catch((thrown: Error) => thrown);
	expect(String(error)).toContain("button has no docs data");
}, 60_000);

test("undescribed and unknown props are reported", () => {
	const problems: string[] = [];
	describeParts(
		"demo",
		[
			{
				name: "Demo",
				props: [{ name: "tone", type: "string", required: false }],
			},
		],
		{ Demo: { ghost: "Not real." }, Gone: {} },
		problems,
	);
	expect(problems).toEqual([
		'demo: "Gone" is not an exported component',
		'demo: Demo has no prop "ghost"',
		'demo: Demo prop "tone" has no description',
	]);
});
