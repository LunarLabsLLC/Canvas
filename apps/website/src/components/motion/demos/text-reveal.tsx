import { textReveal } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: interval = 80 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => textReveal(element, { interval }));
	return (
		<div className="motion-type" ref={ref}>
			Make it move.
		</div>
	);
}
