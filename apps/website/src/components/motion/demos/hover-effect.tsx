import { hoverEffect } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";
export default function Demo({ value: duration = 200 }) {
	const ref = useRef<HTMLAnchorElement>(null);
	useMotion(ref, (element) => hoverEffect(element, { duration }));
	return (
		<a className="motion-link" href="/docs/tokens/#colours" ref={ref}>
			Explore the palette
		</a>
	);
}
