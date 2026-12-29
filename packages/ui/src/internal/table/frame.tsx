import type { ReactNode } from "react";
import { Progress } from "../../foundations/progress.js";
import { cx, type PartProps } from "../../lib/props.js";
import { LiveRegion } from "../live/region.js";

export function TableFrame({
	loading,
	message,
	className,
	children,
	...props
}: PartProps<"div"> & { loading?: string; message?: ReactNode }) {
	return (
		<div className={cx("cv-table-frame cv-scroll-edges", className)} {...props}>
			{loading && <Progress aria-label={loading} />}
			{children}
			<LiveRegion priority="polite">{loading || message}</LiveRegion>
		</div>
	);
}
