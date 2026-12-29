import { expect, test } from "bun:test";
import { settle } from "../../../src/internal/pointer/swipe";

test("a slow release settles on the nearest stop", () => {
	const stops = [0, 400, 800];
	expect(settle(stops, 400, 150, 0.1)).toBe(400);
	expect(settle(stops, 400, 250, 0.1)).toBe(800);
	expect(settle(stops, 400, -150, -0.1)).toBe(400);
	expect(settle(stops, 400, -250, -0.1)).toBe(0);
});

test("a flick moves one stop on, whatever the distance", () => {
	const stops = [0, 400, 800];
	expect(settle(stops, 400, 20, 0.5)).toBe(800);
	expect(settle(stops, 800, 20, 0.5)).toBe(800);
	expect(settle(stops, 800, -20, -0.5)).toBe(400);
	expect(settle(stops, 400, -20, -0.5)).toBe(0);
	expect(settle([400, 800], 400, -20, -0.5)).toBe(400);
});
