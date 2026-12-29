import { expect, test } from "bun:test";
import {
	type RovingOptions,
	rovingIndex,
} from "../../../src/internal/focus/roving";

const list = document.createElement("div");
document.body.append(list);

const press = (key: string, from: number, options?: RovingOptions, held = {}) =>
	rovingIndex(
		{
			key,
			currentTarget: list,
			altKey: false,
			ctrlKey: false,
			metaKey: false,
			shiftKey: false,
			...held,
		},
		from,
		4,
		options,
	);

test("arrows step, wrap when looping and stop when not", () => {
	expect(press("ArrowDown", 1)).toBe(2);
	expect(press("ArrowUp", 1)).toBe(0);
	expect(press("ArrowDown", 3)).toBe(0);
	expect(press("ArrowUp", 0)).toBe(3);
	expect(press("ArrowDown", 3, { loop: false })).toBe(3);
	expect(press("ArrowUp", 0, { loop: false })).toBe(0);
	expect(press("Home", 2)).toBe(0);
	expect(press("End", 2)).toBe(3);
});

test("the first arrow enters from the matching end", () => {
	expect(press("ArrowDown", -1)).toBe(0);
	expect(press("ArrowUp", -1)).toBe(3);
});

test("left and right swap in a right to left list", () => {
	const across = { orientation: "horizontal" } as const;
	expect(press("ArrowRight", 1, across)).toBe(2);
	expect(press("ArrowLeft", 1, across)).toBe(0);
	list.style.direction = "rtl";
	expect(press("ArrowRight", 1, across)).toBe(0);
	expect(press("ArrowLeft", 1, across)).toBe(2);
	expect(press("ArrowDown", 1)).toBe(2);
	list.style.direction = "";
});

test("other axes, other keys and held modifiers are ignored", () => {
	expect(press("ArrowRight", 1)).toBeUndefined();
	expect(press("a", 1)).toBeUndefined();
	expect(press("ArrowDown", 1, {}, { altKey: true })).toBeUndefined();
	expect(press("Home", 1, {}, { shiftKey: true })).toBeUndefined();
});
