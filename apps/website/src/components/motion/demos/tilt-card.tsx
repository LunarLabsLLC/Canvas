import { tiltCard } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: angle = 8 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => tiltCard(element, { angle }));
	return (
		<div className="motion-sample" ref={ref}>
			<span>Canvas</span>
			<strong>Lagoon</strong>
			<div className="motion-strips">
				{[300, 400, 500, 600, 700].map((step) => (
					<span
						key={step}
						style={{ background: `var(--cv-color-primary-${step})` }}
					/>
				))}
			</div>
		</div>
	);
}
