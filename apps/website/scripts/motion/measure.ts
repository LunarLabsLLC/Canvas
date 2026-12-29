import { systemCss } from "@lunarlabs/canvas-themes";
import { tokensCss } from "@lunarlabs/canvas-tokens";
import { chromium, firefox } from "@playwright/test";
import { backgrounds } from "../../src/lib/motion/backgrounds";

const { outputs, logs } = await Bun.build({
	entrypoints: [
		new URL("../../../../packages/motion/src/index.ts", import.meta.url)
			.pathname,
	],
	target: "browser",
	minify: true,
});
if (!outputs[0]) throw new AggregateError(logs);
const source = await outputs[0].text();
const viewport = { width: 1440, height: 900 };
const samples = 60;
for (const engine of [chromium, firefox]) {
	const browser = await engine.launch({ headless: engine === chromium });
	try {
		const page = await browser.newPage({
			viewport,
			deviceScaleFactor: 1,
			reducedMotion: "no-preference",
		});
		await page.route("http://localhost/**", (route) =>
			route.fulfill({
				contentType: "text/html",
				headers: {
					"Cross-Origin-Opener-Policy": "same-origin",
					"Cross-Origin-Embedder-Policy": "require-corp",
				},
				body: `<!doctype html><style>${tokensCss()}${systemCss()}body{margin:0;height:100vh}</style>`,
			}),
		);
		await page.goto("http://localhost/");
		const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
		for (const [slug, { name }] of Object.entries(backgrounds)) {
			for (const quality of ["low", "medium", "high"] as const) {
				const stats = await page.evaluate(
					async ({ moduleUrl, name, quality, samples }) => {
						const effects = await import(moduleUrl);
						const request = window.requestAnimationFrame.bind(window);
						const times: number[] = [];
						const queries: WebGLQuery[] = [];
						let gl: WebGL2RenderingContext | null = null;
						let timer: {
							TIME_ELAPSED_EXT: number;
							GPU_DISJOINT_EXT: number;
						} | null = null;
						let drawn = false;
						let warmup = 10;
						const clear = CanvasRenderingContext2D.prototype.clearRect;
						const draw = WebGL2RenderingContext.prototype.drawArrays;
						CanvasRenderingContext2D.prototype.clearRect = function (...args) {
							drawn = true;
							clear.apply(this, args);
						};
						WebGL2RenderingContext.prototype.drawArrays = function (...args) {
							drawn = true;
							if (!gl) {
								gl = this;
								timer = this.getExtension("EXT_disjoint_timer_query_webgl2");
							}
							const query =
								timer &&
								warmup <= 0 &&
								times.length < samples &&
								this.createQuery();
							if (timer && query)
								this.beginQuery(timer.TIME_ELAPSED_EXT, query);
							draw.apply(this, args);
							if (timer && query) {
								this.endQuery(timer.TIME_ELAPSED_EXT);
								queries.push(query);
							}
						};
						const finished = new Promise<void>((resolve, reject) => {
							const timeout = setTimeout(
								() => reject(new Error(`No frames for ${name} at ${quality}`)),
								20000,
							);
							window.requestAnimationFrame = (callback) =>
								request((now) => {
									drawn = false;
									performance.mark("start");
									callback(now);
									performance.mark("end");
									if (drawn && --warmup < 0)
										times.push(
											performance.measure("draw", "start", "end").duration,
										);
									if (times.length === samples) {
										clearTimeout(timeout);
										resolve();
									}
								});
						});
						const stop = effects[name](document.body, { quality });
						await finished;
						const context = gl as WebGL2RenderingContext | null;
						const extension = timer as { GPU_DISJOINT_EXT: number } | null;
						stop.setPaused(true);
						const gpu: number[] = [];
						if (context && extension) {
							const last = queries.at(-1);
							for (
								let i = 0;
								last &&
								i < 60 &&
								!context.getQueryParameter(
									last,
									context.QUERY_RESULT_AVAILABLE,
								);
								i++
							)
								await new Promise(request);
							const disjoint = context.getParameter(extension.GPU_DISJOINT_EXT);
							for (const query of queries) {
								if (
									!disjoint &&
									context.getQueryParameter(
										query,
										context.QUERY_RESULT_AVAILABLE,
									)
								)
									gpu.push(
										context.getQueryParameter(query, context.QUERY_RESULT) /
											1e6,
									);
								context.deleteQuery(query);
							}
						}
						window.requestAnimationFrame = request;
						CanvasRenderingContext2D.prototype.clearRect = clear;
						WebGL2RenderingContext.prototype.drawArrays = draw;
						stop();
						performance.clearMarks();
						performance.clearMeasures();
						const mean = (data: number[]) =>
							Number(
								(data.reduce((a, b) => a + b, 0) / data.length).toFixed(3),
							);
						return { cpu: mean(times), gpu: gpu.length ? mean(gpu) : null };
					},
					{ moduleUrl, name, quality, samples },
				);
				console.log(
					JSON.stringify({
						browser: engine.name(),
						version: browser.version(),
						slug,
						quality,
						...stats,
					}),
				);
			}
		}
	} finally {
		await browser.close();
	}
}
