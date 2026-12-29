import type { ComponentProps } from "react";
import { cx } from "../lib/props.js";

export type SpinnerProps = Omit<ComponentProps<"span">, "children">;

export function Spinner({ className, ...props }: SpinnerProps) {
	return (
		<span
			role="status"
			aria-label="Loading"
			className={cx("cv-spinner", className)}
			{...props}
		/>
	);
}
