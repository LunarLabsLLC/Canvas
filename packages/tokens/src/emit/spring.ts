import type { Spring } from "../scale/motion.js";

const SAMPLES = 32;
const SETTLED_AMPLITUDE = 0.004;

export function springCurve({ stiffness, damping, mass }: Spring) {
	const frequency = Math.sqrt(stiffness / mass);
	const ratio = damping / (2 * Math.sqrt(stiffness * mass));
	if (ratio >= 1) throw new Error("Spring curves need a damping ratio below 1");
	const decay = ratio * frequency;
	const damped = frequency * Math.sqrt(1 - ratio ** 2);
	const seconds = -Math.log(SETTLED_AMPLITUDE) / decay;
	const position = (time: number) =>
		1 -
		Math.exp(-decay * time) *
			(Math.cos(damped * time) + (decay / damped) * Math.sin(damped * time));
	const points = Array.from({ length: SAMPLES }, (_, index) =>
		Number(position((index / SAMPLES) * seconds).toFixed(3)),
	);
	return {
		duration: Math.round(seconds * 1000),
		easing: `linear(${[...points, 1].join(", ")})`,
	};
}
