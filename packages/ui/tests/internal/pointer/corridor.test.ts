import { expect, test } from "bun:test";
import { headsTo } from "../../../src/internal/pointer/corridor";

const popup = new DOMRect(200, 0, 100, 200);
const from = { x: 190, y: 20 };

test("a pointer moving towards either corner of the popup stays on its way", () => {
	expect(headsTo(popup, from, { x: 195, y: 10 })).toBeTrue();
	expect(headsTo(popup, from, { x: 195, y: 80 })).toBeTrue();
	expect(headsTo(popup, from, { x: 250, y: 100 })).toBeTrue();
});

test("a pointer that turns away has left", () => {
	expect(headsTo(popup, from, { x: 150, y: 20 })).toBeFalse();
	expect(headsTo(popup, from, { x: 190, y: 120 })).toBeFalse();
	expect(headsTo(popup, from, { x: 190, y: -40 })).toBeFalse();
});

test("works for a popup below its trigger", () => {
	const below = new DOMRect(0, 100, 300, 80);
	const exit = { x: 40, y: 90 };
	expect(headsTo(below, exit, { x: 120, y: 97 })).toBeTrue();
	expect(headsTo(below, exit, { x: 40, y: 60 })).toBeFalse();
});
