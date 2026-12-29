import { notifications } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { Button, createToaster, Toaster } from "@lunarlabs/canvas-ui";
import { useRef, useState } from "react";
export default function Demo({ value: duration = 200 }) {
	const ref = useRef<HTMLDivElement>(null);
	const [toaster] = useState(() => createToaster());
	useMotion(ref, (element) => notifications(element, { duration }));
	const messages = ["Draft saved", "Icon added to library", "Export complete"];
	const index = useRef(0);
	function add() {
		toaster({
			type: "success",
			title: messages[index.current % messages.length],
		});
		index.current++;
	}
	return (
		<div ref={ref}>
			<Button onClick={add}>Add notification</Button>
			<Toaster toaster={toaster} />
		</div>
	);
}
