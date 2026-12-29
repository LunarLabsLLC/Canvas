import { animate } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: duration = 320 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => {
		const animation = animate(
			element,
			{ translate: ["-88px 0", "88px 0"], rotate: ["-90deg", "0deg"] },
			{ duration },
		);
		return () => animation?.cancel();
	});
	return (
		<div className="motion-track">
			<div ref={ref} className="motion-block" />
		</div>
	);
}
