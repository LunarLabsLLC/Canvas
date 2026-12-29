import { Badge, Stack, Table, type TableColumn } from "../../src/index.js";
import { Section } from "../section.js";
import { Snippets } from "./code-block.js";
import { Requests } from "./data-grid.js";
import { History } from "./timeline.js";
import { Trees } from "./tree-view.js";

interface Deployment {
	id: string;
	service: string;
	region: string;
	status: "Live" | "Building" | "Failed" | "Rolled back";
	commit: string;
	requests: number;
	latency: number;
	started: string;
}

const deployments: Deployment[] = [
	["dep_81f2", "edge-router", "Frankfurt", "Live", "9d3d41c", 48210, 18],
	["dep_80c7", "billing-api", "Ashburn", "Building", "f276583", 0, 0],
	["dep_7fe1", "image-resizer", "London", "Live", "c6c0ae6", 9320, 64],
	["dep_7f30", "search-index", "Singapore", "Failed", "7e0011f", 112, 940],
	["dep_7e9b", "auth", "Ashburn", "Live", "f430b8f", 73405, 11],
	["dep_7d04", "webhooks", "São Paulo", "Rolled back", "3845239", 640, 212],
	["dep_7c55", "log-ingest", "Frankfurt", "Live", "5e796a4", 251877, 7],
	["dep_7b18", "scheduler", "Tokyo", "Live", "2c4ecf9", 1904, 33],
].map(([id, service, region, status, commit, requests, latency], index) => ({
	id,
	service,
	region,
	status,
	commit,
	requests,
	latency,
	started: `${String(14 - index).padStart(2, "0")}:0${index}`,
})) as Deployment[];

const tones = {
	Live: "success",
	Building: "info",
	Failed: "error",
	"Rolled back": "warning",
} as const;

const count = new Intl.NumberFormat("en");

const columns: TableColumn<Deployment>[] = [
	{
		id: "service",
		header: "Service",
		sortable: (first, second) => first.service.localeCompare(second.service),
	},
	{
		id: "status",
		header: "Status",
		cell: ({ status }) => <Badge tone={tones[status]}>{status}</Badge>,
	},
	{ id: "region", header: "Region" },
	{
		id: "commit",
		header: "Commit",
		cell: ({ commit }) => <code>{commit}</code>,
	},
	{
		id: "requests",
		header: "Requests",
		align: "end",
		sortable: (first, second) => first.requests - second.requests,
		cell: ({ requests }) => count.format(requests),
	},
	{
		id: "latency",
		header: "p95 latency",
		align: "end",
		sortable: (first, second) => first.latency - second.latency,
		cell: ({ latency }) => (latency ? `${latency} ms` : "–"),
	},
	{ id: "started", header: "Started", align: "end" },
];

const getRowId = ({ id }: Deployment) => id;

export const DataSection = () => (
	<>
		<Section name="Table">
			<Stack gap={8}>
				<Table
					caption="Deployments"
					columns={columns}
					rows={deployments}
					getRowId={getRowId}
					selectable
					defaultSelection={new Set(["dep_7fe1"])}
					defaultSort={{ column: "requests", direction: "descending" }}
					style={{ maxBlockSize: 220 }}
				/>
				<Table
					aria-label="Refreshing deployments"
					columns={columns}
					rows={deployments.slice(0, 3)}
					getRowId={getRowId}
					loading
					data-density="comfortable"
				/>
				<Table
					aria-label="New deployments"
					columns={columns}
					rows={[]}
					getRowId={getRowId}
					loading
				/>
				<Table
					aria-label="Failed deployments"
					columns={columns}
					rows={[]}
					getRowId={getRowId}
					empty="No failed deployments today"
				/>
			</Stack>
		</Section>
		<Section name="Data grid">
			<Requests />
		</Section>
		<Section name="Code block">
			<Snippets />
		</Section>
		<Section name="Timeline">
			<History />
		</Section>
		<Section name="Tree view">
			<Trees />
		</Section>
	</>
);
