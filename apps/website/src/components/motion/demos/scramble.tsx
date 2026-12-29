import { scramble } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: duration = 960 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => scramble(element, { duration }));
	return (
		<div
			className="motion-type"
			style={{ fontFamily: "var(--cv-font-mono)" }}
			ref={ref}
		>
			LUNAR LABS
		</div>
	);
}
