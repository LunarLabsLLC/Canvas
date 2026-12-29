import { expect, test } from "@playwright/test";
import { backgrounds } from "../../src/lib/motion/backgrounds";

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperties(Navigator.prototype, {
			hardwareConcurrency: { value: 8 },
			deviceMemory: { value: 8 },
		});
		const clear = CanvasRenderingContext2D.prototype.clearRect;
		CanvasRenderingContext2D.prototype.clearRect = function (...args) {
			const canvas = this.canvas;
			canvas.dataset.frames = String(Number(canvas.dataset.frames ?? 0) + 1);
			clear.apply(this, args);
		};
		const draw = WebGL2RenderingContext.prototype.drawArrays;
		WebGL2RenderingContext.prototype.drawArrays = function (...args) {
			const canvas = this.canvas as HTMLCanvasElement;
			canvas.dataset.frames = String(Number(canvas.dataset.frames ?? 0) + 1);
			draw.apply(this, args);
		};
	});
});

for (const slug of Object.keys(backgrounds)) {
	test(`${slug} paints, pauses, scales and keeps its content accessible`, async ({
		page,
	}) => {
		await page.goto(`/motion/${slug}/`);
		const canvas = page.locator(".motion-background canvas");
		const frames = async () => Number(await canvas.getAttribute("data-frames"));
		await expect(canvas).toHaveAttribute("aria-hidden", "true");
		await expect.poll(frames).toBeGreaterThan(2);
		await page.getByRole("button", { name: "Pause", exact: true }).click();
		const held = await frames();
		await page.waitForTimeout(250);
		expect(await frames()).toBe(held);
		await page.getByRole("button", { name: "Resume", exact: true }).click();
		await expect.poll(frames).toBeGreaterThan(held);
		const width = Number(await canvas.getAttribute("width"));
		await page.getByLabel("Resolution").selectOption("0.5");
		await expect
			.poll(async () => Number(await canvas.getAttribute("width")))
			.toBeCloseTo(width / 2, -1);
		await page.getByLabel("FPS cap").selectOption("12");
		await page.getByLabel("Quality").selectOption("low");
		await expect
			.poll(async () => Number(await canvas.getAttribute("width")))
			.toBeCloseTo(width / 4, -1);
		await page.getByLabel("Reduce motion").check();
		await expect.poll(frames).toBeGreaterThan(0);
		await page.waitForTimeout(150);
		const still = await frames();
		await page.waitForTimeout(300);
		expect(await frames()).toBe(still);
		await expect(page.locator(".motion-background strong")).toHaveText(
			"Canvas",
		);
		const before = await canvas.evaluate(
			(node) => getComputedStyle(node).backgroundColor,
		);
		await page.getByLabel("Preview theme").selectOption("dark");
		await expect(canvas).not.toHaveCSS("background-color", before);
	});
}

for (const [device, limit] of Object.entries({
	"two cores": { hardwareConcurrency: 2 },
	"two gigabytes of memory": { deviceMemory: 2 },
}))
	test(`a device with ${device} draws at half the resolution`, async ({
		page,
	}) => {
		await page.addInitScript((values) => {
			for (const [name, value] of Object.entries(values))
				Object.defineProperty(navigator, name, { value });
		}, limit);
		await page.goto("/motion/aurora/");
		await expect
			.poll(() =>
				page
					.locator(".motion-background canvas")
					.evaluate(
						(canvas: HTMLCanvasElement) => canvas.width / canvas.clientWidth,
					),
			)
			.toBeCloseTo(0.5, 2);
	});

test("backgrounds suspend off screen and on a hidden document", async ({
	page,
}) => {
	await page.goto("/motion/aurora/");
	const canvas = page.locator(".motion-background canvas");
	const frames = async () => Number(await canvas.getAttribute("data-frames"));
	await expect.poll(frames).toBeGreaterThan(2);
	for (const hidden of [false, true]) {
		if (hidden)
			await page.evaluate(() => {
				Object.defineProperty(document, "hidden", {
					value: true,
					configurable: true,
				});
				document.dispatchEvent(new Event("visibilitychange"));
			});
		else
			await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		await page.waitForTimeout(200);
		const held = await frames();
		await page.waitForTimeout(250);
		expect(await frames()).toBe(held);
		if (hidden)
			await page.evaluate(() => {
				Reflect.deleteProperty(document, "hidden");
				document.dispatchEvent(new Event("visibilitychange"));
			});
		else await canvas.scrollIntoViewIfNeeded();
		await expect.poll(frames).toBeGreaterThan(held);
	}
});

test("save data freezes playback and a low battery limits resolution until charging", async ({
	page,
}) => {
	await page.addInitScript(() => {
		const connection = Object.assign(new EventTarget(), { saveData: true });
		const battery = Object.assign(new EventTarget(), {
			level: 0.1,
			charging: false,
		});
		Object.defineProperties(navigator, {
			connection: { value: connection },
			getBattery: { value: async () => battery },
		});
		for (const [event, update] of Object.entries({
			online: () => {
				connection.saveData = false;
				connection.dispatchEvent(new Event("change"));
			},
			charging: () => {
				battery.charging = true;
				battery.dispatchEvent(new Event("chargingchange"));
			},
		}))
			window.addEventListener(event, update);
	});
	await page.goto("/motion/aurora/");
	const canvas = page.locator(".motion-background canvas");
	const frames = async () => Number(await canvas.getAttribute("data-frames"));
	await expect.poll(frames).toBeGreaterThan(0);
	await page.waitForTimeout(150);
	const held = await frames();
	const width = Number(await canvas.getAttribute("width"));
	await page.waitForTimeout(300);
	expect(await frames()).toBe(held);
	await page.evaluate(() => window.dispatchEvent(new Event("online")));
	await expect.poll(frames).toBeGreaterThan(held + 1);
	expect(Number(await canvas.getAttribute("width"))).toBe(width);
	await page.evaluate(() => window.dispatchEvent(new Event("charging")));
	await expect
		.poll(async () => Number(await canvas.getAttribute("width")))
		.toBeCloseTo(width * 2, -1);
});
