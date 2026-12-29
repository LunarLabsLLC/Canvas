import { press } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: scale = 0.94 }) {
	const ref = useRef<HTMLButtonElement>(null);
	useMotion(ref, (element) => press(element, { scale }));
	return (
		<button className="cv-button cv-button--lg" type="button" ref={ref}>
			Press and hold
		</button>
	);
}
