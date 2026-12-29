import { characterTransition } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: duration = 480 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) =>
		characterTransition(element, "Lagoon", { duration }),
	);
	return (
		<div
			className="motion-type"
			style={{ fontFamily: "var(--cv-font-mono)" }}
			ref={ref}
		>
			Ripple
		</div>
	);
}
