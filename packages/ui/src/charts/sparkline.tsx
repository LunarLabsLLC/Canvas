"use client";

import {
	type ChartFormat,
	factsOf,
	summarize,
	useChartFormat,
} from "../internal/chart/format.js";
import { isReading, linePath, runsOf } from "../internal/chart/scale.js";
import { vars } from "../internal/chart/vars.js";
import { cx, type PartProps } from "../lib/props.js";

const words = { missing: "No data", summary: summarize };

export type SparklineProps = Omit<
	PartProps<"span">,
	"children" | "role" | "aria-label"
> & {
	label: string;
	values: readonly (number | null)[];
	format?: ChartFormat;
	locale?: string;
	labels?: Partial<typeof words>;
};

export function Sparkline({
	label,
	values,
	format,
	locale,
	labels,
	className,
	...props
}: SparklineProps) {
	const text = { ...words, ...labels };
	const print = useChartFormat(format, locale);
	const facts = factsOf(label, values, print.value);
	const known = values.filter(isReading);
	const low = Math.min(...known);
	const range = Math.max(...known) - low;
	const points = values.map((value, index) =>
		isReading(value)
			? {
					x: values.length > 1 ? (index / (values.length - 1)) * 100 : 100,
					y: range > 0 ? ((value - low) / range) * 100 : 50,
				}
			: undefined,
	);
	const last = points.at(-1);
	return (
		<span
			{...props}
			className={cx("cv-sparkline", className)}
			role="img"
			aria-label={facts ? text.summary(facts) : `${label}: ${text.missing}`}
		>
			<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
				<path className="cv-chart-line" d={linePath(runsOf(points))} />
			</svg>
			{last && (
				<span className="cv-chart-dot" style={vars({ "--y": last.y })} />
			)}
		</span>
	);
}
