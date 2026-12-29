import { afterEach, expect, mock, test } from "bun:test";
import { springCurve } from "../../../tokens/src/emit/spring";
import { spring } from "../../../tokens/src/scale/motion";
import {
	animate,
	configureMotion,
	drag,
	flip,
	hover,
	motionSettings,
	press,
	scrollReveal,
	sharedElement,
	solveSpring,
	springKeyframes,
	stagger,
} from "../../src";
import { observeMotion } from "../../src/primitives/config";

function target() {
	const el = document.createElement("button");
	const player = mock(
		(_frames: unknown, _options: KeyframeAnimationOptions) => ({
			finished: Promise.resolve(),
			finish: mock(),
			cancel: mock(),
		}),
	);
	Object.defineProperty(el, "animate", { value: player });
	return { el, player };
}

afterEach(() => configureMotion({ quality: "high", reducedMotion: "system" }));

test("samples match token curves and include both endpoints", () => {
	for (const preset of Object.values(spring)) {
		const { duration, points } = solveSpring(preset);
		expect(springCurve(preset)).toEqual({
			duration,
			easing: `linear(${points.join(", ")})`,
		});
	}
	for (const damping of [5, 20, 40]) {
		const { keyframes } = springKeyframes(
			"left",
			2,
			40,
			{ stiffness: 100, damping, mass: 1 },
			"px",
			"low",
		);
		expect(keyframes).toHaveLength(9);
		expect(keyframes[0]).toEqual({ left: "2px" });
		expect(keyframes.at(-1)).toEqual({ left: "40px" });
	}
	expect(() => solveSpring({ stiffness: 0, mass: 1, damping: 1 })).toThrow();
	expect(solveSpring("smooth", "medium").points).toHaveLength(17);
	expect(Math.max(...solveSpring("bouncy").points)).toBeGreaterThan(1);
});

test("settings inherit independently and update active observers", () => {
	const { el, player } = target();
	const parent = document.createElement("div");
	parent.append(el);
	parent.dataset.motionQuality = "low";
	const listener = mock();
	const stop = observeMotion(el, {}, listener);
	configureMotion({ reducedMotion: "always" });
	expect(listener.mock.calls.at(-1)?.[1]).toBe(true);
	expect(motionSettings(el)).toEqual({
		quality: "low",
		reduced: true,
		fps: 20,
	});
	animate(el, { scale: [0, 1] }, { duration: 900, delay: 100 });
	expect(player.mock.calls[0]?.[1]).toMatchObject({ duration: 0, delay: 0 });
	parent.dataset.motionReduced = "never";
	expect(motionSettings(el).reduced).toBe(false);
	expect(motionSettings(el, { reducedMotion: "always" }).reduced).toBe(true);
	stop();
});

test("stagger caps the total delay and batches low quality items", () => {
	const items = Array.from({ length: 9 }, target);
	stagger(
		items.map((t) => t.el),
		{ opacity: [0, 1] },
		{ interval: 160, quality: "low" },
	);
	expect(items.map((t) => t.player.mock.calls[0]?.[1].delay)).toEqual([
		0, 0, 0, 0, 240, 240, 240, 240, 480,
	]);
});

test("FLIP batches geometry reads before playback", () => {
	const calls: string[] = [];
	let left = 20;
	const items = [target(), target()];
	for (const { el, player } of items) {
		el.getBoundingClientRect = () => {
			calls.push("read");
			return new DOMRect(left, 0, 40, 40);
		};
		player.mockImplementation(() => {
			calls.push("play");
			return { finished: Promise.resolve(), finish: mock(), cancel: mock() };
		});
	}
	flip(
		items.map((t) => t.el),
		() => {
			calls.push("change");
			left = 0;
		},
	);
	expect(calls).toEqual([
		"read",
		"read",
		"change",
		"read",
		"read",
		"play",
		"play",
	]);
});

test("the fallback applies a change once and keeps the final state", async () => {
	const { el, player } = target();
	const change = mock(() => {
		el.textContent = "Moved";
	});
	await sharedElement(el, change, { quality: "low" });
	expect(change).toHaveBeenCalledTimes(1);
	expect(player).toHaveBeenCalledTimes(1);
	await sharedElement(el, change, { reducedMotion: "always" });
	expect(player).toHaveBeenCalledTimes(1);
	expect(el.textContent).toBe("Moved");
});

test("scroll reveal falls back to an observer and disconnects after entry", () => {
	const { el, player } = target();
	const saved = window.IntersectionObserver;
	const css = Object.getOwnPropertyDescriptor(window, "CSS");
	let enter: () => void = () => {};
	const disconnect = mock();
	try {
		Object.defineProperty(window, "CSS", {
			configurable: true,
			value: { supports: () => false },
		});
		window.IntersectionObserver = class extends saved {
			constructor(callback: IntersectionObserverCallback) {
				super(callback);
				enter = () =>
					callback(
						[{ isIntersecting: true } as IntersectionObserverEntry],
						this,
					);
			}
			disconnect = disconnect;
		};
		const stop = scrollReveal(el);
		expect(player).not.toHaveBeenCalled();
		enter();
		expect(player).toHaveBeenCalledTimes(1);
		expect(disconnect).toHaveBeenCalled();
		stop();
	} finally {
		window.IntersectionObserver = saved;
		if (css) Object.defineProperty(window, "CSS", css);
		else Reflect.deleteProperty(window, "CSS");
	}
});

test("keyboard gestures, limits and disposal", () => {
	const { el, player } = target();
	const stops = [press(el), hover(el), drag(el, { axis: "x", limit: 6 })];
	el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
	expect(el.style.translate).toStartWith("6px");
	el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
	el.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
	expect(player).toHaveBeenCalledTimes(2);
	for (const stop of stops) stop();
	el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
	expect(player).toHaveBeenCalledTimes(2);
	expect(el.style.translate).toBe("");
});
