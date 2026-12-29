import { cursor } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef, useState } from "react";
export default function Demo({ value: size = 32 }) {
	const ref = useRef<HTMLDivElement>(null);
	const [step, setStep] = useState(600);
	useMotion(ref, (element) => cursor(element, { size }));
	return (
		<>
			<div ref={ref} className="motion-strips motion-cursor">
				{[400, 500, 600, 700, 800].map((value) => (
					<button
						type="button"
						key={value}
						aria-pressed={value === step}
						aria-label={`Lagoon ${value}`}
						onClick={() => setStep(value)}
						style={{ background: `var(--cv-color-primary-${value})` }}
					/>
				))}
			</div>
			<strong>{`Lagoon ${step}`}</strong>
		</>
	);
}
