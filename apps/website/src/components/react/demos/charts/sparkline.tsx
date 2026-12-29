import { Sparkline, Table, type TableColumn } from "@lunarlabs/canvas-ui";

const services = [
	{ name: "edge-router", requests: [12, 14, 13, 18, 22, 21, 27, 31, 38, 46] },
	{ name: "billing-api", requests: [30, 28, 29, 26, 27, 22, 19, 18, 14, 11] },
	{
		name: "log-ingest",
		requests: [20, 21, null, null, 24, 22, 20, 22, 21, 22],
	},
];

const columns: TableColumn<(typeof services)[number]>[] = [
	{ id: "name", header: "Service" },
	{
		id: "trend",
		header: "Last 10 minutes",
		cell: ({ requests }) => (
			<Sparkline label="Requests per second" values={requests} />
		),
	},
	{
		id: "latest",
		header: "Requests per second",
		align: "end",
		cell: ({ requests }) => requests.at(-1),
	},
];

export default function Demo() {
	return (
		<Table
			aria-label="Traffic by service"
			columns={columns}
			rows={services}
			getRowId={({ name }) => name}
		/>
	);
}
