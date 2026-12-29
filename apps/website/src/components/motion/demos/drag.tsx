import { drag } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: momentum = 0.5 }) {
	const ref = useRef<HTMLButtonElement>(null);
	useMotion(ref, (element) =>
		drag(element, { momentum, axis: "x", limit: 88 }),
	);
	return (
		<div className="motion-track">
			<button className="cv-button" type="button" ref={ref}>
				Drag
			</button>
		</div>
	);
}
