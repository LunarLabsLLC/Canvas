import { type SplitBy, splitText } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: by = "chars" }: { value?: SplitBy }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => {
		const { parts, restore } = splitText(element, by);
		parts.forEach((part, index) => {
			if (index % 2) part.style.color = "var(--accent)";
		});
		return restore;
	});
	return (
		<div className="motion-type" style={{ maxWidth: "8em" }} ref={ref}>
			Line by line. Word by word.
		</div>
	);
}
