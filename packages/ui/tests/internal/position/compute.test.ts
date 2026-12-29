import { expect, test } from "bun:test";
import {
	computePlacement,
	type PlacementProps,
} from "../../../src/internal/position/compute";

const view = { width: 1000, height: 800 };
const popup = { width: 200, height: 100 };
const at = (left: number, top: number) => ({
	left,
	top,
	width: 100,
	height: 40,
});
const place = (
	anchor: ReturnType<typeof at>,
	options: PlacementProps = {},
	rtl = false,
	size = popup,
) => computePlacement(anchor, size, view, options, rtl);

test("sits below and centred by default", () => {
	expect(place(at(400, 300))).toMatchObject({
		side: "bottom",
		left: 350,
		top: 344,
	});
});

test("aligns to either edge, with offsets", () => {
	const anchor = at(400, 300);
	expect(place(anchor, { align: "start", alignOffset: 6 }).left).toBe(406);
	expect(place(anchor, { align: "end", alignOffset: 6 }).left).toBe(294);
	expect(place(anchor, { side: "right", align: "start" })).toMatchObject({
		left: 504,
		top: 300,
	});
	expect(place(anchor, { side: "top", sideOffset: 10 }).top).toBe(190);
});

test("start and end follow the reading direction", () => {
	const anchor = at(400, 300);
	expect(place(anchor, { align: "start" }, true).left).toBe(300);
	expect(place(anchor, { align: "end" }, true).left).toBe(400);
	expect(place(anchor, { side: "inline-end" }).side).toBe("right");
	expect(place(anchor, { side: "inline-end" }, true).side).toBe("left");
	expect(place(anchor, { side: "start" }, true).side).toBe("right");
	expect(place(anchor, { side: "left" }, true).side).toBe("left");
});

test("flips when the other side has more room", () => {
	expect(place(at(400, 740))).toMatchObject({ side: "top", top: 636 });
	expect(place(at(400, 10), { side: "top" })).toMatchObject({
		side: "bottom",
		top: 54,
	});
	expect(place(at(880, 300), { side: "right" })).toMatchObject({
		side: "left",
		left: 676,
	});
});

test("keeps its side and shrinks when neither side fits", () => {
	const tall = { width: 200, height: 900 };
	const placed = place(at(400, 300), {}, false, tall);
	expect(placed).toMatchObject({ side: "bottom", availableHeight: 448 });
	expect(place(at(400, 500), {}, false, tall)).toMatchObject({
		side: "top",
		top: 8,
		availableHeight: 488,
	});
});

test("shifts to stay on screen and keeps its origin at the anchor", () => {
	const right = place(at(890, 300));
	expect(right).toMatchObject({ left: 792, originX: 148, originY: 0 });
	expect(place(at(0, 300)).left).toBe(8);
	expect(place(at(0, 300), { collisionPadding: 20 }).left).toBe(20);
});

test("a popup beside its anchor covers it rather than leaving the screen", () => {
	const wide = { width: 700, height: 100 };
	expect(place(at(400, 300), { side: "right" }, false, wide)).toMatchObject({
		side: "right",
		left: 292,
	});
	expect(place(at(500, 300), { side: "left" }, false, wide)).toMatchObject({
		side: "left",
		left: 8,
	});
});

test("a popup wider than the screen starts at the padding", () => {
	const wide = { width: 1200, height: 100 };
	expect(place(at(400, 300), {}, false, wide).left).toBe(8);
});
