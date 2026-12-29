import { animate } from "@lunarlabs/canvas-motion";
import { MotionConfig, useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: distance = 24 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => {
		const animation = animate(
			element,
			{ translate: [`0 ${distance}px`, "none"], opacity: [0, 1] },
			{ spring: "smooth" },
		);
		return () => animation?.cancel();
	});
	return (
		<MotionConfig>
			<div className="motion-type" ref={ref}>
				In motion.
			</div>
		</MotionConfig>
	);
}
