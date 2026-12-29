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
