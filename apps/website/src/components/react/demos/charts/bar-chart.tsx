import { BarChart } from "@lunarlabs/canvas-ui";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Demo() {
	return (
		<BarChart
			title="Deployments"
			categories={days}
			series={[
				{ id: "live", label: "Live", values: [14, 19, 22, 17, 25, 4, 2] },
				{ id: "failed", label: "Failed", values: [1, 3, 2, 0, 4, 0, 0] },
			]}
			labels={{ category: "Day" }}
		/>
	);
}
