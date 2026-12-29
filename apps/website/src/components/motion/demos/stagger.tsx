import { stagger } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: interval = 40 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => {
		const animations = stagger(
			element.children,
			{ translate: ["0 24px", "none"], opacity: [0, 1] },
			{ interval, spring: "smooth" },
		);
		return () => {
			for (const animation of animations) animation?.cancel();
		};
	});
	return (
		<div ref={ref} className="motion-fan">
			{[200, 300, 400, 500, 600, 700, 800].map((step, i) => (
				<span
					key={step}
					style={{
						background: `var(--cv-color-primary-${step})`,
						rotate: `${(i - 3) * 6}deg`,
						marginTop: (i - 3) ** 2 * 4,
					}}
				/>
			))}
		</div>
	);
}
