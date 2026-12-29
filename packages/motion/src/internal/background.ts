import { duration } from "../../../tokens/src/scale/motion.js";
import {
	type MotionConfig,
	motionSettings,
	observeMotion,
} from "../primitives/config.js";

export interface BackgroundOptions extends MotionConfig {
	colors?: readonly [string, string, string];
	speed?: number;
	fps?: number;
	resolutionScale?: number;
	maxDpr?: number;
	paused?: boolean;
}

type Battery = EventTarget & { charging: boolean; level: number };

interface Scene {
	width: number;
	height: number;
	time: number;
	quality: NonNullable<MotionConfig["quality"]>;
	colors: [string, string, string];
}

interface Renderer {
	resize?: (scene: Scene) => void;
	draw: (scene: Scene) => boolean;
	dispose?: () => void;
}

type Mount = (
	canvas: HTMLCanvasElement,
	refresh: () => void,
) => Renderer | null;

export const wash = (colors: string[], percent: number) =>
	`linear-gradient(125deg,${colors.map((color) => `color-mix(in srgb,${color} ${percent}%, transparent)`).join(",")})`;

const lagoon = [
	"var(--cv-color-primary-300, #55E8C9)",
	"var(--cv-color-primary-500, #07AE99)",
	"var(--cv-color-primary-800, #025051)",
];

export function background(
	element: HTMLElement,
	options: BackgroundOptions,
	mount: Mount,
	pixelBudget = 2_000_000,
) {
	const doc = element.ownerDocument;
	const view = doc.defaultView ?? window;

	const { style } = element;
	const { position, isolation } = style;
	if (view.getComputedStyle(element).position === "static")
		style.position = "relative";
	style.isolation = "isolate";
	const canvas = doc.createElement("canvas");
	canvas.setAttribute("aria-hidden", "true");
	const [first, second, third] = options.colors ?? lagoon;
	Object.assign(canvas.style, {
		position: "absolute",
		inset: "0",
		width: "100%",
		height: "100%",
		zIndex: "-1",
		pointerEvents: "none",
		borderRadius: "inherit",
		backgroundColor: "var(--cv-color-background, Canvas)",
		color: first,
		borderColor: second,
		outlineColor: third,
	});
	element.prepend(canvas);
	const nav = view.navigator as Navigator & {
		connection?: EventTarget & { saveData?: boolean };
		deviceMemory?: number;
		getBattery?: () => Promise<Battery>;
	};
	const controller = new view.AbortController();
	const { signal } = controller;
	let battery: Battery | undefined;
	const scheme = view.matchMedia("(prefers-color-scheme: dark)");
	const speed = Math.max(0, options.speed ?? 1);
	let paused = options.paused ?? false;
	let visible = false;
	let renderer: Renderer | null | undefined;
	let frame = 0;
	let last = 0;
	let interval = 0;
	const scene: Scene = {
		width: 0,
		height: 0,
		time: 0,
		quality: "high",
		colors: ["", "", ""],
	};

	function tick(now: number) {
		const delta = now - last;
		if (delta >= interval - 0.5) {
			scene.time += (delta * speed) / (duration.slower * 4);
			last = now;
			if (!renderer?.draw(scene)) return;
		}
		frame = view.requestAnimationFrame(tick);
	}

	function refresh() {
		view.cancelAnimationFrame(frame);
		if (!visible || !canvas.clientWidth || !canvas.clientHeight) return;
		const save = nav.connection?.saveData;
		const low =
			save ||
			(battery && !battery.charging && battery.level <= 0.2) ||
			nav.hardwareConcurrency <= 2 ||
			(nav.deviceMemory ?? 8) <= 2;
		const { quality, reduced, fps } = motionSettings(
			element,
			low ? { ...options, quality: "low" } : options,
		);
		const scale = quality === "low" ? 0.5 : quality === "medium" ? 0.75 : 1;
		const dpr = Math.min(view.devicePixelRatio, options.maxDpr ?? 2, 2);

		scene.quality = quality;
		scene.width = canvas.clientWidth;
		scene.height = canvas.clientHeight;
		const ratio =
			scale *
			Math.min(dpr, Math.sqrt(pixelBudget / (scene.width * scene.height))) *
			Math.min(1, Math.max(0.1, options.resolutionScale ?? 1));
		const width = Math.max(1, Math.round(scene.width * ratio));
		const height = Math.max(1, Math.round(scene.height * ratio));
		if (canvas.width !== width) canvas.width = width;
		if (canvas.height !== height) canvas.height = height;
		const css = view.getComputedStyle(canvas);
		scene.colors = [css.color, css.borderTopColor, css.outlineColor];
		if (renderer === undefined) renderer = mount(canvas, refresh);
		if (!renderer) return;
		renderer.resize?.(scene);
		if (!renderer.draw(scene)) return;
		const cap = Math.min(fps, options.fps ?? fps);
		if (paused || reduced || save || speed === 0 || cap <= 0) return;
		interval = 1000 / cap;
		last = view.performance.now();
		frame = view.requestAnimationFrame(tick);
	}

	const stop = observeMotion(
		canvas,
		options,
		(shown) => {
			visible = shown;
			refresh();
		},
		true,
	);
	const resize = new view.ResizeObserver(refresh);
	resize.observe(canvas);
	const theme = new view.MutationObserver(refresh);
	for (let node: HTMLElement | null = element; node; node = node.parentElement)
		theme.observe(node, {
			attributeFilter: [
				"class",
				"style",
				"data-theme",
				"data-motion-quality",
				"data-motion-reduced",
			],
		});
	nav.getBattery?.().then(
		(status) => {
			if (signal.aborted) return;
			battery = status;
			status.addEventListener("chargingchange", refresh, { signal });
			status.addEventListener("levelchange", refresh, { signal });
			if (!status.charging && status.level <= 0.2) refresh();
		},
		() => {},
	);
	scheme.addEventListener("change", refresh, { signal });
	nav.connection?.addEventListener("change", refresh, { signal });
	view.addEventListener("resize", refresh, { signal });
	function dispose() {
		visible = false;
		stop();
		resize.disconnect();
		theme.disconnect();
		controller.abort();
		view.cancelAnimationFrame(frame);
		renderer?.dispose?.();
		canvas.remove();
		Object.assign(style, { position, isolation });
	}
	return Object.assign(dispose, {
		setPaused(value: boolean) {
			paused = value;
			refresh();
		},
	});
}

type Paint = (context: CanvasRenderingContext2D, scene: Scene) => void;

export function paint(
	element: HTMLElement,
	options: BackgroundOptions,
	draw: Paint,
	pixelBudget?: number,
) {
	return background(
		element,
		options,
		(canvas) => {
			const context = canvas.getContext("2d");
			if (!context) return null;
			return {
				resize({ width, height }) {
					context.setTransform(
						canvas.width / width,
						0,
						0,
						canvas.height / height,
						0,
						0,
					);
				},
				draw(scene) {
					context.clearRect(0, 0, scene.width, scene.height);
					context.save();
					draw(context, scene);
					context.restore();
					return true;
				},
			};
		},
		pixelBudget,
	);
}
