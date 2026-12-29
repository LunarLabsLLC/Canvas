import { hover } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: distance = 4 }) {
	const ref = useRef<HTMLButtonElement>(null);
	useMotion(ref, (element) => hover(element, { distance }));
	return (
		<button className="cv-button cv-button--lg" type="button" ref={ref}>
			Hover or focus
		</button>
	);
}
