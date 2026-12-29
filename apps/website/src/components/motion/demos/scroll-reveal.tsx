import { scrollReveal } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";

const region = { tabIndex: 0, "aria-label": "Lines to reveal" };

export default function Demo({ value: distance = 16 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => {
		const stops = Array.from(element.querySelectorAll("div"), (line) =>
			scrollReveal(line, { distance }),
		);
		return () => {
			for (const stop of stops) stop();
		};
	});
	return (
		<section className="motion-scroll" ref={ref} {...region}>
			{["Everything", "you need", "to build", "something", "beautiful."].map(
				(line) => (
					<div key={line}>{line}</div>
				),
			)}
		</section>
	);
}
