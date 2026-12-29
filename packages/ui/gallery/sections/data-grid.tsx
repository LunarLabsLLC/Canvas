import { useMemo, useState } from "react";
import {
	Badge,
	DataGrid,
	type DataGridColumn,
	type DataGridFilters,
	type DataGridSort,
	Text,
} from "../../src/index.js";

interface Request {
	id: string;
	time: number;
	method: string;
	path: string;
	status: number;
	region: string;
	duration: number;
	bytes: number;
	note: string;
}

const pick = <Item,>(items: readonly Item[], seed: number) =>
	items[(seed * 7919) % items.length] as Item;

const methods = ["GET", "GET", "GET", "POST", "PATCH", "DELETE"] as const;
const paths = [
	"/v1/projects",
	"/v1/projects/lagoon-web/deployments",
	"/v1/tokens",
	"/v1/regions/fra/health",
	"/assets/app.css",
	"/webhooks/github",
	"/v1/members",
] as const;
const statuses = [200, 200, 200, 201, 204, 304, 404, 429, 500] as const;
const regions = ["Ashburn", "Frankfurt", "London", "São Paulo", "Tokyo"];
const midnight = Date.UTC(2026, 11, 29);

const requests: Request[] = Array.from({ length: 100_000 }, (_, index) => ({
	id: `req_${(index + 4096).toString(16)}`,
	time: midnight - index * 863,
	method: pick(methods, index),
	path: pick(paths, index + 3),
	status: pick(statuses, index + 5),
	region: pick(regions, index + 1),
	duration: 4 + ((index * 37) % 911),
	bytes: 120 + ((index * 7331) % 480_000),
	note: "",
}));

const clock = new Intl.DateTimeFormat("en-GB", {
	dateStyle: "short",
	timeStyle: "medium",
	timeZone: "UTC",
});
const count = new Intl.NumberFormat("en");

const tone = (status: number) => {
	if (status >= 500) return "error";
	if (status >= 400) return "warning";
	return status >= 300 ? "neutral" : "success";
};

const columns: DataGridColumn<Request>[] = [
	{ id: "id", header: "Request", pinned: "start", width: 112 },
	{
		id: "time",
		header: "Time",
		sortable: true,
		width: 176,
		cell: ({ time }) => clock.format(time),
	},
	{ id: "method", header: "Method", filterable: true, width: 96 },
	{ id: "path", header: "Path", filterable: true, minWidth: 220 },
	{
		id: "status",
		header: "Status",
		filterable: true,
		sortable: true,
		width: 104,
		cell: ({ status }) => <Badge tone={tone(status)}>{status}</Badge>,
	},
	{ id: "region", header: "Region", filterable: true, width: 128 },
	{
		id: "duration",
		header: "Duration",
		align: "end",
		sortable: true,
		width: 112,
		cell: ({ duration }) => `${duration} ms`,
	},
	{
		id: "bytes",
		header: "Size",
		align: "end",
		sortable: true,
		width: 112,
		cell: ({ bytes }) => count.format(bytes),
	},
	{ id: "note", header: "Note", editable: true, width: 200 },
];

const getRowId = ({ id }: Request) => id;
const field = (row: Request, column: string) =>
	(row as unknown as Record<string, string | number>)[column] ?? "";

export function Requests() {
	const [rows, setRows] = useState(requests);
	const [sort, setSort] = useState<DataGridSort | null>(null);
	const [filters, setFilters] = useState<DataGridFilters>({});
	const shown = useMemo(() => {
		const wanted = Object.entries(filters).filter(([, text]) => text);
		const found = rows.filter((row) =>
			wanted.every(([column, text]) =>
				String(field(row, column)).toLowerCase().includes(text.toLowerCase()),
			),
		);
		if (!sort) return found;
		const sign = sort.direction === "ascending" ? 1 : -1;
		return found.sort(
			(first, second) =>
				sign *
				(Number(field(first, sort.column)) -
					Number(field(second, sort.column))),
		);
	}, [rows, sort, filters]);
	return (
		<>
			<DataGrid
				aria-label="Requests"
				columns={columns}
				rows={shown}
				getRowId={getRowId}
				sort={sort}
				onSortChange={setSort}
				filters={filters}
				onFiltersChange={setFilters}
				selectable
				columnMenu
				onCellEdit={({ row, value }, details) => {
					if (value.length > 40) details.cancel();
					else
						setRows((all) =>
							all.map((other) =>
								other === row ? { ...row, note: value } : other,
							),
						);
				}}
				empty="No requests match these filters"
			/>
			<Text size="xs" tone="secondary" numeric>
				{count.format(shown.length)} of {count.format(rows.length)} requests
			</Text>
		</>
	);
}
