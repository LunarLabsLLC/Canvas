import { magnetic } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { Button } from "@lunarlabs/canvas-ui";
import { useRef, useState } from "react";
export default function Demo({ value: distance = 12 }) {
	const ref = useRef<HTMLButtonElement>(null);
	const [pinned, setPinned] = useState(false);
	useMotion(ref, (element) => magnetic(element, { distance }));
	return (
		<Button
			ref={ref}
			size="lg"
			aria-pressed={pinned}
			onClick={() => setPinned(!pinned)}
		>
			{pinned ? "Unpin project" : "Pin project"}
		</Button>
	);
}
