import { sharedElement } from "@lunarlabs/canvas-motion";
import { useRef } from "react";
export default function Demo({ value: duration = 320 }) {
	const ref = useRef<HTMLDivElement>(null);
	function move() {
		const item = ref.current;
		const lane = item?.parentElement;
		if (item && lane)
			void sharedElement(
				item,
				() => {
					lane.dataset.end = String(lane.dataset.end !== "true");
				},
				{ duration },
			);
	}
	return (
		<>
			<div className="motion-lane">
				<div className="motion-block" ref={ref} />
			</div>
			<button type="button" className="cv-button" onClick={move}>
				Switch sides
			</button>
		</>
	);
}
