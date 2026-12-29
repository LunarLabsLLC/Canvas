import type { ComponentProps, CSSProperties } from "react";
import { cx, type Named } from "../lib/props.js";

export type ProgressProps = Omit<ComponentProps<"div">, "children"> &
	Named & {
		value?: number | null;
		max?: number;
		variant?: "linear" | "circular";
	};

export function Progress({
	value,
	max = 100,
	variant = "linear",
	className,
	style,
	...props
}: ProgressProps) {
	const current = value == null ? undefined : Math.min(Math.max(value, 0), max);
	const progress =
		current === undefined
			? undefined
			: ({ "--progress": (current / max) * 100 } as CSSProperties);
	return (
		<div
			role="progressbar"
			aria-valuemin={0}
			aria-valuemax={max}
			aria-valuenow={current}
			className={cx(
				"cv-progress",
				variant === "circular" && "cv-progress--circular",
				className,
			)}
			style={{ ...progress, ...style }}
			{...props}
		>
			{variant === "circular" ? (
				<svg viewBox="0 0 32 32" aria-hidden="true">
					<circle cx="16" cy="16" r="14" pathLength="100" />
					<circle cx="16" cy="16" r="14" pathLength="100" />
				</svg>
			) : (
				<span className="cv-progress-fill" />
			)}
		</div>
	);
}
