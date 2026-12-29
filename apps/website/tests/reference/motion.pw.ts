import { expect, test } from "@playwright/test";
import { effects } from "../../src/lib/motion";

for (const { title, href } of effects) {
	test(`${title} hydrates, replays and respects reduced motion`, async ({
		page,
	}) => {
		const errors: string[] = [];
		page.on("pageerror", (e) => errors.push(e.message));
		page.on("console", (msg) => {
			if (msg.type() === "error") errors.push(msg.text());
		});
		await page.goto(href);
		await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
		const controls = page.locator(".motion-controls");
		const scene = page.locator(".motion-scene");
		await expect(scene).toBeVisible();
		await controls.locator("select").first().selectOption({ index: 1 });
		await controls.getByLabel("Quality").selectOption("medium");
		await controls.getByLabel("Reduce motion").check();
		await controls.getByText("Replay").click();
		const moving = () =>
			scene.evaluate(
				(el) =>
					el
						.getAnimations({ subtree: true })
						.filter(
							(animation) =>
								animation.playState === "running" &&
								Number(animation.effect?.getTiming().duration) > 0,
						).length,
			);
		await expect.poll(moving).toBe(0);
		await page.setViewportSize({ width: 390, height: 844 });
		await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
		await controls.getByLabel("Reduce motion").uncheck();
		await controls.getByLabel("Quality").selectOption("low");
		await expect.poll(moving).toBe(0);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(390);
		expect(errors).toEqual([]);
	});
}

test("presence can reopen and a drag responds to keyboard input", async ({
	page,
}) => {
	await page.goto("/motion/presence/");
	await page.getByText("Hide message", { exact: true }).click();
	await expect(page.locator(".motion-scene strong")).toHaveCount(0);
	await page.getByText("Show message", { exact: true }).click();
	await expect(page.locator(".motion-scene strong")).toBeVisible();
	await page.goto("/motion/drag/");
	const handle = page.locator(".motion-track button");
	await handle.press("ArrowRight");
	await expect(handle).toHaveCSS("translate", "8px");
});

test("scroll reveal runs on a view timeline or enters once on intersection", async ({
	page,
}) => {
	await page.goto("/motion/scroll-reveal/");
	const line = page.locator(".motion-scroll > div").last();
	await expect(line).toHaveCSS("animation-timeline", "view()");
	await line.scrollIntoViewIfNeeded();
	await expect(line).toHaveCSS("opacity", "1");
	await page.addInitScript(() => {
		const supports = CSS.supports.bind(CSS);
		CSS.supports = (name: string, value?: string) =>
			name === "animation-timeline"
				? false
				: value
					? supports(name, value)
					: supports(name);
	});
	await page.reload();
	await expect(line).toHaveCSS("animation-timeline", "auto");
	await line.scrollIntoViewIfNeeded();
	await expect
		.poll(() => line.evaluate((el) => el.getAnimations().length))
		.toBe(1);
	await expect(line).toHaveCSS("opacity", "1");
});

test("the track keeps pointer capture through a drag outside the handle", async ({
	page,
}) => {
	await page.goto("/motion/drag/");
	const handle = page.locator(".motion-track button");
	await handle.hover();
	const rect = await handle.boundingBox();
	if (!rect) throw new Error("Missing drag handle");
	await page.mouse.down();
	await page.mouse.move(rect.x + rect.width / 2 + 72, rect.y - 32, {
		steps: 6,
	});
	await page.mouse.up();
	await expect
		.poll(async () => ((await handle.boundingBox())?.x ?? 0) - rect.x)
		.toBeGreaterThan(70);
});

test("the split follows real line breaks and preserves a single accessible phrase", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("/motion/split-text/");
	const phrase = page.locator(".motion-type");
	const selection = page.getByLabel("Split by");
	await page.evaluate(() => document.fonts.ready);
	await selection.selectOption({ label: "lines" });
	const parts = phrase.locator("span[aria-hidden] > span");
	await expect(parts).toHaveCount(2);
	expect((await parts.allTextContents()).join("")).toBe(
		"Line by line. Word by word.",
	);
	expect(await phrase.ariaSnapshot()).toBe(
		"- text: Line by line. Word by word.",
	);
});

test("a counter reserves its final size and stops when the system requests less motion", async ({
	page,
}) => {
	await page.goto("/motion/counter/");
	const counter = page.locator(".motion-type");
	await page.evaluate(() => document.fonts.ready);
	await page.getByText("Replay", { exact: true }).click();
	const before = await counter.boundingBox();
	expect(await counter.ariaSnapshot()).toBe("- text: $12,480");
	await page.emulateMedia({ reducedMotion: "reduce" });
	await expect(counter.locator("[aria-hidden]")).toHaveText("$12,480");
	expect(await counter.boundingBox()).toEqual(before);
});

test("a running sequence pauses outside the viewport and resumes on return", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 720 });
	await page.goto("/motion/typing/");
	await page.getByLabel("Interval").selectOption({ index: 2 });
	const visible = page.locator(
		'.motion-type span[aria-hidden] > span[style*="opacity: 1"]',
	);
	await expect.poll(() => visible.count()).toBeGreaterThan(0);
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await page.waitForTimeout(150);
	const count = await visible.count();
	await page.waitForTimeout(300);
	expect(await visible.count()).toBe(count);
	await page.locator(".motion-type").scrollIntoViewIfNeeded();
	await expect.poll(() => visible.count()).toBeGreaterThan(count);
});

test("typing and scramble hold a single line on narrow screens", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	for (const slug of ["typing", "scramble"]) {
		await page.goto(`/motion/${slug}/`);
		await page.evaluate(() => document.fonts.ready);
		await page.getByText("Replay", { exact: true }).click();
		const lines = await page.locator(".motion-type").evaluate((el) => {
			const parts = el.querySelectorAll(":scope > [aria-hidden] > span");
			return new Set(
				Array.from(parts, (part) => part.getBoundingClientRect().top),
			).size;
		});
		expect(lines).toBe(1);
	}
});

test("pointer effects leave clicks, focus and touch intact", async ({
	page,
}) => {
	for (const [slug, selector, property] of [
		["magnetic", "button", "translate"],
		["tilt-card", ".motion-sample", "transform"],
		["cursor", ".motion-cursor > span", "transform"],
	] as const) {
		await page.goto(`/motion/${slug}/`);
		const subject = page.locator(`.motion-scene ${selector}`);
		const target = slug === "cursor" ? page.locator(".motion-cursor") : subject;
		await target.hover({ position: { x: 12, y: 16 } });
		await expect(subject).not.toHaveCSS(property, "none");
		await expect(target).not.toHaveCSS("cursor", "none");
		if (slug === "cursor") {
			await target.dispatchEvent("pointermove", {
				pointerType: "touch",
				clientX: 10,
				clientY: 20,
			});
			await expect(subject).toHaveCSS("opacity", "0");
			await target.getByRole("button").first().click();
			await expect(page.locator(".motion-scene strong")).toHaveText(
				"Lagoon 400",
			);
		}
		if (slug === "magnetic") {
			await target.press("Enter");
			await expect(target).toHaveAttribute("aria-pressed", "true");
		}
		await page.getByLabel("Reduce motion").check();
		await target.hover({ position: { x: 12, y: 16 } });
		await expect(subject).toHaveCSS(property, "none");
	}
	await page.goto("/motion/hover-effect/");
	const link = page.locator(".motion-link");
	await link.focus();
	await expect(link.locator("span")).toHaveCSS(
		"transform",
		"matrix(1, 0, 0, 1, 0, 0)",
	);
});

test("Canvas owns navigation dismissal, tab focus and stack announcements", async ({
	page,
}) => {
	await page.goto("/motion/expandable-nav/");
	const trigger = page.getByRole("button", { name: "Foundations" });
	await trigger.press("Enter");
	await expect(trigger).toHaveAttribute("aria-expanded", "true");
	await page.keyboard.press("Escape");
	await expect(trigger).toBeFocused();
	await page.goto("/motion/tabs-indicator/");
	const tabs = page.locator(".motion-tabs").getByRole("tab");
	await tabs.first().press("ArrowRight");
	await expect(tabs.nth(1)).toBeFocused();
	await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
	await expect(page.locator(".motion-tabs .cv-tabs-indicator")).toBeVisible();
	await page.goto("/motion/notifications/");
	const add = page.getByRole("button", { name: "Add notification" });
	await add.click();
	await add.click();
	await expect(page.locator(".cv-toast")).toHaveCount(2);
	await expect(
		page.locator('[aria-live="polite"]').filter({ hasText: "Draft saved" }),
	).toHaveCount(1);
	await page.keyboard.press("F6");
	await page.keyboard.press("Escape");
	await expect(page.locator(".cv-toast")).toHaveCount(1);
});

for (const fallback of [false, true]) {
	test(`disclosure reversal and page changes with fallback ${fallback}`, async ({
		page,
	}) => {
		if (fallback)
			await page.addInitScript(() => {
				Object.defineProperty(document, "startViewTransition", {
					value: undefined,
				});
				const supports = CSS.supports.bind(CSS);
				CSS.supports = (name: string, value?: string) =>
					name === "interpolate-size"
						? false
						: value
							? supports(name, value)
							: supports(name);
			});
		await page.goto("/motion/accordion/");
		const summary = page.locator(".motion-disclosure summary");
		await summary.press("Enter");
		await expect(page.locator(".motion-disclosure > div")).toBeVisible();
		await summary.press("Space");
		await summary.press("Space");
		await expect(page.locator(".motion-disclosure")).toHaveAttribute(
			"open",
			"",
		);
		await summary.press("Enter");
		await expect(page.locator(".motion-disclosure")).not.toHaveAttribute(
			"open",
		);
		await page.goto("/motion/page-transition/");
		const next = page.locator(".motion-scene button");
		await next.click();
		await expect(page.locator(".motion-type")).toHaveText("Typography");
		await next.click();
		await expect(page.locator(".motion-type")).toHaveText("Colours");
		await expect(next).toBeFocused();
	});
}

test("rapid shared moves restore the original transition name", async ({
	page,
}) => {
	await page.goto("/motion/shared-element/");
	await page.locator("astro-island:not([ssr])").waitFor({ state: "attached" });
	const block = page.locator(".motion-block");
	await page
		.locator(".motion-scene button")
		.evaluate((button: HTMLButtonElement) => {
			const element = button.previousElementSibling
				?.firstElementChild as HTMLElement;
			element.style.viewTransitionName = "sample";
			button.click();
			button.click();
		});
	await expect(block).toHaveCSS("view-transition-name", "sample");
	await expect(page.locator(".motion-lane")).toHaveAttribute(
		"data-end",
		"false",
	);
});

test("a hidden document pauses a running animation until visible", async ({
	page,
}) => {
	await page.goto("/motion/animate/");
	await page.locator("astro-island:not([ssr])").waitFor({ state: "attached" });
	const states = await page.evaluate(async () => {
		document
			.querySelector<HTMLButtonElement>(".motion-controls button")
			?.click();
		await Promise.resolve();
		const [player] =
			document
				.querySelector(".motion-scene")
				?.getAnimations({ subtree: true }) ?? [];
		return [true, false].map((hidden) => {
			Object.defineProperty(document, "hidden", {
				configurable: true,
				value: hidden,
			});
			document.dispatchEvent(new Event("visibilitychange"));
			return player?.playState;
		});
	});
	expect(states).toEqual(["paused", "running"]);
});
