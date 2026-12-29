import { TrendChart } from "@lunarlabs/canvas-ui";

const minutes = Array.from({ length: 12 }, (_, index) => `${index * 5} min`);

export default function Demo() {
	return (
		<TrendChart
			area
			title="Memory in use"
			categories={minutes}
			series={[
				{
					id: "memory",
					label: "Memory",
					values: [
						0.41,
						0.43,
						0.42,
						0.47,
						null,
						null,
						0.58,
						0.61,
						0.6,
						0.66,
						0.71,
						0.74,
					],
				},
			]}
			format={{ style: "percent" }}
			max={1}
		/>
	);
}
