"use client";

import { PlotChart, type PlotChartProps } from "../internal/chart/plot.js";
import { isReading } from "../internal/chart/scale.js";
import { vars } from "../internal/chart/vars.js";

export type BarChartProps = PlotChartProps;

export function BarChart(props: BarChartProps) {
	const { series } = props;
	return (
		<PlotChart
			{...props}
			kind="bar"
			fromZero
			bars={(index, { scale, toneOf }) =>
				series.map(({ id, values }, place) => {
					const value = values[index];
					const known = isReading(value) ? value : 0;
					const from = scale.place(Math.min(known, 0));
					return (
						<span
							key={id}
							className="cv-chart-bar"
							data-tone={toneOf(place)}
							data-below={known < 0 ? "" : undefined}
							data-empty={known === 0 ? "" : undefined}
							style={vars({
								"--base": `${from}%`,
								"--size": `${scale.place(Math.max(known, 0)) - from}%`,
							})}
						/>
					);
				})
			}
		/>
	);
}
