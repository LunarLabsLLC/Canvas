"use client";

import { PlotChart, type PlotChartProps } from "../internal/chart/plot.js";
import {
	areaPath,
	isReading,
	linePath,
	runsOf,
} from "../internal/chart/scale.js";
import { vars } from "../internal/chart/vars.js";

export type { ChartFormat } from "../internal/chart/format.js";
export type { ChartLimit, ChartSeries } from "../internal/chart/plot.js";

export type TrendChartProps = PlotChartProps & {
	area?: boolean;
};

export function TrendChart({ area = false, ...props }: TrendChartProps) {
	const { series } = props;
	return (
		<PlotChart
			{...props}
			kind="line"
			fromZero={area}
			marks={({ scale, count, active, placeAcross, toneOf }) => {
				const at = active ?? count - 1;
				const lines = series.map(({ id, values }, index) => ({
					id,
					tone: toneOf(index),
					value: values[at],
					runs: runsOf(
						values
							.slice(0, count)
							.map((value, position) =>
								isReading(value)
									? { x: placeAcross(position), y: scale.place(value) }
									: undefined,
							),
					),
				}));
				return (
					<>
						<svg
							className="cv-chart-marks"
							viewBox="0 0 100 100"
							preserveAspectRatio="none"
							aria-hidden="true"
						>
							{area &&
								lines.map(({ id, tone, runs }) => (
									<path
										key={id}
										className="cv-chart-area"
										data-tone={tone}
										d={areaPath(runs, scale.place(0))}
									/>
								))}
							{lines.map(({ id, tone, runs }) => (
								<path
									key={id}
									className="cv-chart-line"
									data-tone={tone}
									d={linePath(runs)}
								/>
							))}
						</svg>
						{active !== undefined && (
							<span
								className="cv-chart-cursor"
								style={vars({ "--at": `${placeAcross(active)}%` })}
							/>
						)}
						{lines.map(
							({ id, tone, value }) =>
								isReading(value) && (
									<span
										key={id}
										className="cv-chart-dot"
										data-tone={tone}
										style={vars({
											"--at": `${placeAcross(at)}%`,
											"--y": scale.place(value),
										})}
									/>
								),
						)}
					</>
				);
			}}
		/>
	);
}
