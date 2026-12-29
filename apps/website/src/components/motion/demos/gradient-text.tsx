import { gradientText } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: duration = 1440 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => gradientText(element, { duration }));
	return (
		<div className="motion-type" ref={ref}>
			Lagoon
		</div>
	);
}
