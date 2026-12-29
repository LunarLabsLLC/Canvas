import { rotatingWords } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: interval = 960 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) =>
		rotatingWords(element, ["Icons", "Themes"], { interval }),
	);
	return (
		<div className="motion-type" style={{ width: "8em" }} ref={ref}>
			Motion
		</div>
	);
}
