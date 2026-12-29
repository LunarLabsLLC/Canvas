import type { ComponentProps } from "react";
import { cx } from "../lib/props.js";

export interface BadgeProps extends ComponentProps<"span"> {
	tone?: "neutral" | "success" | "warning" | "error" | "info";
}

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
	return (
		<span
			className={cx(
				"cv-badge",
				tone !== "neutral" && `cv-badge--${tone}`,
				className,
			)}
			{...props}
		/>
	);
}
