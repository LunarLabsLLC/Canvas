import type { ReactNode } from "react";
import {
	type ChartFormat,
	factsOf,
	summarize,
	useChartFormat,
} from "./format.js";
import {
	ChartFrame,
	type ChartFrameProps,
	type ChartKey,
	ChartTip,
	Key,
} from "./frame.js";
import { useInspect } from "./inspect.js";
import {
	isReading,
	labelStep,
	type Reading,
	type Scale,
	scaleFor,
} from "./scale.js";
import { vars } from "./vars.js";

export interface ChartSeries {
	id: string;
	label: string;
	values: readonly (number | null)[];
	color?: 1 | 2 | 3;
}

export interface ChartLimit {
	value: number;
	label: string;
}

const words = {
	table: "Show as table",
	category: "Category",
	missing: "No data",
	summary: summarize,
};

export type ChartWords = typeof words;

export type PlotChartProps = ChartFrameProps & {
	categories: readonly string[];
	series: readonly ChartSeries[];
	format?: ChartFormat;
	min?: number;
	max?: number;
	limit?: ChartLimit;
	height?: number;
	locale?: string;
	empty?: ReactNode;
	labels?: Partial<ChartWords>;
};

export interface Marks {
	scale: Scale;
	count: number;
	active?: number;
	placeAcross(index: number): number;
	toneOf(index: number): number;
}

const edges = { 0: "start", 100: "end" } as Record<number, string>;
const crowded = 14;

const toneOf = ({ color }: ChartSeries, index: number) =>
	color ?? Math.min(index + 1, 3);

export function PlotChart({
	kind,
	categories,
	series,
	format,
	min,
	max,
	limit,
	height,
	locale,
	empty,
	labels,
	description,
	fromZero,
	marks,
	bars,
	style,
	...props
}: PlotChartProps & {
	kind: "line" | "bar";
	fromZero: boolean;
	marks?(marks: Marks): ReactNode;
	bars?(index: number, marks: Marks): ReactNode;
}) {
	const text = { ...words, ...labels };
	const count = categories.length;
	const trend = kind === "line";
	const { active, stop, handlers } = useInspect(count, trend ? count - 1 : 0);
	const print = useChartFormat(format, locale);
	const show = (value: Reading) =>
		isReading(value) ? print.value(value) : text.missing;

	const readings = series.flatMap(({ values }) =>
		values.slice(0, count).filter(isReading),
	);
	const scale = scaleFor(
		[...readings, min, max, limit?.value, fromZero ? 0 : undefined].filter(
			isReading,
		),
	);
	const ticks = scale.ticks;
	const tick = print.tick(ticks);
	const placeAcross = (index: number) => {
		if (!trend) return ((index + 0.5) / count) * 100;
		return count > 1 ? (index / (count - 1)) * 100 : 50;
	};
	const step = labelStep(count);
	const points = categories.map((category, index) => ({ category, index }));
	const shared: Marks = {
		scale,
		count,
		active,
		placeAcross,
		toneOf: (index) => toneOf(series[index] as ChartSeries, index),
	};

	const summary = [
		...series.map((one) => {
			const facts = factsOf(one.label, one.values, print.value, categories);
			if (!facts) return `${one.label}: ${text.missing}.`;
			return text.summary(trend ? facts : { ...facts, latest: undefined });
		}),
		limit && `${limit.label}: ${print.value(limit.value)}.`,
	]
		.filter(Boolean)
		.join(" ");

	const keys: ChartKey[] = [
		...(series.length > 1
			? series.map((one, index) => ({
					id: one.id,
					label: one.label,
					mark: kind,
					tone: toneOf(one, index),
				}))
			: []),
		...(limit
			? [
					{
						id: "limit",
						label: `${limit.label} ${print.value(limit.value)}`,
						mark: "limit" as const,
					},
				]
			: []),
	];

	const ends = series.flatMap(({ id, values }) => {
		const value = values[count - 1];
		return trend && isReading(value)
			? [{ id, value, y: scale.place(value) }]
			: [];
	});
	const endsFit = ends.every((one, index) =>
		ends.every(
			(two, other) => index === other || Math.abs(one.y - two.y) >= crowded,
		),
	);

	const reading = (index: number) =>
		series
			.map(({ label, values }) =>
				series.length > 1
					? `${label} ${show(values[index])}`
					: show(values[index]),
			)
			.join(", ");

	const tipOf = (index: number) => {
		const side = placeAcross(index) > 50 ? "start" : "end";
		const at = trend
			? placeAcross(index)
			: ((index + (side === "end" ? 1 : 0)) / count) * 100;
		return (
			<ChartTip at={at} side={side} title={categories[index]}>
				{series.map((one, place) => (
					<span key={one.id} className="cv-chart-tip-row">
						<Key mark="line" tone={toneOf(one, place)} />
						<strong>
							<bdi>{show(one.values[index])}</bdi>
						</strong>
						{one.label}
					</span>
				))}
				{limit && (
					<span className="cv-chart-tip-row">
						<Key mark="limit" />
						<strong>
							<bdi>{print.value(limit.value)}</bdi>
						</strong>
						{limit.label}
					</span>
				)}
			</ChartTip>
		);
	};

	const limitLine = limit && (
		<span
			className="cv-chart-limit"
			style={vars({ "--y": scale.place(limit.value) })}
		/>
	);

	return (
		<ChartFrame
			{...props}
			description={description ?? summary}
			tableLabel={text.table}
			keys={keys}
			style={
				height === undefined
					? style
					: { ...vars({ "--chart-height": `${height}px` }), ...style }
			}
			table={{
				rows: points,
				getRowId: ({ index }) => String(index),
				columns: [
					{ id: "category", header: text.category },
					...series.map((one, place) => ({
						id: `series-${place}`,
						header: one.label,
						align: "end" as const,
						cell: ({ index }: (typeof points)[number]) => (
							<bdi suppressHydrationWarning>{show(one.values[index])}</bdi>
						),
					})),
				],
				empty: empty ?? text.missing,
			}}
		>
			{(group) =>
				readings.length === 0 ? (
					<div className="cv-chart-empty">{empty ?? text.missing}</div>
				) : (
					<div className="cv-chart-body">
						<div className="cv-chart-ticks" aria-hidden="true">
							{ticks.map((value) => (
								<bdi
									key={value}
									style={vars({ "--y": scale.place(value) })}
									suppressHydrationWarning
								>
									{tick(value)}
								</bdi>
							))}
						</div>
						<div
							{...handlers}
							{...group}
							className="cv-chart-plot"
							data-kind={kind}
						>
							<svg
								className="cv-chart-marks"
								viewBox="0 0 100 100"
								preserveAspectRatio="none"
								aria-hidden="true"
							>
								<path
									className="cv-chart-grid"
									d={ticks
										.map((value) => `M0 ${100 - scale.place(value)}H100`)
										.join("")}
								/>
								{!trend && (
									<path
										className="cv-chart-grid"
										data-zero=""
										d={`M0 ${100 - scale.place(0)}H100`}
									/>
								)}
							</svg>
							{trend && limitLine}
							{marks?.(shared)}
							<div className="cv-chart-bands">
								{points.map(({ category, index }) => (
									<div
										key={index}
										className="cv-chart-band"
										role="img"
										aria-label={`${category}: ${reading(index)}`}
										tabIndex={index === stop ? 0 : -1}
										data-index={index}
										data-active={index === active ? "" : undefined}
									>
										{bars?.(index, shared)}
									</div>
								))}
							</div>
							{!trend && limitLine}
							{active !== undefined && tipOf(active)}
						</div>
						{endsFit && ends.length > 0 && (
							<div className="cv-chart-ends" aria-hidden="true">
								{ends.map(({ id, value, y }) => (
									<bdi
										key={id}
										style={vars({ "--y": y })}
										suppressHydrationWarning
									>
										{print.value(value)}
									</bdi>
								))}
							</div>
						)}
						<div className="cv-chart-axis" aria-hidden="true">
							{points.map(({ category, index }) => {
								if (index % step > 0) return null;
								const at = placeAcross(index);
								return (
									<span
										key={index}
										data-edge={trend ? edges[at] : undefined}
										data-minor={(index / step) % 2 ? "" : undefined}
										style={vars({
											"--at": `${at}%`,
											"--room": `${(step / Math.max(1, trend ? count - 1 : count)) * 100}%`,
										})}
									>
										{category}
									</span>
								);
							})}
						</div>
					</div>
				)
			}
		</ChartFrame>
	);
}
