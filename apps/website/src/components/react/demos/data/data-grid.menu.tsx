import {
	DataGrid,
	type DataGridColumn,
	type DataGridSort,
} from "@lunarlabs/canvas-ui";
import { useMemo, useState } from "react";

const deployments = [
	{ id: "lagoon-web", branch: "main", region: "Frankfurt", seconds: 48 },
	{ id: "lagoon-api", branch: "main", region: "Ashburn", seconds: 112 },
	{ id: "harbour", branch: "next", region: "London", seconds: 73 },
	{ id: "atlas", branch: "release", region: "Singapore", seconds: 95 },
];
type Deployment = (typeof deployments)[number];

const columns: DataGridColumn<Deployment>[] = [
	{ id: "id", header: "Project", pinned: "start", width: 140 },
	{ id: "branch", header: "Branch", width: 128 },
	{ id: "region", header: "Region", width: 144 },
	{
		id: "seconds",
		header: "Build time",
		align: "end",
		sortable: true,
		width: 144,
		cell: ({ seconds }) => `${seconds} s`,
	},
];
const getRowId = ({ id }: Deployment) => id;

export default function Demo() {
	const [sort, setSort] = useState<DataGridSort | null>(null);
	const rows = useMemo(() => {
		if (!sort) return deployments;
		const sign = sort.direction === "ascending" ? 1 : -1;
		return deployments.toSorted(
			(first, second) => sign * (first.seconds - second.seconds),
		);
	}, [sort]);
	return (
		<DataGrid
			aria-label="Deployments"
			columns={columns}
			rows={rows}
			getRowId={getRowId}
			sort={sort}
			onSortChange={setSort}
			columnMenu
		/>
	);
}
