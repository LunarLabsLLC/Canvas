import { afterEach, expect, mock, test } from "bun:test";
import { background } from "../../src/internal/background";
import { configureMotion } from "../../src/primitives/config";

const original = window.IntersectionObserver;
const frame = window.requestAnimationFrame;
const cancel = window.cancelAnimationFrame;
const surface = document.createElement("section");
let intersect: (visible: boolean) => void;
let next: FrameRequestCallback | undefined;

function setup() {
	window.IntersectionObserver = class extends original {
		constructor(callback: IntersectionObserverCallback) {
			super(callback);
			intersect = (isIntersecting) => {
				const target = surface.querySelector("canvas");
				if (target)
					callback(
						[
							{
								target,
								isIntersecting,
								time: 0,
								boundingClientRect: new DOMRect(),
								intersectionRatio: Number(isIntersecting),
								intersectionRect: new DOMRect(),
								rootBounds: null,
							},
						],
						this,
					);
			};
		}
	};
	window.requestAnimationFrame = (callback) => {
		next = callback;
		return 1;
	};
	window.cancelAnimationFrame = () => {
		next = undefined;
	};
	document.body.append(surface);
}

afterEach(() => {
	window.IntersectionObserver = original;
	window.requestAnimationFrame = frame;
	window.cancelAnimationFrame = cancel;
	configureMotion({ quality: "high", reducedMotion: "system" });
	surface.remove();
});

test("a background waits for visibility, caps work and resumes from its frozen time", () => {
	setup();
	const times: number[] = [];
	const dispose = mock();
	const mount = mock(() => ({
		draw: ({ time }: { time: number }) => {
			times.push(time);
			return true;
		},
		dispose,
	}));
	const stop = background(
		surface,
		{ fps: 10, resolutionScale: 0.5, maxDpr: 1, paused: true },
		mount,
	);
	const canvas = surface.querySelector("canvas");
	if (!canvas) throw new Error("missing canvas");
	Object.defineProperties(canvas, {
		clientWidth: { value: 400 },
		clientHeight: { value: 200 },
	});
	expect(mount).not.toHaveBeenCalled();
	intersect(true);
	expect([canvas.width, canvas.height]).toEqual([200, 100]);
	expect(times).toEqual([0]);
	expect(next).toBeUndefined();
	stop.setPaused(false);
	const start = window.performance.now();
	next?.(start + 30);
	expect(times).toEqual([0, 0]);
	next?.(start + 120);
	expect(times.at(-1)).toBeGreaterThan(0);
	const frozen = times.at(-1);
	intersect(false);
	expect(next).toBeUndefined();
	intersect(true);
	expect(times.at(-1)).toBe(frozen);
	configureMotion({ quality: "low", reducedMotion: "always" });
	expect(canvas.width).toBe(100);
	expect(next).toBeUndefined();
	configureMotion({ reducedMotion: "never" });
	expect(next).toBeDefined();
	stop();
	expect(dispose).toHaveBeenCalledTimes(1);
	expect(surface.querySelector("canvas")).toBeNull();
	expect(surface.style.isolation).toBe("");
	expect(next).toBeUndefined();
});
