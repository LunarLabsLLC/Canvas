import { pageTransition } from "@lunarlabs/canvas-motion";
import { Button } from "@lunarlabs/canvas-ui";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
export default function Demo({ value: duration = 320 }) {
	const ref = useRef<HTMLDivElement>(null);
	const [next, setNext] = useState(false);
	function navigate() {
		if (ref.current)
			void pageTransition(
				ref.current,
				() => flushSync(() => setNext((value) => !value)),
				{ duration },
			);
	}
	return (
		<>
			<div className="motion-type" ref={ref} aria-live="polite">
				{next ? "Typography" : "Colours"}
			</div>
			<Button variant="secondary" onClick={navigate}>
				{next ? "Previous page" : "Next page"}
			</Button>
		</>
	);
}
