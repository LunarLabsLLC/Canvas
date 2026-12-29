import type { ReactNode } from "react";
import { visuallyHidden } from "./hidden.js";

export const LiveRegion = ({
	priority,
	children,
}: {
	priority: "polite" | "assertive";
	children: ReactNode;
}) => (
	<div aria-live={priority} style={visuallyHidden}>
		{children}
	</div>
);
