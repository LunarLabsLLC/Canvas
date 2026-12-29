import { sampleSpring } from "../../../tokens/src/emit/spring.js";
import {
	type Spring,
	type SpringName,
	spring,
} from "../../../tokens/src/scale/motion.js";
import type { MotionConfig } from "./config.js";

export type SpringPreset = SpringName | Spring;

export function solveSpring(
	preset: SpringPreset = "smooth",
	quality: MotionConfig["quality"] = "high",
) {
	return sampleSpring(
		typeof preset === "string" ? spring[preset] : preset,
		quality === "low" ? 8 : quality === "medium" ? 16 : 32,
	);
}

export function springKeyframes(
	property: string,
	from: number,
	to: number,
	preset: SpringPreset = "smooth",
	unit = "",
	quality?: MotionConfig["quality"],
) {
	const { duration, points } = solveSpring(preset, quality);
	const keyframes = points.map((point) => ({
		[property]: `${from + (to - from) * point}${unit}`,
	}));
	return { duration, keyframes };
}
