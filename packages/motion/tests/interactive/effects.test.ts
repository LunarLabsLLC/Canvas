import { expect, mock, test } from "bun:test";
import {
	accordion,
	cursor,
	expandableNav,
	hoverEffect,
	magnetic,
	notifications,
	pageTransition,
	tabsIndicator,
	tiltCard,
} from "../../src";

test("pointer decorations preserve native content and remove their listeners", () => {
	for (const install of [magnetic, hoverEffect, tiltCard, cursor]) {
		const el = document.createElement("button");
		el.textContent = "Open";
		const stop = install(el, { reducedMotion: "always" });
		el.dispatchEvent(new PointerEvent("pointermove", { pointerType: "touch" }));
		expect(el.style.cursor).not.toBe("none");
		expect(el.style.transform).toBe("");
		expect(el.style.translate).toBe("");
		for (const node of el.children)
			expect(node.getAttribute("aria-hidden")).toBe("true");
		stop();
		expect(el.innerHTML).toBe("Open");
		expect(el.style.position).toBe("");
		expect(el.style.overflow).toBe("");
	}
});

test("navigation, disclosure and notification styles are scoped and disposable", () => {
	for (const install of [expandableNav, notifications, accordion]) {
		const root = document.createElement("details");
		root.innerHTML = "<summary>More</summary><div>Content</div>";
		const sheets = document.head.querySelectorAll("style").length;
		const stop = install(root, { reducedMotion: "always" });
		expect(document.head.querySelectorAll("style").length).toBe(sheets + 1);
		expect(document.head.lastElementChild?.textContent).toContain("0ms");
		stop();
		expect(document.head.querySelectorAll("style").length).toBe(sheets);
		expect(root.getAttributeNames()).toHaveLength(0);
	}
});

test("the indicator follows Canvas tab geometry without reading layout", async () => {
	const list = document.createElement("div");
	const mark = document.createElement("span");
	mark.className = "cv-tabs-indicator";
	mark.style.setProperty("--active-tab-left", "0px");
	mark.style.setProperty("--active-tab-width", "40px");
	list.append(mark);
	const player = mock((_frames: unknown) => ({
		finished: Promise.resolve(),
		cancel: mock(),
	}));
	Object.defineProperty(mark, "animate", { value: player });
	const stop = tabsIndicator(list);
	mark.style.setProperty("--active-tab-left", "40px");
	mark.style.setProperty("--active-tab-width", "80px");
	await new Promise((resolve) => setTimeout(resolve, 20));
	expect(player).toHaveBeenCalledTimes(1);
	expect(player.mock.calls[0]).toContainEqual({
		transformOrigin: ["0 0", "0 0"],
		transform: ["translateX(-40px) scaleX(0.5)", "none"],
	});
	stop();
	expect(mark.style.transition).toBe("");
});

test("page changes still run once without view transitions", async () => {
	const page = document.createElement("main");
	let visits = 0;
	await pageTransition(
		page,
		async () => {
			visits++;
			page.textContent = "Library";
		},
		{ quality: "low" },
	);
	expect(visits).toBe(1);
	expect(page.textContent).toBe("Library");
});
