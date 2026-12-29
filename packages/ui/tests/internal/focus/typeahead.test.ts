import { afterEach, expect, spyOn, test } from "bun:test";
import { createTypeahead } from "../../../src/internal/focus/typeahead";

const labels = ["Ämne", "Banana", "Berlin", "Blue berry", "", "Cherry"];
let now = 0;
const clock = spyOn(performance, "now").mockImplementation(() => now);
afterEach(() => {
	now += 10_000;
});

const type = (text: string, from = -1) => {
	const typeahead = createTypeahead();
	let current = from;
	for (const key of text)
		current = typeahead.find(key, labels, current) ?? current;
	return labels[current];
};

test("letters typed together match the start of a label", () => {
	expect(type("be")).toBe("Berlin");
	expect(type("bl")).toBe("Blue berry");
	expect(type("blue b")).toBe("Blue berry");
	expect(type("ch", 1)).toBe("Cherry");
});

test("one letter pressed again cycles its matches", () => {
	expect(type("b")).toBe("Banana");
	expect(type("bb")).toBe("Berlin");
	expect(type("bbb")).toBe("Blue berry");
	expect(type("bbbb")).toBe("Banana");
});

test("case and accents do not matter, and a miss finds nothing", () => {
	expect(type("BE")).toBe("Berlin");
	expect(type("am")).toBe("Ämne");
	expect(createTypeahead().find("x", labels, 0)).toBeUndefined();
});

test("a pause starts a new search", () => {
	const typeahead = createTypeahead();
	expect(typeahead.find("b", labels, -1)).toBe(1);
	now += 600;
	expect(typeahead.find("c", labels, 1)).toBe(5);
});

test("Space joins a search only when a label goes on with it", () => {
	const typeahead = createTypeahead();
	const space = { key: " ", altKey: false, ctrlKey: false, metaKey: false };
	expect(typeahead.accepts(space, labels)).toBe(false);
	typeahead.find("b", labels, -1);
	expect(typeahead.accepts(space, labels)).toBe(false);
	for (const key of "lue") typeahead.find(key, labels, 1);
	expect(typeahead.accepts(space, labels)).toBe(true);
	now += 600;
	expect(typeahead.accepts(space, labels)).toBe(false);
	const other = { ...space, key: "c" };
	expect(typeahead.accepts(other, labels)).toBe(true);
	expect(typeahead.accepts({ ...other, ctrlKey: true }, labels)).toBe(false);
	expect(typeahead.accepts({ ...space, key: "Enter" }, labels)).toBe(false);
	clock.mockRestore();
});
