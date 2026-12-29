import { blurReveal } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: radius = 8 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => blurReveal(element, { radius, duration: 480 }));
	return (
		<div className="motion-type" ref={ref}>
			In focus.
		</div>
	);
}
