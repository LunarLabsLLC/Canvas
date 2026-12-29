import { TrendChart } from "@lunarlabs/canvas-ui";

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Demo() {
	return (
		<TrendChart
			title="Requests by region"
			categories={months}
			series={[
				{
					id: "fra",
					label: "Frankfurt",
					values: [
						820_000, 910_000, 1_040_000, 1_180_000, 1_310_000, 1_420_000,
					],
				},
				{
					id: "iad",
					label: "Ashburn",
					values: [610_000, 640_000, 690_000, 810_000, 830_000, 910_000],
				},
				{
					id: "nrt",
					label: "Tokyo",
					values: [320_000, 280_000, 340_000, 350_000, 410_000, 420_000],
				},
			]}
			min={0}
			labels={{ category: "Month" }}
		/>
	);
}
