import { BarChart } from "@lunarlabs/canvas-ui";

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Demo() {
	return (
		<BarChart
			title="Change in storage"
			categories={months}
			series={[
				{ id: "change", label: "Change", values: [12, 18, -7, 9, 24, -11] },
			]}
			format={{ style: "unit", unit: "gigabyte", signDisplay: "exceptZero" }}
			labels={{ category: "Month" }}
		/>
	);
}
