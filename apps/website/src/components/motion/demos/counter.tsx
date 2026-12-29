import { counter } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: duration = 960 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) =>
		counter(element, 12480, {
			duration,
			locale: "en-US",
			format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
		}),
	);
	return (
		<div
			className="motion-type"
			style={{ fontVariantNumeric: "tabular-nums" }}
			ref={ref}
		>
			$12,480
		</div>
	);
}
