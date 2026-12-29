import { accordion } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: duration = 200 }) {
	const ref = useRef<HTMLDetailsElement>(null);
	useMotion(ref, (element) => accordion(element, { duration }));
	return (
		<details ref={ref} className="motion-disclosure">
			<summary>How do I reduce motion?</summary>
			<div>
				Turn on reduced motion in your system settings. Canvas will follow that
				preference automatically.
			</div>
		</details>
	);
}
