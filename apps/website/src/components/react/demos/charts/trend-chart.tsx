import { TrendChart } from "@lunarlabs/canvas-ui";

const hours = Array.from(
	{ length: 13 },
	(_, index) => `${String(index + 8).padStart(2, "0")}:00`,
);

export default function Demo() {
	return (
		<TrendChart
			title="Response time"
			categories={hours}
			series={[
				{
					id: "p95",
					label: "p95",
					values: [84, 91, 88, 102, 117, 163, 158, 126, 109, 98, 94, 90, 87],
				},
			]}
			format={{ style: "unit", unit: "millisecond" }}
			min={0}
			limit={{ value: 150, label: "Target" }}
			labels={{ category: "Time (UTC)" }}
		/>
	);
}
