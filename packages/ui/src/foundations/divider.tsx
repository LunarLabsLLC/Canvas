import type { ComponentProps } from "react";
import { cx } from "../lib/props.js";

export interface DividerProps extends ComponentProps<"hr"> {
	orientation?: "horizontal" | "vertical";
}

export function Divider({
	orientation = "horizontal",
	className,
	...props
}: DividerProps) {
	return (
		<hr
			aria-orientation={orientation}
			className={cx(
				"cv-divider",
				orientation === "vertical" && "cv-divider--vertical",
				className,
			)}
			{...props}
		/>
	);
}
