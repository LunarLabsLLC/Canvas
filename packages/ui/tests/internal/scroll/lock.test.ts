import { expect, test } from "bun:test";
import { lockScroll } from "../../../src/internal/scroll/lock";

test("the page scrolls again once every lock is gone", () => {
	const { style } = document.documentElement;
	style.overflow = "clip";
	const [first, second] = [lockScroll(), lockScroll()];
	expect(style.overflow).toBe("hidden");
	first();
	expect(style.overflow).toBe("hidden");
	second();
	expect(style.overflow).toBe("clip");
	style.overflow = "";
});
