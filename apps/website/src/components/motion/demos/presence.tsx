import { Presence } from "@lunarlabs/canvas-motion/react";
import { useState } from "react";
export default function Demo({ value: duration = 200 }) {
	const [show, setShow] = useState(true);
	return (
		<>
			<div style={{ minHeight: 64, display: "grid", placeItems: "center" }}>
				<Presence show={show} duration={duration}>
					<strong className="motion-type">Welcome back</strong>
				</Presence>
			</div>
			<button
				type="button"
				className="cv-button"
				onClick={() => setShow(!show)}
			>
				{show ? "Hide message" : "Show message"}
			</button>
		</>
	);
}
