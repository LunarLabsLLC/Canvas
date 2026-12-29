import { flip } from "@lunarlabs/canvas-motion";
import { useRef } from "react";
export default function Demo({
	value: spring = "smooth",
}: {
	value?: "smooth" | "snappy" | "bouncy";
}) {
	const ref = useRef<HTMLDivElement>(null);
	function reorder() {
		const row = ref.current;
		if (!row) return;
		flip(
			row.querySelectorAll("span"),
			() => {
				if (row.lastChild) row.prepend(row.lastChild);
			},
			{ spring },
		);
	}
	return (
		<>
			<div className="motion-fan" ref={ref}>
				{[200, 300, 400, 500, 600].map((step, i) => (
					<span
						key={step}
						style={{
							background: `var(--cv-color-primary-${step})`,
							color: i > 3 ? "white" : undefined,
						}}
					>
						{i + 1}
					</span>
				))}
			</div>
			<button type="button" className="cv-button" onClick={reorder}>
				Reorder
			</button>
		</>
	);
}
