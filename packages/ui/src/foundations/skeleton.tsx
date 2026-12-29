import type { ComponentProps } from "react";
import { cx } from "../lib/props.js";

export type SkeletonProps = ComponentProps<"span">;

export function Skeleton({ className, ...props }: SkeletonProps) {
	return (
		<span
			aria-hidden="true"
			className={cx("cv-skeleton", className)}
			{...props}
		/>
	);
}
