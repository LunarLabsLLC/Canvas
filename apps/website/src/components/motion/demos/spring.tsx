import {
	animate,
	motionSettings,
	solveSpring,
	springKeyframes,
} from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({
	value: preset = "smooth",
}: {
	value?: "smooth" | "snappy" | "bouncy";
}) {
	const ref = useRef<SVGCircleElement>(null);
	const { points } = solveSpring(preset);
	useMotion(ref, (element) => {
		const { quality } = motionSettings(element);
		const { duration, keyframes } = springKeyframes(
			"cy",
			112,
			24,
			preset,
			"px",
			quality,
		);
		const animation = animate(
			element,
			keyframes.map((frame, i) => ({
				...frame,
				cx: `${(i * 288) / (keyframes.length - 1)}px`,
			})),
			{ duration, easing: "linear" },
		);
		return () => animation?.cancel();
	});
	return (
		<svg
			className="motion-plot"
			viewBox="-12 0 312 132"
			aria-label={`${preset} spring`}
			role="img"
		>
			<title>{`${preset} spring`}</title>
			<path
				d="M0 24H288M0 112H288"
				stroke="currentColor"
				opacity=".4"
				strokeDasharray="4 4"
			/>
			<polyline
				fill="none"
				stroke="currentColor"
				strokeWidth="3"
				strokeLinejoin="round"
				points={points
					.map((y, i) => `${(288 * i) / (points.length - 1)},${112 - y * 88}`)
					.join(" ")}
			/>
			<circle ref={ref} cx="288" cy="24" r="8" fill="currentColor" />
		</svg>
	);
}
