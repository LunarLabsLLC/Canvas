import { afterAll, afterEach, beforeAll, expect, test } from "bun:test";
import { anchorTo } from "../../../src/internal/position/anchor";

beforeAll(() => {
	for (const side of ["clientWidth", "clientHeight"])
		Object.defineProperty(document.documentElement, side, {
			configurable: true,
			value: 1000,
		});
});

afterAll(() => {
	for (const side of ["clientWidth", "clientHeight"])
		Reflect.deleteProperty(document.documentElement, side);
});

afterEach(() => {
	document.body.replaceChildren();
});

function floatFrom(box: DOMRect, spot?: { x: number; y: number }) {
	const panel = document.body.appendChild(document.createElement("div"));
	const anchor = panel.appendChild(document.createElement("button"));
	const popup = document.body.appendChild(document.createElement("div"));
	let rect = box;
	anchor.getBoundingClientRect = () => rect;
	popup.getBoundingClientRect = () =>
		new DOMRect(
			...[popup.style.left, popup.style.top].map((place) =>
				[...place.matchAll(/-?[\d.]+(?=px)/g)].reduce(
					(sum, [value]) => sum + Number(value),
					0,
				),
			),
		);
	const release = anchorTo(
		anchor,
		popup,
		{ current: { align: "start" } },
		spot && { area: anchor, ...spot },
	);
	return {
		panel,
		popup,
		release,
		moveTo: (next: DOMRect) => {
			rect = next;
		},
	};
}

test("a spot places the popup at a point inside its area", () => {
	const { popup, release } = floatFrom(new DOMRect(100, 50, 400, 200), {
		x: 30,
		y: 20,
	});
	const { left, top } = popup.getBoundingClientRect();
	expect([left, top]).toEqual([130, 74]);
	expect(popup.style.getPropertyValue("--anchor-width")).toBe("0px");
	release();
});

test("measures again once a panel around the anchor stops moving", () => {
	const { panel, popup, release, moveTo } = floatFrom(
		new DOMRect(104, 50, 80, 20),
	);
	expect(popup.getBoundingClientRect().left).toBe(104);
	moveTo(new DOMRect(100, 50, 100, 20));
	popup.dispatchEvent(new Event("transitionend", { bubbles: true }));
	expect(popup.getBoundingClientRect().left).toBe(104);
	panel.dispatchEvent(new Event("transitionend", { bubbles: true }));
	expect(popup.getBoundingClientRect().left).toBe(100);
	release();
});
