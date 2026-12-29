import { expect, test } from "@playwright/test";

test("the shader has a static, themed fallback without WebGL2", async ({
	page,
}) => {
	await page.addInitScript(() => {
		const prototype = HTMLCanvasElement.prototype;
		prototype.getContext = new Proxy(prototype.getContext, {
			apply(target, canvas, args) {
				return args[0] === "webgl2"
					? null
					: Reflect.apply(target, canvas, args);
			},
		});
	});
	await page.goto("/motion/shader/");
	const canvas = page.locator(".motion-background canvas");
	await expect(canvas).toHaveCSS("background-image", /linear-gradient/);
	await page.getByLabel("Reduce motion").check();
	await expect(canvas).toHaveCSS("background-image", /linear-gradient/);
	await expect(page.locator(".motion-background strong")).toBeVisible();
});

test("the shader restores a lost context and releases the program on unmount", async ({
	page,
}) => {
	await page.goto("/motion/shader/");
	const canvas = page.locator(".motion-background canvas");
	await expect
		.poll(() =>
			canvas.evaluate((node: HTMLCanvasElement) => {
				const gl = node.getContext("webgl2");
				return Boolean(gl?.getParameter(gl.CURRENT_PROGRAM));
			}),
		)
		.toBe(true);
	await canvas.evaluate((node: HTMLCanvasElement) => {
		const gl = node.getContext("webgl2");
		const extension = gl?.getExtension("WEBGL_lose_context");
		if (!extension) throw new Error("No context loss extension");
		node.addEventListener("restore", () => extension.restoreContext(), {
			once: true,
		});
		extension.loseContext();
	});
	await expect(canvas).toHaveCSS("background-image", /linear-gradient/);
	await canvas.dispatchEvent("restore");
	await expect(canvas).toHaveCSS("background-image", "none");
	const old = await canvas.elementHandle();
	if (!old) throw new Error("Canvas removed before replay");
	await old.evaluate((node: HTMLCanvasElement) => {
		const gl = node.getContext("webgl2");
		if (!gl?.getParameter(gl.CURRENT_PROGRAM))
			throw new Error("Program did not restore");
		const remove = gl.deleteProgram.bind(gl);
		gl.deleteProgram = (program) => {
			remove(program);
			node.dataset.deleted = String(!gl.isProgram(program));
		};
	});
	await page.getByRole("button", { name: "Replay" }).click();
	await expect.poll(() => old.getAttribute("data-deleted")).toBe("true");
	await expect(canvas).toHaveCount(1);
});
