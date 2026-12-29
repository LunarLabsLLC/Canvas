import { Badge, Table, type TableColumn } from "@lunarlabs/canvas-ui";

const services = [
	{ name: "edge-router", region: "Frankfurt", status: "Live", latency: 18 },
	{ name: "billing-api", region: "Ashburn", status: "Failed", latency: 212 },
	{ name: "log-ingest", region: "Singapore", status: "Live", latency: 7 },
];

const columns: TableColumn<(typeof services)[number]>[] = [
	{
		id: "name",
		header: "Service",
		sortable: (first, second) => first.name.localeCompare(second.name),
	},
	{ id: "region", header: "Region" },
	{
		id: "status",
		header: "Status",
		cell: ({ status }) => (
			<Badge tone={status === "Live" ? "success" : "error"}>{status}</Badge>
		),
	},
	{
		id: "latency",
		header: "Latency",
		align: "end",
		sortable: (first, second) => first.latency - second.latency,
		cell: ({ latency }) => `${latency} ms`,
	},
];

export default function Demo() {
	return (
		<Table
			caption="Services"
			columns={columns}
			rows={services}
			getRowId={({ name }) => name}
			defaultSort={{ column: "latency", direction: "ascending" }}
			selectable
		/>
	);
}
