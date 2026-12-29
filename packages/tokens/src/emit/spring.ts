import type { Spring } from "../scale/motion.js";

const SETTLED_AMPLITUDE = 0.004;

export function sampleSpring(
	{ stiffness, damping, mass }: Spring,
	samples = 32,
) {
	if (
		![stiffness, damping, mass].every(
			(value) => Number.isFinite(value) && value > 0,
		)
	)
		throw new RangeError("Spring parameters must be finite and positive");
	const frequency = Math.sqrt(stiffness / mass);
	const decay = damping / (2 * mass);
	const rate = Math.sqrt(Math.abs(frequency ** 2 - decay ** 2));
	const slow = frequency ** 2 / (decay + rate);
	const seconds =
		decay < frequency ? -Math.log(SETTLED_AMPLITUDE) / decay : 8 / slow;
	function position(time: number) {
		if (rate === 0) return 1 - (1 + decay * time) * Math.exp(-decay * time);
		if (decay > frequency)
			return (
				1 -
				((decay + rate) * Math.exp(-slow * time) -
					slow * Math.exp(-(decay + rate) * time)) /
					(2 * rate)
			);
		return (
			1 -
			Math.exp(-decay * time) *
				(Math.cos(rate * time) + (decay / rate) * Math.sin(rate * time))
		);
	}
	const points = Array.from({ length: samples }, (_, i) =>
		Number(position((i / samples) * seconds).toFixed(3)),
	);
	return { duration: Math.round(seconds * 1000), points: [...points, 1] };
}

export function springCurve(parameters: Spring) {
	const { duration, points } = sampleSpring(parameters);
	return { duration, easing: `linear(${points.join(", ")})` };
}
