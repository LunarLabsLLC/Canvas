import {
	DataGrid,
	type DataGridColumn,
	type DataGridSort,
} from "@lunarlabs/canvas-ui";
import { useMemo, useState } from "react";

const regions = ["Frankfurt", "Ashburn", "Singapore", "London"];
const start = Array.from({ length: 1000 }, (_, index) => ({
	id: `node-${index + 1}`,
	region: regions[index % regions.length] ?? "",
	load: (index * 37) % 100,
	note: "",
}));
type Node = (typeof start)[number];

const columns: DataGridColumn<Node>[] = [
	{ id: "id", header: "Node", pinned: "start", width: 120 },
	{ id: "region", header: "Region", filterable: true, width: 160 },
	{
		id: "load",
		header: "Load",
		align: "end",
		sortable: true,
		width: 112,
		cell: ({ load }) => `${load}%`,
	},
	{ id: "note", header: "Note", editable: true, minWidth: 200 },
];
const getRowId = ({ id }: Node) => id;

export default function Demo() {
	const [nodes, setNodes] = useState(start);
	const [sort, setSort] = useState<DataGridSort | null>(null);
	const [filters, setFilters] = useState<Record<string, string>>({});
	const rows = useMemo(() => {
		const wanted = (filters.region ?? "").toLowerCase();
		const found = nodes.filter(({ region }) =>
			region.toLowerCase().includes(wanted),
		);
		if (!sort) return found;
		const sign = sort.direction === "ascending" ? 1 : -1;
		return found.sort((first, second) => sign * (first.load - second.load));
	}, [nodes, sort, filters]);
	return (
		<DataGrid
			aria-label="Nodes"
			columns={columns}
			rows={rows}
			getRowId={getRowId}
			sort={sort}
			onSortChange={setSort}
			filters={filters}
			onFiltersChange={setFilters}
			onCellEdit={({ rowId, value }) =>
				setNodes((all) =>
					all.map((node) =>
						node.id === rowId ? { ...node, note: value } : node,
					),
				)
			}
			selectable
			empty="No nodes in that region"
			style={{ maxBlockSize: 320 }}
		/>
	);
}
